// components/home/PostsGrid.tsx
import {
    useRef,
    useMemo,
    useState,
    useEffect,
    FunctionComponent,
    useCallback,
} from 'react';

import {
    Box,
    Button,
    CircularProgress,
    Container,
    Grid,
    Typography,
} from '@mui/material';

import SearchOffIcon from '@mui/icons-material/SearchOff';

import { m, AnimatePresence } from 'framer-motion';

import { useTranslation } from 'react-i18next';

import { Posts } from '../../../interfaces/Posts';

import PostCard from '../products/PostsCard';

import JsonLd from '../../../../utils/JsonLd';
import { generateProductsItemListJsonLd } from '../../../../utils/structuredData';

import SealBadge from './SealBadge';
import { BRAND } from '../../navbar/theme/brand';
import { getAbsolutePostUrl } from '../products/helpers/postUrl';

interface PostGridProps {
    posts: Posts[];
    error: string | null;
    loading: boolean;
    onRetry: () => void;
    canEdit: boolean;
    featured?: boolean;

    onSetPostIdToUpdate: (id: string) => void;
    onShowUpdateModal: () => void;
    onOpenDeleteModal: (name: string) => void;
    onLikeToggle: (id: string, liked?: boolean) => void;
}

const INITIAL_VISIBLE = 16;
const LOAD_MORE_STEP = 12;

const PostGrid: FunctionComponent<PostGridProps> = ({
    posts,
    error,
    loading,
    onRetry,
    canEdit,
    onSetPostIdToUpdate,
    onShowUpdateModal,
    onOpenDeleteModal,
    onLikeToggle,
}) => {
    const { t } = useTranslation();

    const [visibleCount, setVisibleCount] = useState<number>(INITIAL_VISIBLE);

    const observerRef = useRef<HTMLDivElement | null>(null);

    /* SAFE POSTS */
    const safePosts = useMemo(() => {
        if (!Array.isArray(posts)) return [];

        return posts.filter((post): post is Posts & { _id: string } =>
            Boolean(post?._id),
        );
    }, [posts]);

    const visibleProducts = useMemo(
        () => safePosts.slice(0, visibleCount),
        [safePosts, visibleCount],
    );

    /* LOAD MORE */
    const hasMore = visibleCount < safePosts.length;

    const handleLoadMore = useCallback(() => {
        setVisibleCount((previousCount) => {
            if (previousCount >= safePosts.length) return previousCount;
            return Math.min(previousCount + LOAD_MORE_STEP, safePosts.length);
        });
    }, [safePosts.length]);

    /* INFINITE SCROLL */
    useEffect(() => {
        const target = observerRef.current;

        if (!target || !hasMore) return;

        const observer = new IntersectionObserver(
            (entries) => {
                if (entries[0]?.isIntersecting) handleLoadMore();
            },
            { threshold: 0.1, rootMargin: '150px' },
        );

        observer.observe(target);

        return () => observer.disconnect();
    }, [handleLoadMore, hasMore]);

    const isEmpty = safePosts.length === 0;

    return (
        <Container>
            {/* SEO */}
            <JsonLd
                data={generateProductsItemListJsonLd(
                    safePosts.slice(0, 20),
                    getAbsolutePostUrl,
                )}
            />

            {/* PRODUCTS */}
            <Container maxWidth='lg' sx={{ py: 4 }} id='products-section'>
                {!isEmpty && (
                    <Box
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            flexWrap: 'wrap',
                            gap: 1,
                            mb: 3,
                        }}
                    >
                        <Typography
                            variant='caption'
                            component='p' // FIX: Explicit paragraph
                            sx={{
                                px: 1.25,
                                py: 0.5,
                                borderRadius: '999px',
                                border: '1px dashed',
                                borderColor: 'divider',
                                color: 'text.secondary',
                                fontWeight: 600,
                            }}
                        >
                            {t('post', {
                                count: safePosts.length,
                                defaultValue: '{{count}} منشور',
                            })}
                        </Typography>
                    </Box>
                )}

                <AnimatePresence mode='wait'>
                    {loading ? (
                        <Box
                            sx={{
                                display: 'flex',
                                justifyContent: 'center',
                                py: 8,
                            }}
                        >
                            <CircularProgress
                                aria-label={t('common.loading', 'جاري التحميل')}
                            />
                        </Box>
                    ) : error ? (
                        <Box
                            role='alert'
                            sx={{
                                textAlign: 'center',
                                py: 6,
                                px: 3,
                                border: '1px solid',
                                borderColor: 'divider',
                                borderRadius: 3,
                            }}
                        >
                            <Typography variant='h6' fontWeight={700}>
                                {t('categories.loadError')}
                            </Typography>
                            <Button
                                onClick={onRetry}
                                variant='contained'
                                sx={{ mt: 2 }}
                            >
                                {t('categories.retry')}
                            </Button>
                        </Box>
                    ) : !isEmpty ? (
                        <Grid container spacing={2.5}>
                            {visibleProducts.map((post, index) => {
                                const discountedPrice = post.sale
                                    ? post.price -
                                      (post.price * (post.discount || 0)) / 100
                                    : post.price;

                                return (
                                    <Grid
                                        key={post._id}
                                        size={{ xs: 12, sm: 6, md: 4, lg: 3 }}
                                    >
                                        {/* تتحرك مرة وحدة بس، مو كل ما يزيد visibleCount */}
                                        <m.div
                                            initial={{ opacity: 0, y: 10 }}
                                            whileInView={{ opacity: 1, y: 0 }}
                                            viewport={{
                                                once: true,
                                                margin: '-40px',
                                            }}
                                            transition={{
                                                duration: 0.35,
                                                delay:
                                                    (index % LOAD_MORE_STEP) *
                                                    0.03,
                                            }}
                                        >
                                            <PostCard
                                                post={post}
                                                featured={post.featured}
                                                discountedPrice={
                                                    discountedPrice
                                                }
                                                canEdit={canEdit}
                                                setPostIdToUpdate={() =>
                                                    onSetPostIdToUpdate(
                                                        post._id,
                                                    )
                                                }
                                                onShowUpdateProductModal={
                                                    onShowUpdateModal
                                                }
                                                openDeleteModal={
                                                    onOpenDeleteModal
                                                }
                                                category={post.category}
                                                onLikeToggle={onLikeToggle}
                                            />
                                        </m.div>
                                    </Grid>
                                );
                            })}
                        </Grid>
                    ) : (
                        /* EMPTY STATE */
                        <m.div
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.4 }}
                        >
                            <Box
                                role='status' // FIX: Announce empty state to screen readers
                                aria-live='polite'
                                sx={{
                                    textAlign: 'center',
                                    py: 8,
                                    px: 3,
                                    border: '1px dashed',
                                    borderColor: 'divider',
                                    borderRadius: '16px',
                                    position: 'relative',
                                    overflow: 'hidden',
                                }}
                            >
                                <Box
                                    sx={{
                                        position: 'absolute',
                                        inset: 0,
                                        backgroundImage:
                                            BRAND.ledgerLines(0.04),
                                        maskImage:
                                            'radial-gradient(ellipse at center, black 0%, transparent 75%)',
                                        WebkitMaskImage:
                                            'radial-gradient(ellipse at center, black 0%, transparent 75%)',
                                        pointerEvents: 'none',
                                    }}
                                />
                                <Box
                                    sx={{
                                        display: 'flex',
                                        justifyContent: 'center',
                                        mb: 2,
                                        position: 'relative',
                                    }}
                                >
                                    <SealBadge
                                        size={56}
                                        rotate={0}
                                        tone='outline'
                                    >
                                        <SearchOffIcon sx={{ fontSize: 24 }} />
                                    </SealBadge>
                                </Box>

                                <Typography
                                    variant='h6'
                                    component='p' // FIX: Explicit paragraph
                                    fontWeight={700}
                                    sx={{ position: 'relative' }}
                                >
                                    {t('search.noResults', 'لا توجد نتائج')}
                                </Typography>

                                <Typography
                                    variant='body2'
                                    color='text.secondary'
                                    sx={{ mt: 1, position: 'relative' }}
                                >
                                    {t(
                                        'search.tryAnother',
                                        'جرّب البحث باستخدام كلمات أخرى',
                                    )}
                                </Typography>
                            </Box>
                        </m.div>
                    )}
                </AnimatePresence>

                {/* INFINITE SCROLL LOADER */}
                {hasMore && (
                    <Box
                        ref={observerRef}
                        sx={{
                            py: 4,
                            display: 'flex',
                            justifyContent: 'center',
                            minHeight: 60,
                        }}
                    >
                        <CircularProgress
                            size={20}
                            aria-label={t('common.loading', 'جاري التحميل')} // FIX: Explicit accessible name
                            sx={{ color: BRAND.gold }}
                        />
                    </Box>
                )}
            </Container>
        </Container>
    );
};

export default PostGrid;