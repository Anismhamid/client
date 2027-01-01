import { FunctionComponent, useEffect, useState } from 'react';
import { Box, Button, Typography } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import type { MessagePostCard } from '../../../interfaces/chat/chatUser';
import { formatPrice } from '../../../helpers/dateAndPriceFormat';
import { getPostById } from '../../../services/postsServices';
import { getPostUrl } from '../products/helpers/postUrl';

export interface LegacyInterestMessage {
    card: MessagePostCard;
    /** Text worth keeping under the card (e.g. «هل ما زال متوفراً؟»). */
    rest: string;
}

const POST_URL_REGEX =
    /https?:\/\/[^\s<>"]+\/posts\/[^\s<>"]*?([a-f0-9]{24})(?:[^\s<>"]*)?/i;

/**
 * Interest messages sent before structured post cards existed are
 * plain text: interested line, price, category, a long raw product
 * URL and the availability question. Recognise that shape so old
 * conversations render as a compact card instead of a raw link.
 */
export const parseLegacyInterestMessage = (
    text: string,
): LegacyInterestMessage | null => {
    if (!text) return null;
    const urlMatch = text.match(POST_URL_REGEX);
    if (!urlMatch) return null;

    const lines = text
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);
    // The legacy template always carries the product-link line.
    if (!lines.some((line) => line.includes('🔗'))) return null;

    const title =
        text.match(/"([^"]+)"/)?.[1] ??
        text.match(/«([^»]+)»/)?.[1] ??
        '';
    const categoryLine = lines.find((line) => line.includes('📂'));
    const category = categoryLine
        ? categoryLine.replace('📂', '').split(':').slice(1).join(':').trim()
        : undefined;
    const priceLine = lines.find(
        (line) =>
            !line.includes('🔗') &&
            !line.includes('📂') &&
            /[₪$]|\d[\d,.]*\s*(?:₪|شيكل|ILS)/.test(line),
    );
    const price = priceLine
        ? Number(priceLine.replace(/[^\d.]/g, ''))
        : undefined;

    const url = urlMatch[0];
    let urlPath = url;
    try {
        const parsed = new URL(url);
        urlPath = `${parsed.pathname}${parsed.search}${parsed.hash}`;
    } catch {
        /* keep raw url */
    }

    const rest = lines
        .filter(
            (line) =>
                !line.includes('🔗') &&
                !line.includes('📂') &&
                line !== priceLine &&
                !(title && line.includes(title)),
        )
        .join('\n');

    return {
        card: {
            postId: urlMatch[1],
            title: title || undefined,
            category: category || undefined,
            price: price && price > 0 ? price : undefined,
            urlPath,
        },
        rest,
    };
};

// One fetch per post id, shared by every legacy card in the chat.
const postCache = new Map<string, Promise<MessagePostCard | null>>();

const fetchCard = (postId: string): Promise<MessagePostCard | null> => {
    let pending = postCache.get(postId);
    if (!pending) {
        pending = getPostById(postId)
            .then((post) => {
                if (!post?._id) return null;
                const finalPrice =
                    post.sale && post.discount > 0
                        ? Math.round(post.price * (1 - post.discount / 100))
                        : post.price;
                return {
                    postId: post._id,
                    title: post.product_name,
                    category: post.category,
                    price: finalPrice > 0 ? finalPrice : undefined,
                    priceFrom: post.priceFrom > 0 ? post.priceFrom : undefined,
                    priceTo: post.priceTo > 0 ? post.priceTo : undefined,
                    imageUrl: post.image?.url,
                    urlPath: getPostUrl(post),
                } satisfies MessagePostCard;
            })
            .catch(() => null);
        postCache.set(postId, pending);
    }
    return pending;
};

interface Props {
    card: MessagePostCard;
    isMe?: boolean;
    onNavigate?: () => void;
}

/**
 * Compact listing card inside a chat bubble: image, title, price,
 * translated category and a short «view listing» link — never the
 * raw product URL.
 */
const PostMessageCard: FunctionComponent<Props> = ({
    card,
    isMe = false,
    onNavigate,
}) => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [enriched, setEnriched] = useState<MessagePostCard | null>(null);

    // Legacy cards arrive without an image; enrich from the post.
    useEffect(() => {
        if (card.imageUrl || !card.postId) return;
        let alive = true;
        void fetchCard(card.postId).then((fetched) => {
            if (alive && fetched) setEnriched(fetched);
        });
        return () => {
            alive = false;
        };
    }, [card.imageUrl, card.postId]);

    const data: MessagePostCard = { ...card, ...(enriched ?? {}) };
    const categoryLabel = data.category
        ? t(`categories.${data.category}.label`, {
              defaultValue: data.category,
          })
        : '';
    const priceText =
        data.price && data.price > 0
            ? formatPrice(data.price)
            : data.priceFrom && data.priceTo
              ? data.priceFrom === data.priceTo
                  ? formatPrice(data.priceFrom)
                  : `${formatPrice(data.priceFrom)} – ${formatPrice(data.priceTo)}`
              : '';

    const open = () => {
        if (!data.urlPath) return;
        navigate(data.urlPath);
        onNavigate?.();
    };

    return (
        <Box
            sx={{
                display: 'flex',
                gap: 1.25,
                alignItems: 'center',
                minWidth: 220,
                maxWidth: 320,
                p: 1,
                mb: 0.75,
                borderRadius: 2,
                bgcolor: isMe ? 'rgba(255,255,255,0.16)' : 'action.hover',
                border: '1px solid',
                borderColor: isMe ? 'rgba(255,255,255,0.35)' : 'divider',
            }}
        >
            {data.imageUrl ? (
                <Box
                    component='img'
                    src={data.imageUrl}
                    alt={data.title ?? ''}
                    sx={{
                        width: 56,
                        height: 56,
                        borderRadius: 1.5,
                        objectFit: 'cover',
                        flexShrink: 0,
                        cursor: 'pointer',
                    }}
                    onClick={open}
                />
            ) : null}
            <Box sx={{ minWidth: 0, flex: 1 }}>
                {data.title ? (
                    <Typography
                        variant='body2'
                        sx={{
                            fontWeight: 700,
                            lineHeight: 1.35,
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                        }}
                    >
                        {data.title}
                    </Typography>
                ) : null}
                {priceText || categoryLabel ? (
                    <Typography
                        variant='caption'
                        sx={{ display: 'block', opacity: 0.85, mt: 0.25 }}
                    >
                        {[priceText, categoryLabel]
                            .filter(Boolean)
                            .join(' · ')}
                    </Typography>
                ) : null}
                <Button
                    size='small'
                    variant='text'
                    onClick={open}
                    sx={{
                        p: 0,
                        mt: 0.25,
                        minHeight: 32,
                        fontWeight: 700,
                        color: isMe ? 'inherit' : 'primary.main',
                        textDecoration: 'underline',
                    }}
                >
                    {t('chat.viewPost')}
                </Button>
            </Box>
        </Box>
    );
};

export default PostMessageCard;
