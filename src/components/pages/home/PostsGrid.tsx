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
    alpha,
    Box,
    Button,
    Container,
    Grid,
    InputAdornment,
    MenuItem,
    Skeleton,
    Stack,
    TextField,
    Typography,
} from '@mui/material';

import CloudOffRoundedIcon from '@mui/icons-material/CloudOffRounded';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import SearchOffIcon from '@mui/icons-material/SearchOff';
import StorefrontRoundedIcon from '@mui/icons-material/StorefrontRounded';

import { m, AnimatePresence } from 'framer-motion';

import { useTranslation } from 'react-i18next';

import { Posts } from '../../../interfaces/Posts';

import PostCard from '../products/PostsCard';

import JsonLd from '../../../../utils/JsonLd';
import { generateProductsItemListJsonLd } from '../../../../utils/structuredData';

import SealBadge from './SealBadge';
import { BRAND } from '../../navbar/theme/brand';
import { getAbsolutePostUrl } from '../products/helpers/postUrl';
import { getFinalPrice } from '../../../helpers/dateAndPriceFormat';

interface PostGridProps {
    posts: Posts[];
    error: string | null;
    loading: boolean;
    onRetry: () => void;
    onCreatePost: () => void;
    canEdit: boolean;
    featured?: boolean;

    onSetPostIdToUpdate: (id: string) => void;
    onShowUpdateModal: () => void;
    onOpenDeleteModal: (name: string) => void;
    onLikeToggle: (id: string, liked?: boolean) => void;
}

const INITIAL_VISIBLE = 8;
const LOAD_MORE_STEP = 12;

const getCreatedAtTimestamp = (value?: Date | string) => {
    const timestamp =
        value instanceof Date
            ? value.getTime()
            : value
              ? new Date(value).getTime()
              : 0;

    return Number.isFinite(timestamp) ? timestamp : 0;
};

const PostGrid: FunctionComponent<PostGridProps> = ({
    posts,
    error,
    loading,
    onRetry,
    onCreatePost,
    canEdit,
    onSetPostIdToUpdate,
    onShowUpdateModal,
    onOpenDeleteModal,
    onLikeToggle,
}) => {
    const { t } = useTranslation();

    const [visibleCount, setVisibleCount] = useState<number>(INITIAL_VISIBLE);
    const [sortBy, setSortBy] = useState<
        'newest' | 'priceAsc' | 'priceDesc'
    >('newest');
    const [locationFilter, setLocationFilter] = useState('');

    const observerRef = useRef<HTMLDivElement | null>(null);

    /* SAFE POSTS */
    const safePosts = useMemo(() => {
        if (!Array.isArray(posts)) return [];

        return posts.filter((post): post is Posts & { _id: string } =>
            Boolean(post?._id),
        );
    }, [posts]);

    const sortedPosts = useMemo(() => {
        const normalizedLocation = locationFilter.trim().toLocaleLowerCase();
        const matchesLocation = safePosts.filter(
            (post) =>
                !normalizedLocation ||
                String(post.location ?? '')
                    .toLocaleLowerCase()
                    .includes(normalizedLocation),
        );

        return matchesLocation.sort((a, b) => {
            if (sortBy === 'priceAsc') return a.price - b.price;
            if (sortBy === 'priceDesc') return b.price - a.price;

            return (
                getCreatedAtTimestamp(b.createdAt) -
                getCreatedAtTimestamp(a.createdAt)
            );
        });
    }, [locationFilter, safePosts, sortBy]);

    const visibleProducts = useMemo(
        () => sortedPosts.slice(0, visibleCount),
        [sortedPosts, visibleCount],
    );

    /* LOAD MORE */
    const hasMore = visibleCount < sortedPosts.length;

    const handleLoadMore = useCallback(() => {
        setVisibleCount((previousCount) => {
            if (previousCount >= sortedPosts.length) return previousCount;
            return Math.min(
                previousCount + LOAD_MORE_STEP,
                sortedPosts.length,
            );
        });
    }, [sortedPosts.length]);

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
    const hasNoMatches = !isEmpty && sortedPosts.length === 0;

    return (
        <>
            {/* SEO */}
            <JsonLd
                data={generateProductsItemListJsonLd(
                    safePosts.slice(0, 20),
                    getAbsolutePostUrl,
                )}
            />

            {/* PRODUCTS */}
            <Container
                maxWidth='lg'
                sx={{ py: { xs: 3, md: 5 }, px: { xs: 1.5, sm: 3, md: 4 } }}
                id='products-section'
            >
                {!isEmpty && !loading && !error && (
                    <Box
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            flexWrap: 'wrap',
                            gap: 1.5,
                            mb: 2,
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
                                count: sortedPosts.length,
                                defaultValue: '{{count}} منشور',
                            })}
                        </Typography>
                        <Stack
                            direction={{ xs: 'column', sm: 'row' }}
                            spacing={1}
                            sx={{ width: { xs: '100%', sm: 'auto' } }}
                        >
                            <TextField
                                select
                                size='small'
                                label={t('marketplaceGrid.sortBy')}
                                value={sortBy}
                                onChange={(event) => {
                                    const value = event.target.value;
                                    setSortBy(
                                        value === 'priceAsc' ||
                                            value === 'priceDesc'
                                            ? value
                                            : 'newest',
                                    );
                                }}
                                sx={{ minWidth: { xs: '100%', sm: 185 } }}
                            >
                                <MenuItem value='newest'>
                                    {t('marketplaceGrid.newest')}
                                </MenuItem>
                                <MenuItem value='priceAsc'>
                                    {t('marketplaceGrid.priceLow')}
                                </MenuItem>
                                <MenuItem value='priceDesc'>
                                    {t('marketplaceGrid.priceHigh')}
                                </MenuItem>
                            </TextField>
                            <TextField
                                size='small'
                                label={t('marketplaceGrid.location')}
                                value={locationFilter}
                                onChange={(event) =>
                                    setLocationFilter(event.target.value)
                                }
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position='start'>
                                            <LocationOnOutlinedIcon fontSize='small' />
                                        </InputAdornment>
                                    ),
                                }}
                                sx={{ width: { xs: '100%', sm: 220 } }}
                            />
                        </Stack>
                    </Box>
                )}

                <AnimatePresence mode='wait'>
                    {loading ? (
                        <Grid
                            container
                            spacing={{ xs: 1.5, md: 2.5 }}
                            role='status'
                            aria-label={t('common.loading', 'جاري التحميل')}
                        >
                            {Array.from({ length: 8 }, (_, index) => (
                                <Grid
                                    key={index}
                                    size={{ xs: 12, sm: 6, md: 4, lg: 3 }}
                                >
                                    <Box
                                        sx={{
                                            p: 1.5,
                                            border: '1px solid',
                                            borderColor: 'divider',
                                            borderRadius: 3,
                                            bgcolor: 'background.paper',
                                        }}
                                    >
                                        <Skeleton
                                            variant='rounded'
                                            height={190}
                                            sx={{ borderRadius: 2 }}
                                        />
                                        <Skeleton
                                            width='42%'
                                            sx={{ mt: 1.5 }}
                                        />
                                        <Skeleton width='82%' />
                                        <Skeleton width='58%' height={32} />
                                    </Box>
                                </Grid>
                            ))}
                        </Grid>
                    ) : error ? (
                        <Box
                            role='alert'
                            sx={{
                                textAlign: 'center',
                                py: { xs: 5, md: 7 },
                                px: { xs: 2, md: 3 },
                                border: '1px solid',
                                borderColor: (theme) =>
                                    alpha(BRAND.gold, theme.palette.mode === 'dark' ? 0.3 : 0.2),
                                borderRadius: 4,
                                bgcolor: 'background.paper',
                                boxShadow: '0 18px 50px -38px rgba(30,24,16,0.35)',
                            }}
                        >
                            <Box
                                sx={{
                                    width: 58,
                                    height: 58,
                                    mx: 'auto',
                                    mb: 2,
                                    display: 'grid',
                                    placeItems: 'center',
                                    borderRadius: '18px',
                                    color: BRAND.brown,
                                    bgcolor: alpha(BRAND.gold, 0.1),
                                }}
                            >
                                <CloudOffRoundedIcon sx={{ fontSize: 28 }} />
                            </Box>
                            <Typography variant='h6' fontWeight={800}>
                                {t('categories.loadError')}
                            </Typography>
                            <Typography
                                variant='body2'
                                color='text.secondary'
                                sx={{ mt: 0.75 }}
                            >
                                {t(
                                    'common.tryAgain',
                                    'يرجى المحاولة مرة أخرى بعد قليل.',
                                )}
                            </Typography>
                            <Button
                                onClick={onRetry}
                                variant='contained'
                                sx={{
                                    mt: 2.5,
                                    px: 3,
                                    borderRadius: 2.5,
                                    fontWeight: 700,
                                    background: BRAND.gradient,
                                }}
                            >
                                {t('categories.retry')}
                            </Button>
                        </Box>
                    ) : !isEmpty && !hasNoMatches ? (
                        <Grid container spacing={{ xs: 1.5, md: 2.5 }}>
                            {visibleProducts.map((post, index) => {
                                const discountedPrice = getFinalPrice(
                                    post.price,
                                    post.sale,
                                    post.discount,
                                );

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
                                        {isEmpty ? (
                                            <StorefrontRoundedIcon
                                                sx={{ fontSize: 24 }}
                                            />
                                        ) : (
                                            <SearchOffIcon
                                                sx={{ fontSize: 24 }}
                                            />
                                        )}
                                    </SealBadge>
                                </Box>

                                <Typography
                                    variant='h6'
                                    component='p' // FIX: Explicit paragraph
                                    fontWeight={700}
                                    sx={{ position: 'relative' }}
                                >
                                    {t(
                                        isEmpty
                                            ? 'marketplaceGrid.emptyTitle'
                                            : 'marketplaceGrid.noLocationResults',
                                    )}
                                </Typography>

                                <Typography
                                    variant='body2'
                                    color='text.secondary'
                                    sx={{ mt: 1, position: 'relative' }}
                                >
                                    {t(
                                        isEmpty
                                            ? 'marketplaceGrid.emptyDescription'
                                            : 'marketplaceGrid.noLocationResultsDescription',
                                    )}
                                </Typography>
                                <Button
                                    onClick={() =>
                                        isEmpty
                                            ? onCreatePost()
                                            : setLocationFilter('')
                                    }
                                    variant={isEmpty ? 'contained' : 'outlined'}
                                    sx={{
                                        mt: 2.5,
                                        px: 3,
                                        borderRadius: 2.5,
                                        fontWeight: 700,
                                        ...(isEmpty && {
                                            color: '#fff',
                                            background: BRAND.gradient,
                                            '&:hover': {
                                                background: BRAND.gradient,
                                                filter: 'brightness(1.05)',
                                            },
                                        }),
                                    }}
                                >
                                    {t(
                                        isEmpty
                                            ? 'marketplaceGrid.createFirst'
                                            : 'marketplaceGrid.clearLocation',
                                    )}
                                </Button>
                            </Box>
                        </m.div>
                    )}
                </AnimatePresence>

                {/* Load-more sentinel + explicit button. No perpetual
                    spinner: revealing more is local and instant. */}
                {hasMore && !loading && !error && (
                    <Box
                        ref={observerRef}
                        sx={{
                            py: 4,
                            display: 'flex',
                            justifyContent: 'center',
                        }}
                    >
                        <Button
                            variant='outlined'
                            onClick={handleLoadMore}
                            sx={{
                                px: 3,
                                borderRadius: 2.5,
                                fontWeight: 700,
                                borderColor: alpha(BRAND.brown, 0.35),
                                color: BRAND.brown,
                                '&:hover': {
                                    borderColor: BRAND.brown,
                                    bgcolor: alpha(BRAND.brown, 0.05),
                                },
                            }}
                        >
                            {t('common.loadMore', 'عرض المزيد')}
                        </Button>
                    </Box>
                )}
            </Container>
        </>
    );
};

export default PostGrid;