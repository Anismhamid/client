import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import StarRoundedIcon from '@mui/icons-material/StarRounded';
import {
    alpha,
    Avatar,
    Box,
    Button,
    Card,
    CardMedia,
    Divider,
    IconButton,
    Menu,
    MenuItem,
    Stack,
    Typography,
} from '@mui/material';
import {
    Bookmark,
    BookmarkBorder,
    ChatBubbleOutline,
    ImageNotSupportedOutlined,
    MoreHoriz,
    Share as ShareIcon,
    LocationOn,
    VisibilityRounded,
    AccessTimeRounded,
} from '@mui/icons-material';
import { FunctionComponent, Dispatch, SetStateAction, useState } from 'react';
import { generatePath, Link, useNavigate } from 'react-router-dom';
import { Posts } from '../../../interfaces/Posts';
import {
    formatPrice,
    getFinalPrice,
    getValidDiscount,
    hasValidPrice,
} from '../../../helpers/dateAndPriceFormat';
import { useTranslation } from 'react-i18next';
import handleRTL from '../../../locales/handleRTL';
import { showError, showSuccess } from '../../../atoms/toasts/ReactToast';
import LikeButton from '../../../atoms/like/LikeButton';
import { path } from '../../../routes/routes';
import { formatTimeAgo } from './helpers/helperFunctions';
import { useUser } from '../../../hooks/useUSer';
import SealBadge from '../home/SealBadge';
import { useChatWindow } from '../../../context/ChatWindowContext';
import { UserMessage } from '../../../interfaces/chat/usersMessages';
import ReportButton from '../../reports/ReportButton';
import { getAbsolutePostUrl, getPostUrl } from './helpers/postUrl';
import { categoryPathMap } from '../../../interfaces/postsCategoeis';
import TrustedSellerBadge from '../../market/TrustedSellerBadge';
import type { SellerTrust } from '../../../services/marketInsights';

interface PostCardProps {
    post: Posts;
    discountedPrice: number;
    canEdit?: boolean;
    featured?: boolean;
    setPostIdToUpdate: Dispatch<SetStateAction<string>>;
    onShowUpdateProductModal: () => void;
    openDeleteModal: (name: string) => void;
    setLoadedImages?: React.Dispatch<
        React.SetStateAction<Record<string, boolean>>
    >;
    loadedImages?: Record<string, boolean>;
    category: string;
    onLikeToggle?: (postId: string, liked: boolean) => void;
    updateProductInList?: (updatedPost: Posts) => void;
    /**
     * Ready seller-trust payload from a list response. Optional on purpose:
     * the card never fetches trust itself (no API request per card).
     */
    sellerTrust?: SellerTrust | null;
}

export interface ChatUser {
    _id: string;
    name: {
        first?: string;
        last?: string;
    };
}

const GRADIENT = 'linear-gradient(135deg, #B8860B 0%, #8B4513 100%)';
const INK = '#2E2A26';

const glassBtn = {
    width: 32,
    height: 32,
    color: '#fff',
    bgcolor: alpha(INK, 0.75),
    backdropFilter: 'blur(6px)',
    '&:hover': { bgcolor: alpha(INK, 0.75) },
} as const;

const pill = {
    position: 'absolute',
    color: '#fff',
    fontSize: '0.6875rem',
    fontWeight: 700,
    px: 1,
    py: '3px',
    borderRadius: '999px',
    lineHeight: 1.6,
    backdropFilter: 'blur(6px)',
} as const;

const PostCard: FunctionComponent<PostCardProps> = ({
    post,
    discountedPrice,
    canEdit,
    featured = false,
    setPostIdToUpdate,
    onShowUpdateProductModal,
    openDeleteModal,
    onLikeToggle,
    updateProductInList,
    sellerTrust,
}) => {
    const { t } = useTranslation();
    const dir = handleRTL();
    const { auth, isLoggedIn } = useUser();
    const { openChat } = useChatWindow();
    const navigate = useNavigate();
    const [isBookmarked, setIsBookmarked] = useState(false);
    const [imageUnavailable, setImageUnavailable] = useState(false);
    const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null);

    const productUrl = getPostUrl(post);

    const isOutOfStock = post.in_stock === false;
    const isOwnPost = Boolean(auth?._id) && auth._id === post.seller?._id;
    const sellerName = post.seller?.name?.first || post.seller?.slug || 'بائع';
    const rated =
        post.reviews?.filter((r) => typeof r.rating === 'number') ?? [];
    const postRatingsCount = rated.length;
    const postRating = rated.length
        ? rated.reduce((sum, r) => sum + (r.rating ?? 0), 0) / rated.length
        : 0;
    const validDiscount = getValidDiscount(
        post.price,
        post.sale,
        post.discount,
    );
    // Recompute from source data so a stale discountedPrice prop can never
    // resurrect an invalid discount or a misleading zero price.
    const finalPrice = getFinalPrice(post.price, post.sale, post.discount);
    void discountedPrice;
    const commentsCount = post.reviews?.length || 0;

    const handleMenuOpen = (e: React.MouseEvent<HTMLElement>) =>
        setMenuAnchor(e.currentTarget);
    const handleMenuClose = () => setMenuAnchor(null);

    const handleShare = () => {
        const shareUrl = getAbsolutePostUrl(post);
        const shareText = `${post.product_name} - ${post.price} ${t(
            'postCard.priceCurrency',
        )}`;

        if (navigator.share) {
            navigator
                .share({
                    title: post.product_name,
                    text: shareText,
                    url: shareUrl,
                })
                .then(() => showSuccess(t('postCard.shareSuccess')))
                .catch((error) => {
                    if (error?.name !== 'AbortError') {
                        showError(t('postCard.shareFailed'));
                    }
                });
        } else if (navigator.clipboard) {
            navigator.clipboard
                .writeText(shareUrl)
                .then(() => showSuccess(t('postCard.copySuccess')))
                .catch(() => showError(t('postCard.copyFailed')));
        } else {
            showError(t('postCard.copyFailed'));
        }

        handleMenuClose();
    };

    const setProduct = updateProductInList
        ? (updater: (prev: Posts) => Posts) => {
              updateProductInList(updater(post));
          }
        : undefined;

    const handleContactClick = () => {
        if (!isLoggedIn) {
            navigate('/login');
            return;
        }

        const seller = post.seller;

        if (typeof seller === 'string' || !seller?._id) {
            showError(t('postCard.sellerUnavailable'));
            return;
        }

        openChat(seller as UserMessage);
    };

    const categoryPath =
        categoryPathMap[post.category] ?? `/category/${post.category}`;

    return (
        <Card
            dir={dir}
            elevation={0}
            sx={{
                height: '100%',
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden',
                borderRadius: '18px',
                border: '1px solid',
                borderColor: featured ? 'transparent' : 'divider',
                bgcolor: 'background.paper',
                cursor: isOutOfStock ? 'not-allowed' : 'default',
                filter: isOutOfStock ? 'grayscale(0.5)' : 'none',
                transition: 'transform 220ms ease, box-shadow 220ms ease',
                '&:focus-within': {
                    outline: `3px solid ${alpha('#B8860B', 0.45)}`,
                    outlineOffset: 2,
                },
                '@media (hover: hover)': {
                    '&:hover': {
                        transform: isOutOfStock ? 'none' : 'translateY(-4px)',
                        boxShadow: isOutOfStock
                            ? 'none'
                            : featured
                              ? '0 14px 34px rgba(184,134,11,0.25)'
                              : '0 10px 28px rgba(0,0,0,0.10)',
                    },
                },
                ...(featured && {
                    '&::before': {
                        content: '""',
                        position: 'absolute',
                        inset: 0,
                        padding: '2px',
                        borderRadius: '18px',
                        background: GRADIENT,
                        WebkitMask:
                            'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
                        WebkitMaskComposite: 'xor',
                        maskComposite: 'exclude',
                        pointerEvents: 'none',
                        zIndex: 3,
                    },
                }),
            }}
            role='article'
            // FIX 1: Replaced aria-label with aria-labelledby to prevent overriding inner visible text
            aria-labelledby={`post-title-${post._id}`}
        >
            {/* ── FEATURED STRIP ── */}
            {featured && (
                <Box
                    sx={{
                        background: GRADIENT,
                        color: '#fff',
                        py: '5px',
                        textAlign: 'center',
                        fontWeight: 600,
                        fontSize: '0.75rem',
                        letterSpacing: 0.3,
                    }}
                >
                    {t('ads.financed')}
                </Box>
            )}

            {/* ── IMAGE ── */}
            <Box
                sx={{
                    position: 'relative',
                    aspectRatio: '4 / 3',
                    overflow: 'hidden',
                    flexShrink: 0,
                }}
            >
                <Link
                    to={productUrl}
                    onClick={(e) => {
                        if (isOutOfStock) {
                            e.preventDefault();
                            showError(t('postCard.outOfStockError'));
                        }
                    }}
                    style={{ position: 'absolute', inset: 0, display: 'block' }}
                    tabIndex={-1} // FIX: Prevent double tabbing since title link goes to same place
                    aria-hidden='true' // Screen reader will use the title link instead
                >
                    {imageUnavailable ? (
                        <Box
                            sx={{
                                position: 'absolute',
                                inset: 0,
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: 1,
                                color: 'text.secondary',
                                background: `linear-gradient(145deg, ${alpha('#B8860B', 0.12)}, ${alpha(INK, 0.04)})`,
                            }}
                        >
                            <ImageNotSupportedOutlined
                                sx={{ fontSize: 36, opacity: 0.65 }}
                            />
                            <Typography variant='caption'>
                                {t('postCard.imageUnavailable')}
                            </Typography>
                        </Box>
                    ) : (
                        <CardMedia
                            component='img'
                            image={post.image.url}
                            alt={post.product_name}
                            loading='lazy'
                            onError={() => setImageUnavailable(true)}
                            sx={{
                                position: 'absolute',
                                inset: 0,
                                width: '100%',
                                height: '100%',
                                objectFit: 'cover',
                                aspectRatio: { xs: '16 / 11', sm: '4 / 3' },
                                overflow: 'hidden',
                                bgcolor: 'action.hover',
                                transition: 'transform 0.3s ease',
                                '@media (hover: hover)': {
                                    '&:hover': {
                                        transform: isOutOfStock
                                            ? 'none'
                                            : 'scale(1.06)',
                                    },
                                },
                            }}
                        />
                    )}
                </Link>

                {/* scrim */}
                <Box
                    sx={{
                        position: 'absolute',
                        inset: 0,
                        pointerEvents: 'none',
                        background: `linear-gradient(to top, ${alpha(INK, 0.55)} 0%, ${alpha(INK, 0)} 45%)`,
                    }}
                />

                {/* discount */}
                {validDiscount > 0 && (
                    <Box
                        sx={{
                            ...pill,
                            top: 10,
                            insetInlineStart: 10,
                            bgcolor: 'error.main',
                        }}
                    >
                        -{validDiscount}%
                    </Box>
                )}

                {/* menu */}
                <IconButton
                    size='small'
                    onClick={handleMenuOpen}
                    // FIX 2: Changed label to describe action, not just "share"
                    aria-label={t('postCard.menuOptions', 'خيارات الإعلان')}
                    sx={{
                        ...glassBtn,
                        position: 'absolute',
                        top: 10,
                        insetInlineEnd: 10,
                    }}
                >
                    <MoreHoriz sx={{ fontSize: 18 }} />
                </IconButton>

                {/* condition */}
                {post.isNew !== undefined && (
                    <Box
                        sx={{
                            ...pill,
                            bottom: 10,
                            insetInlineStart: 10,
                            bgcolor: post.isNew
                                ? 'rgba(46,125,50,0.85)'
                                : alpha(INK, 0.6),
                        }}
                    >
                        {post.isNew
                            ? t('postCard.new')
                            : t('postCard.used')}
                    </Box>
                )}

                {/* out of stock */}
                {isOutOfStock && (
                    <Box
                        sx={{
                            position: 'absolute',
                            inset: 0,
                            display: 'grid',
                            placeItems: 'center',
                            bgcolor: alpha(INK, 0.45),
                            pointerEvents: 'none',
                        }}
                    >
                        <Box
                            sx={{
                                color: '#fff',
                                fontWeight: 700,
                                fontSize: '0.8125rem',
                                px: 1.75,
                                py: 0.5,
                                border: '1.5px solid #fff',
                                borderRadius: '8px',
                                letterSpacing: 0.5,
                            }}
                        >
                            {t('postCard.outOfStock')}
                        </Box>
                    </Box>
                )}

                {/* featured seal */}
                {featured && (
                    <Box
                        sx={{
                            position: 'absolute',
                            bottom: 8,
                            insetInlineEnd: 8,
                            zIndex: 2,
                        }}
                    >
                        <SealBadge size={40} rotate={-8}>
                            <StarRoundedIcon sx={{ fontSize: 18 }} />
                        </SealBadge>
                    </Box>
                )}
            </Box>

            {/* ── BODY ── */}
            <Box sx={{ px: 2, pt: 1.5, pb: 1.25, flexGrow: 1 }}>
                {/* category / brand */}
                <Stack
                    direction='row'
                    alignItems='center'
                    flexWrap='wrap'
                    gap={0.6}
                    sx={{ mb: 0.75, minHeight: 25 }}
                >
                    <Link to={categoryPath} style={{ textDecoration: 'none' }}>
                        <Typography
                            sx={{
                                fontSize: '0.6875rem',
                                fontWeight: 700,
                                color: '#8B4513',
                                bgcolor: alpha('#B8860B', 0.11),
                                px: 0.85,
                                py: 0.35,
                                borderRadius: 1.25,
                                lineHeight: 1.35,
                            }}
                        >
                            {t(`categories.${post.category}.label`)}
                        </Typography>
                    </Link>
                    {post.subcategory && (
                        <>
                            <Link
                                to={`${categoryPath}/${post.subcategory}`}
                                style={{ textDecoration: 'none' }}
                            >
                                <Typography
                                    component='span'
                                    sx={{
                                        color: 'text.secondary',
                                        fontSize: '0.6875rem',
                                        px: 0.75,
                                        py: 0.35,
                                        bgcolor: 'action.hover',
                                        borderRadius: 1.25,
                                        lineHeight: 1.35,
                                        '&:hover': {
                                            color: 'text.primary',
                                            bgcolor: alpha('#B8860B', 0.1),
                                        },
                                    }}
                                >
                                    {t(
                                        `categories.${post.category}.subCategories.${post.subcategory}`,
                                    )}
                                </Typography>
                            </Link>
                        </>
                    )}
                    {post.brand && (
                        <Typography
                            component='span'
                            sx={{
                                color: 'text.secondary',
                                fontSize: '0.6875rem',
                                marginInlineStart: 'auto !important',
                                maxWidth: '40%',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                            }}
                        >
                            {post.brand}
                        </Typography>
                    )}
                </Stack>

                {/* title */}
                <Link to={productUrl} style={{ textDecoration: 'none' }}>
                    <Typography
                        id={`post-title-${post._id}`} // FIX: Added ID for aria-labelledby
                        variant='subtitle2'
                        component={'p'}
                        sx={{
                            fontSize: '0.9688rem',
                            fontWeight: 700,
                            lineHeight: 1.45,
                            color: 'text.primary',
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                            '&:hover': { textDecoration: 'underline' },
                        }}
                    >
                        {post.product_name}
                    </Typography>
                </Link>

                {/* price */}
                <Stack
                    direction='row'
                    alignItems='baseline'
                    spacing={1}
                    sx={{
                        mt: 1,
                        px: 1.1,
                        py: 0.9,
                        minHeight: 48,
                        borderRadius: 2,
                        bgcolor: alpha('#B8860B', 0.07),
                        border: '1px solid',
                        borderColor: alpha('#B8860B', 0.15),
                    }}
                >
                    <Typography
                        component='span'
                        sx={{
                            fontSize: '1.3rem',
                            fontWeight: 800,
                            lineHeight: 1.1,
                            color: 'text.primary',
                            whiteSpace: 'nowrap',
                        }}
                    >
                        {hasValidPrice(post.price)
                            ? formatPrice(finalPrice)
                            : t('common.product.priceOnRequest', {
                                  defaultValue: 'السعر عند الاتفاق',
                              })}
                    </Typography>
                    {validDiscount > 0 && (
                        <Typography
                            component='span'
                            sx={{
                                color: 'text.secondary', // FIX: Darkened from disabled
                                textDecoration: 'line-through',
                                fontSize: '0.8125rem',
                            }}
                        >
                            {formatPrice(post.price)}
                        </Typography>
                    )}
                </Stack>

                {/* description */}
                {post.description && (
                    <Typography
                        variant='body2'
                        component='p'
                        sx={{
                            mt: 0.75,
                            fontSize: '0.8125rem',
                            color: 'text.secondary',
                            lineHeight: 1.6,
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                        }}
                    >
                        {post.description}
                    </Typography>
                )}

                {/* meta row */}
                <Stack
                    direction='row'
                    alignItems='center'
                    flexWrap='wrap'
                    columnGap={1.5}
                    rowGap={0.25}
                    sx={{ mt: 1, color: 'text.secondary' }}
                >
                    {post.location && (
                        <Stack
                            direction='row'
                            alignItems='center'
                            spacing={0.25}
                        >
                            <LocationOn sx={{ fontSize: 14 }} />
                            <Typography
                                variant='caption'
                                component='span'
                                sx={{ fontSize: '0.72rem' }}
                            >
                                {post.location}
                            </Typography>
                        </Stack>
                    )}
                    <Stack direction='row' alignItems='center' spacing={0.25}>
                        <AccessTimeRounded sx={{ fontSize: 13 }} />
                        <Typography
                            variant='caption'
                            component='span'
                            sx={{ fontSize: '0.72rem' }}
                        >
                            {formatTimeAgo(String(post.createdAt), t) || ''}
                        </Typography>
                    </Stack>
                    <Stack direction='row' alignItems='center' spacing={0.25}>
                        <VisibilityRounded sx={{ fontSize: 13 }} />
                        <Typography
                            variant='caption'
                            component='span' // FIX: Changed to span
                            sx={{ fontSize: '0.72rem' }}
                        >
                            {post.views || 0}
                        </Typography>
                    </Stack>
                </Stack>
            </Box>

            {/* ── SELLER ── */}
            <Box
                sx={{
                    px: 2,
                    py: 1.25,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                    borderTop: '1px dashed',
                    borderColor: 'divider',
                }}
            >
                <Link
                    to={generatePath(path.CustomerProfile, {
                        slug: encodeURIComponent(post.seller?.slug ?? ''),
                    })}
                    style={{
                        textDecoration: 'none',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        minWidth: 0,
                        flex: 1,
                    }}
                >
                    <Avatar
                        src={post.seller?.image?.url}
                        alt={sellerName}
                        imgProps={{
                            referrerPolicy: 'no-referrer',
                            onError: (e) => {
                                e.currentTarget.src = '/default-avatar.png';
                            },
                        }}
                        sx={{
                            width: 34,
                            height: 34,
                            border: '2px solid',
                            borderColor: '#B8860B',
                        }}
                    />

                    <Typography
                        noWrap
                        sx={{
                            fontSize: '0.8125rem',
                            fontWeight: 600,
                            color: 'text.primary',
                            '&:hover': { textDecoration: 'underline' },
                        }}
                    >
                        {sellerName}
                    </Typography>
                    <Box sx={{ minWidth: 0 }}>
                        <Stack
                            direction='row'
                            alignItems='center'
                            spacing={0.25}
                        >
                            <StarRoundedIcon
                                sx={{
                                    fontSize: 14,
                                    color:
                                        postRatingsCount > 0
                                            ? '#B8860B'
                                            : 'text.disabled',
                                }}
                            />
                            <Typography
                                variant='caption'
                                component='span'
                                sx={{
                                    fontSize: '0.72rem',
                                    fontWeight: 600,
                                    color: 'text.secondary',
                                }}
                            >
                                {postRatingsCount > 0
                                    ? postRating.toFixed(1)
                                    : '—'}
                            </Typography>
                            {postRatingsCount > 0 && (
                                <Typography
                                    variant='caption'
                                    component='span'
                                    sx={{
                                        fontSize: '0.68rem',
                                        color: 'text.secondary',
                                    }}
                                >
                                    ({postRatingsCount})
                                </Typography>
                            )}
                        </Stack>
                    </Box>
                </Link>

                {sellerTrust && (
                    <TrustedSellerBadge trust={sellerTrust} compact />
                )}

                {!isOwnPost && post.location && (
                    // FIX 3: Removed Tooltip wrapper to prevent duplicate screen reader announcements
                    <IconButton
                        component='a'
                        href={`https://waze.com/ul?q=${encodeURIComponent(post.location || '')}&navigate=yes`}
                        target='_blank'
                        rel='noopener noreferrer'
                        aria-label={t('postCard.waze', 'افتح الموقع في ويز')}
                        sx={{
                            width: 34,
                            height: 34,
                            border: '1px solid',
                            borderColor: 'divider',
                            borderRadius: '10px',
                        }}
                    >
                        <img
                            src='/waze.png'
                            width={16}
                            alt=''
                            aria-hidden='true'
                        />
                    </IconButton>
                )}
            </Box>

            {/* ── CONTACT ── */}
            {!isOwnPost && (
                <Box sx={{ px: 2, pb: 1.5 }}>
                    <Button
                        fullWidth
                        disableElevation
                        startIcon={
                            <ChatBubbleOutline
                                sx={{ fontSize: '16px !important' }}
                                aria-hidden='true'
                            />
                        }
                        onClick={handleContactClick}
                        aria-label={`${t('common.contact')} ${sellerName}`}
                        sx={{
                            height: 38,
                            borderRadius: '10px',
                            textTransform: 'none',
                            fontWeight: 700,
                            fontSize: '0.875rem',
                            color: '#fff',
                            background: GRADIENT,
                            '&:hover': {
                                background: GRADIENT,
                                filter: 'brightness(1.1)',
                            },
                        }}
                    >
                        {t('common.contact')}
                    </Button>
                </Box>
            )}

            {/* ── ACTIONS ── */}
            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'stretch',
                    borderTop: '1px solid',
                    borderColor: 'divider',
                }}
            >
                <Box
                    sx={{ flex: 1, display: 'flex', justifyContent: 'center' }}
                >
                    <LikeButton
                        product={post}
                        setProduct={setProduct}
                        onLikeToggle={onLikeToggle}
                    />
                </Box>

                <Divider orientation='vertical' flexItem />

                <Button
                    fullWidth
                    onClick={() => navigate(productUrl)}
                    startIcon={
                        <ChatBubbleOutline
                            sx={{ fontSize: '16px !important' }}
                            aria-hidden='true'
                        />
                    }
                    aria-label={`${commentsCount} ${t('review.comments', 'تعليقات')}`}
                    sx={{
                        flex: 1,
                        py: 1,
                        gap: 0.5,
                        borderRadius: 0,
                        textTransform: 'none',
                        fontSize: '0.8125rem',
                        fontWeight: 500,
                        color: 'text.secondary',
                        '&:hover': {
                            bgcolor: 'action.hover',
                            color: 'text.primary',
                        },
                    }}
                >
                    {commentsCount > 0 ? commentsCount : t('review.comments')}
                </Button>

                <Divider orientation='vertical' flexItem />

                <Button
                    fullWidth
                    onClick={() => setIsBookmarked((v) => !v)}
                    aria-pressed={isBookmarked}
                    aria-label={t('postCard.save', 'حفظ الإعلان')}
                    startIcon={
                        isBookmarked ? (
                            <Bookmark
                                sx={{ fontSize: '16px !important' }}
                                aria-hidden='true'
                            />
                        ) : (
                            <BookmarkBorder
                                sx={{ fontSize: '16px !important' }}
                                aria-hidden='true'
                            />
                        )
                    }
                    sx={{
                        flex: 1,
                        py: 1,
                        gap: 0.5,
                        borderRadius: 0,
                        textTransform: 'none',
                        fontSize: '0.8125rem',
                        fontWeight: 500,
                        color: isBookmarked ? 'primary.main' : 'text.secondary',
                        '&:hover': { bgcolor: 'action.hover' },
                    }}
                >
                    {t('postCard.save')}
                </Button>
            </Box>

            {/* ── MENU ── */}
            <Menu
                anchorEl={menuAnchor}
                open={Boolean(menuAnchor)}
                onClose={handleMenuClose}
                slotProps={{
                    paper: {
                        sx: {
                            borderRadius: '12px',
                            border: '1px solid',
                            borderColor: 'divider',
                            boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
                            minWidth: 170,
                        },
                    },
                }}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                transformOrigin={{ vertical: 'top', horizontal: 'right' }}
            >
                <MenuItem
                    onClick={handleShare}
                    sx={{ fontSize: '0.8125rem', gap: 1 }}
                >
                    <ShareIcon sx={{ fontSize: 16 }} aria-hidden='true' />
                    {t('postCard.share')}
                </MenuItem>

                <MenuItem sx={{ fontSize: '0.8125rem', gap: 1 }}>
                    <ReportButton
                        targetId={post._id as string}
                        type='post'
                        showLabel
                    />
                </MenuItem>

                {canEdit && <Divider />}

                {canEdit && (
                    <MenuItem
                        onClick={() => {
                            setPostIdToUpdate(post._id as string);
                            onShowUpdateProductModal();
                            handleMenuClose();
                        }}
                        sx={{ fontSize: '0.8125rem', gap: 1 }}
                    >
                        <EditIcon sx={{ fontSize: 16 }} aria-hidden='true' />
                        {t('postCard.edit')}
                    </MenuItem>
                )}

                {canEdit && (
                    <MenuItem
                        onClick={() => {
                            openDeleteModal(post._id as string);
                            handleMenuClose();
                        }}
                        sx={{ fontSize: '0.8125rem', gap: 1 }}
                    >
                        <DeleteIcon
                            sx={{ fontSize: 16, color: 'error.main' }}
                            aria-hidden='true'
                        />
                        <Typography color='error' variant='inherit'>
                            {t('postCard.delete')}
                        </Typography>
                    </MenuItem>
                )}
            </Menu>
        </Card>
    );
};

export default PostCard;
