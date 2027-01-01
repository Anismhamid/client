import {
    FunctionComponent,
    memo,
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
} from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';

import {
    Alert,
    Avatar,
    Box,
    Breadcrumbs,
    Button,
    ButtonBase,
    Chip,
    Container,
    Dialog,
    Divider,
    Grid,
    IconButton,
    LinearProgress,
    Paper,
    Rating,
    Skeleton,
    Stack,
    TextField,
    Tooltip,
    Typography,
    alpha,
    useMediaQuery,
    useTheme,
} from '@mui/material';

import EditIcon from '@mui/icons-material/Edit';
import CloseIcon from '@mui/icons-material/Close';
import DeleteIcon from '@mui/icons-material/Delete';
import { TransformWrapper, TransformComponent } from 'react-zoom-pan-pinch';

import {
    AccessTimeRounded,
    ArrowBack as ArrowBackIcon,
    Comment,
    ContentCopy as ContentCopyIcon,
    Email,
    Facebook as FacebookIcon,
    Error as ErrorIcon,
    Home as HomeIcon,
    LocationOn,
    Person,
    Phone,
    Refresh as RefreshIcon,
    ShieldOutlined,
    Share as ShareIcon,
    Store as StoreIcon,
    ThumbUp as ThumbUpIcon,
    VerifiedRounded,
    Visibility as ViewIcon,
    WhatsApp,
    ZoomIn,
    ZoomOut,
} from '@mui/icons-material';

import { initialProductValue, Posts, Review } from '../../../interfaces/Posts';
import { path } from '../../../routes/routes';
import {
    formatPrice,
    getFinalPrice,
    getValidDiscount,
} from '../../../helpers/dateAndPriceFormat';
import { useTranslation } from 'react-i18next';
import { useUser } from '../../../hooks/useUSer';
import { showError, showSuccess } from '../../../atoms/toasts/ReactToast';
import { generateSingleProductJsonLd } from '../../../../utils/structuredData';
import JsonLd from '../../../../utils/JsonLd';
import { categoryPathMap } from '../../../interfaces/postsCategoeis';
import LikeButton from '../../../atoms/like/LikeButton';
import UpdateProductModal from '../../../atoms/productsManage/addAndUpdateProduct/UpdatePostModal';
import AlertDialogs from '../../../atoms/toasts/Sweetalert';
import { formatTimeAgo, generatePath } from './helpers/helperFunctions';
import RelatedProductCard from './RelatedProductCard';
import {
    deletePost,
    getPostById,
    getRelatedPosts,
    incrementViewCount,
    submitReview,
} from '../../../services/postsServices';
import { useChatWindow } from '../../../context/ChatWindowContext';
import { UserMessage } from '../../../interfaces/chat/usersMessages';
import PostSpecifications from './PostSpecifications';
import handleRTL from '../../../locales/handleRTL';
import ReportButton from '../../reports/ReportButton';
import {
    extractPostId,
    getAbsolutePostUrl,
    getPostUrl,
} from './helpers/postUrl';
import { SITE_URL } from '../../../../utils/siteUrl';
import PriceInsightsCard from '../../market/PriceInsightsCard';
import TrustedSellerBadge from '../../market/TrustedSellerBadge';

/* ========================= BRAND ========================= */

const BRAND_GRADIENT = 'linear-gradient(135deg, #B8860B 0%, #8B4513 100%)';
const BRAND_COLOR = '#B8860B';
const BRAND_DARK = '#8B4513';

const sectionCardSx = {
    borderRadius: '28px',
    bgcolor: 'background.paper',
    border: '1px solid',
    borderColor: alpha(BRAND_COLOR, 0.18),
    boxShadow: `0 24px 60px -34px ${alpha(BRAND_DARK, 0.45)}`,
} as const;

const gradientBtnSx = {
    py: 1.4,
    minHeight: 52,
    borderRadius: '16px',
    fontWeight: 800,
    color: '#fff',
    background: BRAND_GRADIENT,
    boxShadow: `0 16px 34px -16px ${alpha(BRAND_DARK, 0.75)}`,
    transition: 'transform .2s ease, filter .2s ease, box-shadow .2s ease',
    '&:hover': {
        background: BRAND_GRADIENT,
        filter: 'brightness(1.08)',
        transform: 'translateY(-1px)',
    },
    '&:active': { transform: 'translateY(0) scale(.99)' },
    '@media (prefers-reduced-motion: reduce)': {
        transition: 'none',
        '&:hover': { transform: 'none' },
    },
} as const;

/* ========================= HELPERS ========================= */

const toWhatsAppNumber = (raw?: string) => {
    const digits = (raw ?? '').replace(/\D/g, '');
    if (!digits) return '';
    if (digits.startsWith('972')) return digits;
    if (digits.startsWith('0')) return `972${digits.slice(1)}`;
    return digits;
};

const getReviewUserId = (review: Review): string => {
    const u = review.user as { _id?: string } | string | null | undefined;
    if (!u) return '';
    return typeof u === 'string' ? u : String(u._id ?? '');
};

/* ========================= SMALL COMPONENTS ========================= */

const SectionTitle = memo(
    ({ title, subtitle }: { title: string; subtitle?: string }) => (
        <Box sx={{ mb: 2.5 }}>
            <Stack direction='row' spacing={1.25} alignItems='center'>
                <Box
                    aria-hidden
                    sx={{
                        width: 6,
                        height: 34,
                        borderRadius: 99,
                        background: BRAND_GRADIENT,
                        boxShadow: `0 8px 18px -8px ${alpha(BRAND_DARK, 0.8)}`,
                        flexShrink: 0,
                    }}
                />
                <Typography
                    variant='h6'
                    component='h2'
                    sx={{ fontWeight: 900, letterSpacing: '-0.01em' }}
                >
                    {title}
                </Typography>
            </Stack>
            {subtitle && (
                <Typography
                    variant='body2'
                    color='text.secondary'
                    sx={{ mt: 0.5, ps: 2.25 }}
                >
                    {subtitle}
                </Typography>
            )}
        </Box>
    ),
);
SectionTitle.displayName = 'SectionTitle';

const StatsBadge = memo(
    ({
        icon,
        label,
        value,
    }: {
        icon: React.ReactNode;
        label: string;
        value: string | number;
    }) => (
        <Tooltip title={label} arrow>
            <Stack
                direction='row'
                spacing={0.5}
                alignItems='center'
                sx={{
                    px: 1,
                    py: 0.35,
                    borderRadius: 99,
                    bgcolor: alpha(BRAND_COLOR, 0.08),
                    color: BRAND_DARK,
                }}
            >
                {icon}
                <Typography variant='caption' fontWeight={600}>
                    {value}
                </Typography>
            </Stack>
        </Tooltip>
    ),
);
StatsBadge.displayName = 'StatsBadge';

const RatingSummary = memo(
    ({ reviews, average }: { reviews: Review[]; average: number }) => {
        const rated = reviews.filter((r) => Number(r.rating) > 0);
        const counts = [5, 4, 3, 2, 1].map((star) => ({
            star,
            count: rated.filter((r) => Math.round(Number(r.rating)) === star)
                .length,
        }));

        return (
            <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={3}
                alignItems={{ xs: 'stretch', sm: 'center' }}
                sx={{
                    p: 2.5,
                    mb: 3,
                    borderRadius: '22px',
                    border: `1px solid ${alpha(BRAND_COLOR, 0.2)}`,
                    background: `linear-gradient(135deg, ${alpha(BRAND_COLOR, 0.12)}, ${alpha(BRAND_DARK, 0.03)})`,
                }}
            >
                <Box sx={{ textAlign: 'center', minWidth: 120 }}>
                    <Typography
                        sx={{
                            fontSize: '2.75rem',
                            fontWeight: 900,
                            lineHeight: 1,
                        }}
                    >
                        {average.toFixed(1)}
                    </Typography>
                    <Rating
                        value={average}
                        precision={0.1}
                        size='small'
                        readOnly
                        aria-label={`${average.toFixed(1)} / 5`}
                    />
                    <Typography
                        variant='caption'
                        color='text.secondary'
                        display='block'
                    >
                        {rated.length}
                    </Typography>
                </Box>

                <Stack spacing={0.5} sx={{ flex: 1 }}>
                    {counts.map(({ star, count }) => (
                        <Stack
                            key={star}
                            direction='row'
                            alignItems='center'
                            spacing={1}
                        >
                            <Typography variant='caption' sx={{ width: 12 }}>
                                {star}
                            </Typography>
                            <LinearProgress
                                variant='determinate'
                                aria-label={`${star} ★`}
                                value={
                                    rated.length
                                        ? (count / rated.length) * 100
                                        : 0
                                }
                                sx={{
                                    flex: 1,
                                    height: 8,
                                    borderRadius: 4,
                                    bgcolor: alpha(BRAND_COLOR, 0.15),
                                    '& .MuiLinearProgress-bar': {
                                        borderRadius: 4,
                                        background: BRAND_GRADIENT,
                                    },
                                }}
                            />
                            <Typography
                                variant='caption'
                                color='text.secondary'
                                sx={{ width: 24, textAlign: 'end' }}
                            >
                                {count}
                            </Typography>
                        </Stack>
                    ))}
                </Stack>
            </Stack>
        );
    },
);
RatingSummary.displayName = 'RatingSummary';

/* ========================= COMPONENT ========================= */

const PostDetails: FunctionComponent = () => {
    const { t, i18n } = useTranslation();
    const { postId, postSlug } = useParams();

    const requestedId = useMemo(
        () => extractPostId(postSlug ?? postId ?? ''),
        [postSlug, postId],
    );

    const { pathname } = useLocation();
    const navigate = useNavigate();
    const { isLoggedIn, auth } = useUser();
    const { openChat } = useChatWindow();
    const dir = handleRTL();
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('lg'));

    const [post, setPost] = useState(initialProductValue as Posts);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [relatedProducts, setRelatedProducts] = useState<Posts[]>([]);

    const [reviewRating, setReviewRating] = useState(0);
    const [comment, setComment] = useState('');
    const [isSubmittingReview, setIsSubmittingReview] = useState(false);
    const [showAllReviews, setShowAllReviews] = useState(false);

    const [showUpdateModal, setShowUpdateModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [isSharing, setIsSharing] = useState(false);
    const [imageDialogOpen, setImageDialogOpen] = useState(false);

    useEffect(() => {
        if (loading || !post._id) return;

        const requestedId = extractPostId(postSlug ?? postId ?? '');

        if (String(post._id) !== String(requestedId)) {
            return;
        }

        const safeDecode = (value: string) => {
            try {
                return decodeURIComponent(value);
            } catch {
                return value;
            }
        };

        const canonical = getPostUrl(post);

        if (safeDecode(pathname) !== safeDecode(canonical)) {
            navigate(canonical, { replace: true });
        }
    }, [loading, post, requestedId, pathname, navigate, postSlug, postId]);

    /* ---------- derived ---------- */

    const pageUrl = post?._id
        ? getAbsolutePostUrl(post)
        : `${SITE_URL}${pathname}`;

    const reviews = useMemo(() => post.reviews ?? [], [post.reviews]);

    const sellerDisplayName =
        [post.seller?.name?.first, post.seller?.name?.last]
            .filter(Boolean)
            .join(' ') || 'user';
    const categoryLabel = useMemo(() => {
        if (!post.category) return t('common.product.category') || 'التصنيف';
        return t(`categories.${post.category}.label`, {
            defaultValue: post.category,
        });
    }, [post.category, t]);

    const isOwner = Boolean(
        auth?._id && post?._id && String(auth._id) === String(post.seller?._id),
    );

    const validDiscount = getValidDiscount(
        post.price,
        post.sale,
        post.discount,
    );
    const finalPrice = useMemo(
        () => getFinalPrice(post.price, post.sale, post.discount),
        [post.sale, post.price, post.discount],
    );

    const priceFrom = Number(post.priceFrom) || 0;
    const priceTo = Number(post.priceTo) || 0;
    const hasRange = priceFrom > 0 && priceTo > 0;
    const hasPrice = finalPrice > 0;

    const priceText = useMemo(() => {
        if (hasPrice) return formatPrice(finalPrice);
        if (hasRange) {
            // "1,000 – 100,000 ₪" بدون أسهم عشان ما ينقلب الاتجاه بالـ RTL
            return priceFrom === priceTo
                ? formatPrice(priceFrom)
                : `${formatPrice(priceFrom)} – ${formatPrice(priceTo)}`;
        }
        return t('common.product.priceOnRequest', 'السعر عند الاتفاق');
    }, [hasPrice, hasRange, finalPrice, priceFrom, priceTo, t]);

    const averageRating = useMemo(() => {
        const rated = reviews.filter((r) => Number(r.rating) > 0);
        if (!rated.length) return 0;
        return (
            rated.reduce((sum, r) => sum + Number(r.rating), 0) / rated.length
        );
    }, [reviews]);

    const hasReviewed = auth?._id
        ? reviews.some((r) => getReviewUserId(r) === String(auth._id))
        : false;

    const sellerPhone = post.seller?.phone?.phone_1 ?? '';
    const sellerEmail = post.seller?.email ?? '';
    const whatsappNumber = toWhatsAppNumber(sellerPhone);

    const memberSince = useMemo(() => {
        const raw = post.seller?.registrAt || post.seller?.createdAt;
        if (!raw) return '';
        const d = new Date(raw);
        return Number.isNaN(d.getTime())
            ? ''
            : d.toLocaleDateString(i18n.language, {
                  year: 'numeric',
                  month: 'long',
              });
    }, [post.seller?.registrAt, post.seller?.createdAt, i18n.language]);

    /* ---------- data ---------- */

    const loadPost = useCallback(
        async (silent = false) => {
            const id = requestedId;

            if (!id) {
                setError(t('common.product.idMissing'));
                setLoading(false);
                return;
            }

            if (!silent) {
                setLoading(true);
                setError('');
            }

            try {
                const loadedPost = await getPostById(id);

                // getPostById returns null on 404 (e.g. deleted listing);
                // never store it, or derived reads like post.reviews crash
                // before the not-found card can render.
                if (!loadedPost?._id) {
                    if (silent) {
                        showError(t('common.product.loadError'));
                    } else {
                        setError(
                            t('common.product.notFound') ||
                                'المنتج غير موجود',
                        );
                    }
                    return;
                }

                setPost(loadedPost);
            } catch (fetchError) {
                console.error('Error fetching post:', fetchError);

                if (silent) {
                    showError(t('common.product.loadError'));
                } else {
                    setError(t('common.product.loadPostError'));
                }
            } finally {
                if (!silent) {
                    setLoading(false);
                }
            }
        },
        [requestedId, t],
    );

    useEffect(() => {
        void Promise.resolve().then(() => loadPost());
    }, [loadPost, auth?._id]);

    useEffect(() => {
        if (!post._id || !post.category) return;
        getRelatedPosts(post.category, post._id, 4)
            .then(setRelatedProducts)
            .catch((relatedError) =>
                console.error('Related products error:', relatedError),
            );
    }, [post._id, post.category]);

    const incrementedRef = useRef<string | null>(null);
    useEffect(() => {
        const id = post._id;
        if (!id || incrementedRef.current === id) return;
        incrementedRef.current = id;
        incrementViewCount(id);
    }, [post._id]);

    /* ---------- actions ---------- */

    const handleContactSeller = () => {
        const seller = post.seller;

        if (!auth?._id) {
            navigate(path.Login);
            return;
        }
        if (!seller?._id) {
            showError(t('common.product.sellerUnavailable'));
            return;
        }
        if (String(auth._id) === String(seller._id)) {
            showError(t('common.product.cannotContactSelf'));
            return;
        }

        // Compact interest message: the listing itself rides along
        // as a structured card (image/title/price/category), so the
        // text never carries a long raw product URL.
        const initialMessage =
            `${t('chat.interestedIn')} "${post.product_name}" 💬\n` +
            t('chat.isStillAvailable');

        openChat(seller as UserMessage, initialMessage, {
            postId: post._id,
            title: post.product_name,
            category: post.category,
            price: finalPrice > 0 ? finalPrice : undefined,
            priceFrom: priceFrom > 0 ? priceFrom : undefined,
            priceTo: priceTo > 0 ? priceTo : undefined,
            imageUrl: post.image?.url,
            urlPath: getPostUrl(post),
        });
    };

    const goToProfile = () => {
        if (!post.seller?.slug) return;
        navigate(
            generatePath(path.CustomerProfile, {
                slug: encodeURIComponent(post.seller.slug),
            }),
        );
    };

    const handleShare = useCallback(async () => {
        setIsSharing(true);
        try {
            const shareData = {
                title: t('common.product.shareTitle', {
                    name: post.product_name,
                }),
                text: t('common.product.shareText', {
                    name: post.product_name,
                }),
                url: pageUrl,
            };

            if (navigator.share) {
                await navigator.share(shareData);
                showSuccess(t('common.product.shareSuccess'));
                return;
            }
            await navigator.clipboard.writeText(pageUrl);
            showSuccess(t('common.product.linkCopied'));
        } catch (shareError) {
            if ((shareError as Error).name !== 'AbortError') {
                showError(t('common.product.shareError'));
            }
        } finally {
            setIsSharing(false);
        }
    }, [post.product_name, pageUrl, t]);

    const handleDeletePost = useCallback(async () => {
        const id = extractPostId(postSlug ?? postId ?? '');
        if (!id) return;

        try {
            await deletePost(id);
            showSuccess(t('common.product.deleteSuccess'));

            const categoryPath = post.category
                ? categoryPathMap[post.category]
                : undefined;

            navigate(categoryPath || path.Home, { replace: true });
        } catch (deleteError) {
            console.error('Delete post error:', deleteError);
            showError(deleteError as string);
        }
    }, [navigate, post.category, postId, postSlug, t]);

    const handleSubmitReview = async () => {
        if (!isLoggedIn) {
            navigate(path.Login);
            return;
        }
        if (!post._id || !auth?._id) {
            showError(t('review.missingData'));
            return;
        }

        setIsSubmittingReview(true);
        try {
            await submitReview(post._id, {
                userId: auth._id,
                rating: reviewRating,
                comment: comment.trim(),
            });
            setComment('');
            setReviewRating(0);
            showSuccess(t('review.submitted'));
            await loadPost(true);
        } catch (submitError) {
            console.error('Submit review error:', submitError);
            showError(t('review.submitError') || 'حدث خطأ أثناء نشر التقييم');
        } finally {
            setIsSubmittingReview(false);
        }
    };

    const scrollToReviews = () =>
        document
            .getElementById('reviews')
            ?.scrollIntoView({ behavior: 'smooth', block: 'start' });

    /* ========================= LOADING / ERROR ========================= */

    if (loading) {
        return (
            <Container maxWidth='xl' sx={{ py: 4 }}>
                <Skeleton
                    variant='rounded'
                    height={90}
                    sx={{ mb: 3, borderRadius: '28px' }}
                />
                <Skeleton variant='text' width={260} height={32} />
                <Grid container spacing={3} sx={{ mt: 1 }}>
                    <Grid size={{ xs: 12, lg: 8 }}>
                        <Skeleton
                            variant='rounded'
                            height={480}
                            sx={{ borderRadius: '32px' }}
                        />
                    </Grid>
                    <Grid size={{ xs: 12, lg: 4 }}>
                        <Stack spacing={2}>
                            <Skeleton
                                variant='rounded'
                                height={320}
                                sx={{ borderRadius: '28px' }}
                            />
                            <Skeleton
                                variant='rounded'
                                height={160}
                                sx={{ borderRadius: '28px' }}
                            />
                        </Stack>
                    </Grid>
                </Grid>
            </Container>
        );
    }

    if (error || !post?._id) {
        return (
            <Container maxWidth='md' sx={{ py: 8 }}>
                <Paper
                    elevation={0}
                    sx={{
                        ...sectionCardSx,
                        p: { xs: 4, md: 6 },
                        textAlign: 'center',
                    }}
                >
                <ErrorIcon
                    aria-hidden='true'
                    sx={{ fontSize: 64, color: 'error.main', mb: 3 }}
                />
                <Typography variant='h5' color='error' gutterBottom>
                    {error ||
                        t('common.product.notFound') ||
                        'المنتج غير موجود'}
                </Typography>
                <Stack
                    direction={{ xs: 'column', sm: 'row' }}
                    spacing={2}
                    justifyContent='center'
                    sx={{ mt: 3 }}
                >
                    <Button
                        variant='contained'
                        startIcon={<ArrowBackIcon aria-hidden='true' />}
                        onClick={() => navigate(path.Home)}
                        sx={{ background: BRAND_GRADIENT }}
                    >
                        {t('home', 'الرئيسية')}
                    </Button>
                    <Button variant='outlined' onClick={() => navigate(-1)}>
                        {t('backOneStep')}
                    </Button>
                </Stack>
                </Paper>
            </Container>
        );
    }

    const productJsonLd = generateSingleProductJsonLd(post, pageUrl);
    const visibleReviews = showAllReviews ? reviews : reviews.slice(0, 3);
    const isSold = post.status === 'sold';

    /* ========================= RENDER ========================= */

    return (
        <>
            {productJsonLd && <JsonLd data={productJsonLd} />}
            <title>{`${post.product_name} | صفقة`}</title>

            <meta property='og:url' content={pageUrl} />
            <meta
                property='og:image'
                content={
                    post.image?.url ? post.image.url : `${SITE_URL}/d3.png`
                }
            />
            <link rel='canonical' href={pageUrl} />
            <meta
                name='description'
                content={
                    post.description?.trim().slice(0, 160) ||
                    `${post.product_name} - صفقة`
                }
            />
            <meta property='og:title' content={post.product_name} />
            <meta
                property='og:description'
                content={
                    post.description?.trim().slice(0, 160) ||
                    `${post.product_name} - صفقة`
                }
            />
            <meta property='og:type' content='product' />
            <meta name='twitter:card' content='summary_large_image' />
            <meta name='twitter:title' content={post.product_name} />
            <meta
                name='twitter:description'
                content={
                    post.description?.trim().slice(0, 160) ||
                    `${post.product_name} - صفقة`
                }
            />
            <meta
                name='twitter:image'
                content={post.image?.url ? post.image.url : `${SITE_URL}/d3.png`}
            />
            <meta
                property='product:price:amount'
                content={String(finalPrice || 0)}
            />
            <meta property='product:price:currency' content='ILS' />

            <Box
                component='div'
                className='page-main'
                dir={dir}
                sx={{
                    bgcolor: 'background.default',
                    backgroundImage: (theme) =>
                        theme.palette.mode === 'dark'
                            ? `radial-gradient(720px 420px at 88% -80px, ${alpha(BRAND_COLOR, 0.2)}, transparent 62%), radial-gradient(560px 380px at 0% 22%, ${alpha(BRAND_DARK, 0.22)}, transparent 60%)`
                            : `radial-gradient(720px 420px at 88% -80px, ${alpha(BRAND_COLOR, 0.18)}, transparent 62%), radial-gradient(560px 380px at 0% 22%, ${alpha('#F5D48A', 0.35)}, transparent 60%)`,
                    pb: { xs: 16, lg: 8 },
                    width: '100%',
                    maxWidth: '100%',
                    minWidth: 0,
                    overflowX: 'clip',
                }}
            >
                <Container
                    maxWidth='xl'
                    sx={{
                        pt: { xs: 2, md: 3 },
                        px: { xs: 1.5, sm: 3 },
                        width: '100%',
                        minWidth: 0,
                        boxSizing: 'border-box',
                    }}
                >
                    {/* ───────── HEADER (SELLER TOP BAR) ───────── */}
                    <Paper
                        elevation={0}
                        sx={{
                            ...sectionCardSx,
                            position: 'relative',
                            overflow: 'hidden',
                            p: { xs: 2, md: 2.5 },
                            mb: 2.5,
                            '&::before': {
                                content: '""',
                                position: 'absolute',
                                insetInlineStart: 0,
                                top: 0,
                                bottom: 0,
                                width: 6,
                                background: BRAND_GRADIENT,
                            },
                        }}
                    >
                        <Stack
                            direction={{ xs: 'column', md: 'row' }}
                            spacing={{ xs: 2, md: 2 }}
                            alignItems={{ xs: 'stretch', md: 'center' }}
                            justifyContent='space-between'
                        >
                            {/* Seller info */}
                            <Stack
                                direction='row'
                                spacing={2}
                                alignItems='center'
                                sx={{ flex: 1, minWidth: 0 }}
                            >
                                <ButtonBase
                                    onClick={goToProfile}
                                    aria-label={sellerDisplayName}
                                    sx={{ borderRadius: '50%' }}
                                >
                                    <Avatar
                                        src={
                                            post.seller?.image?.url ||
                                            '/user.png'
                                        }
                                        alt={sellerDisplayName}
                                        sx={{
                                            width: 60,
                                            height: 60,
                                            border: '3px solid',
                                            borderColor: BRAND_COLOR,
                                            outline: `3px solid ${alpha(BRAND_COLOR, 0.22)}`,
                                            outlineOffset: 2,
                                            boxShadow: `0 14px 28px -16px ${alpha(BRAND_DARK, 0.8)}`,
                                            transition: 'transform 0.2s',
                                            '&:hover': {
                                                transform: 'scale(1.05)',
                                            },
                                        }}
                                    />
                                </ButtonBase>

                                <Box sx={{ minWidth: 0, flex: 1 }}>
                                    <Stack
                                        direction='row'
                                        spacing={1}
                                        alignItems='center'
                                        flexWrap='wrap'
                                    >
                                        <Typography
                                            variant='h6'
                                            component='p'
                                            sx={{
                                                fontWeight: 700,
                                                fontSize: {
                                                    xs: '1rem',
                                                    md: '1.1rem',
                                                },
                                            }}
                                        >
                                            {sellerDisplayName}
                                        </Typography>

                                        {isOwner && (
                                            <Chip
                                                label={t(
                                                    'common.product.postOwner',
                                                )}
                                                size='small'
                                                sx={{
                                                    fontWeight: 700,
                                                    height: 24,
                                                    '& .MuiChip-label': {
                                                        px: 1.5,
                                                        fontSize: '0.7rem',
                                                    },
                                                }}
                                            />
                                        )}

                                        {post.seller?.slug && (
                                            <Tooltip
                                                title={t('verifiedSeller')}
                                            >
                                                <VerifiedRounded
                                                    aria-label={t(
                                                        'verifiedSeller',
                                                    )}
                                                    sx={{
                                                        color: BRAND_COLOR,
                                                        fontSize: 20,
                                                    }}
                                                />
                                            </Tooltip>
                                        )}
                                    </Stack>

                                    <Stack
                                        direction={{ xs: 'column', sm: 'row' }}
                                        spacing={{ xs: 0.5, sm: 1.5 }}
                                        divider={
                                            <Divider
                                                orientation='vertical'
                                                flexItem
                                                sx={{
                                                    display: {
                                                        xs: 'none',
                                                        sm: 'block',
                                                    },
                                                }}
                                            />
                                        }
                                        sx={{ mt: 0.5 }}
                                    >
                                        <Typography
                                            variant='body2'
                                            color='text.secondary'
                                            sx={{ fontSize: '0.8125rem' }}
                                        >
                                            @{post.seller?.slug || 'seller'}
                                        </Typography>

                                        <Typography
                                            variant='body2'
                                            color='text.secondary'
                                            sx={{ fontSize: '0.8125rem' }}
                                        >
                                            {t('common.product.postedSince')}{' '}
                                            {formatTimeAgo(
                                                String(post.createdAt || ''),
                                                t,
                                            )}
                                        </Typography>

                                        <StatsBadge
                                            icon={
                                                <ViewIcon
                                                    aria-hidden='true'
                                                    sx={{ fontSize: 14 }}
                                                />
                                            }
                                            label={t('common.product.views')}
                                            value={post.views ?? 0}
                                        />
                                        <StatsBadge
                                            icon={
                                                <ThumbUpIcon
                                                    aria-hidden='true'
                                                    sx={{ fontSize: 14 }}
                                                />
                                            }
                                            label={t('common.product.likes')}
                                            value={post.likes?.length || 0}
                                        />
                                    </Stack>

                                    {(post.seller?.slug || post.seller?._id) && (
                                        <Box sx={{ mt: 1.25, maxWidth: 460 }}>
                                            <TrustedSellerBadge
                                                identifier={
                                                    post.seller?.slug ||
                                                    post.seller?._id
                                                }
                                            />
                                        </Box>
                                    )}
                                </Box>
                            </Stack>

                            {/* Header actions */}
                            <Stack
                                direction='row'
                                spacing={1}
                                flexWrap='wrap'
                                sx={{
                                    flexShrink: 1,
                                    minWidth: 0,
                                    width: { xs: '100%', md: 'auto' },
                                    '& .MuiButton-root': {
                                        flex: { xs: '1 1 0', md: '0 1 auto' },
                                        minWidth: 0,
                                        minHeight: 44,
                                        borderRadius: '14px',
                                        py: 1,
                                        px: { xs: 1.5, sm: 2 },
                                        fontSize: '0.8125rem',
                                        fontWeight: 600,
                                        whiteSpace: 'nowrap',
                                    },
                                }}
                            >
                                <Tooltip
                                    title={t('common.product.refreshData')}
                                >
                                    <IconButton
                                        onClick={() => void loadPost(true)}
                                        size='small'
                                        aria-label={t(
                                            'common.product.refreshData',
                                        )}
                                        sx={{
                                            border: '1px solid',
                                            borderColor: 'divider',
                                            color: 'text.secondary',
                                            '&:hover': {
                                                borderColor: BRAND_COLOR,
                                                color: BRAND_COLOR,
                                                bgcolor: alpha(
                                                    BRAND_COLOR,
                                                    0.04,
                                                ),
                                            },
                                        }}
                                    >
                                        <RefreshIcon
                                            fontSize='small'
                                            aria-hidden='true'
                                        />
                                    </IconButton>
                                </Tooltip>

                                <Button
                                    variant='outlined'
                                    startIcon={
                                        <Person
                                            aria-hidden='true'
                                            sx={{ fontSize: 18 }}
                                        />
                                    }
                                    onClick={goToProfile}
                                    sx={{
                                        gap: 0.5,
                                        borderColor: 'divider',
                                        color: 'text.secondary',
                                        '&:hover': {
                                            borderColor: BRAND_COLOR,
                                            color: BRAND_COLOR,
                                            bgcolor: alpha(BRAND_COLOR, 0.04),
                                        },
                                    }}
                                >
                                    {t('profile.customer')}
                                </Button>

                                {isOwner ? (
                                    <>
                                        <Button
                                            variant='outlined'
                                            startIcon={
                                                <EditIcon
                                                    aria-hidden='true'
                                                    sx={{ fontSize: 18 }}
                                                />
                                            }
                                            onClick={() =>
                                                setShowUpdateModal(true)
                                            }
                                            sx={{
                                                gap: 0.5,
                                                borderColor: 'warning.main',
                                                color: 'warning.main',
                                                '&:hover': {
                                                    bgcolor: alpha(
                                                        '#ED6C02',
                                                        0.04,
                                                    ),
                                                },
                                            }}
                                        >
                                            {t('postCard.edit')}
                                        </Button>

                                        <Button
                                            variant='outlined'
                                            startIcon={
                                                <DeleteIcon
                                                    aria-hidden='true'
                                                    sx={{ fontSize: 18 }}
                                                />
                                            }
                                            onClick={() =>
                                                setShowDeleteModal(true)
                                            }
                                            sx={{
                                                gap: 0.5,
                                                borderColor: 'error.main',
                                                color: 'error.main',
                                                '&:hover': {
                                                    bgcolor: alpha(
                                                        '#D32F2F',
                                                        0.04,
                                                    ),
                                                },
                                            }}
                                        >
                                            {t('postCard.delete')}
                                        </Button>
                                    </>
                                ) : (
                                    <Button
                                        variant='outlined'
                                        startIcon={
                                            <Comment
                                                aria-hidden='true'
                                                sx={{ fontSize: 18 }}
                                            />
                                        }
                                        onClick={handleContactSeller}
                                        sx={{
                                            gap: 0.5,
                                            borderColor: 'divider',
                                            color: 'text.secondary',
                                            '&:hover': {
                                                borderColor: BRAND_COLOR,
                                                color: BRAND_COLOR,
                                                bgcolor: alpha(
                                                    BRAND_COLOR,
                                                    0.04,
                                                ),
                                            },
                                        }}
                                    >
                                        {t('common.product.contactSeller')}
                                    </Button>
                                )}
                            </Stack>
                        </Stack>
                    </Paper>

                    {/* ───────── BREADCRUMBS ───────── */}
                    <Breadcrumbs
                        separator='›'
                        aria-label={
                            t('common.product.breadcrumbNavigation') ||
                            'مسار التنقل'
                        }
                        sx={{
                            mb: 2.5,
                            width: { xs: '100%', sm: 'fit-content' },
                            maxWidth: '100%',
                            minWidth: 0,
                            boxSizing: 'border-box',
                            px: 1,
                            py: 0.5,
                            borderRadius: 99,
                            border: `1px solid ${alpha(BRAND_COLOR, 0.16)}`,
                            bgcolor: alpha(BRAND_COLOR, 0.05),
                            '& .MuiBreadcrumbs-ol': {
                                flexWrap: 'wrap',
                                minWidth: 0,
                            },
                            '& .MuiBreadcrumbs-li': {
                                minWidth: 0,
                                maxWidth: '100%',
                            },
                            '& .MuiButton-root': {
                                minWidth: 0,
                                maxWidth: '100%',
                            },
                        }}
                    >
                        <Button
                            component={Link}
                            to={path.Home}
                            size='small'
                            startIcon={
                                <HomeIcon
                                    aria-hidden='true'
                                    sx={{ fontSize: 18 }}
                                />
                            }
                            sx={{ textTransform: 'none', gap: 0.5 }}
                        >
                            {t('home')}
                        </Button>

                        {post.category && (
                            <Button
                                size='small'
                                startIcon={
                                    <StoreIcon
                                        aria-hidden='true'
                                        sx={{ fontSize: 18 }}
                                    />
                                }
                                disabled={!categoryPathMap[post.category]}
                                onClick={() =>
                                    navigate(categoryPathMap[post.category])
                                }
                                sx={{ textTransform: 'none', gap: 0.5 }}
                            >
                                {categoryLabel}
                            </Button>
                        )}

                        <Typography
                            variant='body2'
                            noWrap
                            sx={{
                                fontWeight: 700,
                                maxWidth: { xs: 110, sm: 200 },
                                minWidth: 0,
                            }}
                        >
                            {post.product_name}
                        </Typography>
                    </Breadcrumbs>

                    {/* ───────── MAIN LAYOUT ───────── */}
                    <Box
                        sx={{
                            display: 'grid',
                            gap: 3,
                            alignItems: 'start',
                            gridTemplateColumns: {
                                xs: 'minmax(0, 1fr)',
                                lg: 'minmax(0, 1fr) 400px',
                            },
                            gridTemplateAreas: {
                                xs: '"gallery" "buy" "details"',
                                lg: '"gallery buy" "details buy"',
                            },
                        }}
                    >
                        {/* ───────── GALLERY ───────── */}
                        <Box sx={{ gridArea: 'gallery', minWidth: 0, maxWidth: '100%' }}>
                            <Paper
                                elevation={0}
                                sx={{
                                    ...sectionCardSx,
                                    borderRadius: '32px',
                                    overflow: 'hidden',
                                    boxShadow: `0 34px 80px -42px ${alpha(BRAND_DARK, 0.65)}`,
                                }}
                            >
                                <Box
                                    role='button'
                                    tabIndex={0}
                                    aria-label={t(
                                        'common.product.zoomIn',
                                        'تكبير الصورة',
                                    )}
                                    onClick={() =>
                                        post.image?.url &&
                                        setImageDialogOpen(true)
                                    }
                                    onKeyDown={(e) => {
                                        if (
                                            (e.key === 'Enter' ||
                                                e.key === ' ') &&
                                            post.image?.url
                                        ) {
                                            e.preventDefault();
                                            setImageDialogOpen(true);
                                        }
                                    }}
                                    sx={{
                                        position: 'relative',
                                        height: { xs: 340, sm: 460, md: 560 },
                                        overflow: 'hidden',
                                        bgcolor: 'action.hover',
                                        cursor: post.image?.url
                                            ? 'zoom-in'
                                            : 'default',
                                    }}
                                >
                                    {post.image?.url ? (
                                        <>
                                            <Box
                                                aria-hidden
                                                sx={{
                                                    position: 'absolute',
                                                    inset: 0,
                                                    backgroundImage: `url(${post.image.url})`,
                                                    backgroundSize: 'cover',
                                                    backgroundPosition:
                                                        'center',
                                                    filter: 'blur(28px) brightness(0.9)',
                                                    transform: 'scale(1.15)',
                                                }}
                                            />
                                            <Box
                                                component='img'
                                                src={post.image.url}
                                                alt={post.product_name}
                                                sx={{
                                                    position: 'relative',
                                                    width: '100%',
                                                    height: '100%',
                                                    objectFit: 'contain',
                                                    display: 'block',
                                                    transition:
                                                        'transform .5s ease',
                                                    '&:hover': {
                                                        transform: 'scale(1.015)',
                                                    },
                                                    '@media (prefers-reduced-motion: reduce)':
                                                        {
                                                            transition: 'none',
                                                            '&:hover': {
                                                                transform:
                                                                    'none',
                                                            },
                                                        },
                                                }}
                                            />
                                        </>
                                    ) : (
                                        <Stack
                                            alignItems='center'
                                            justifyContent='center'
                                            sx={{ height: '100%' }}
                                        >
                                            <Typography color='text.secondary'>
                                                {t('common.product.noImage')}
                                            </Typography>
                                        </Stack>
                                    )}

                                    <Stack
                                        direction='row'
                                        spacing={1}
                                        sx={{
                                            position: 'absolute',
                                            top: 14,
                                            insetInlineStart: 14,
                                            zIndex: 2,
                                        }}
                                    >
                                        {validDiscount > 0 && (
                                            <Chip
                                                label={`-${validDiscount}%`}
                                                size='small'
                                                sx={{
                                                    fontWeight: 900,
                                                    color: '#fff',
                                                    background:
                                                        'linear-gradient(135deg,#D32F2F,#8B1E1E)',
                                                    boxShadow:
                                                        '0 12px 24px -12px rgba(139,30,30,.8)',
                                                }}
                                            />
                                        )}
                                        {isSold && (
                                            <Chip
                                                label={t(
                                                    'common.product.sold',
                                                    'تم البيع',
                                                )}
                                                size='small'
                                                sx={{
                                                    fontWeight: 900,
                                                    color: '#fff',
                                                    bgcolor:
                                                        'rgba(60,58,56,.88)',
                                                    backdropFilter: 'blur(8px)',
                                                }}
                                            />
                                        )}
                                        {post.isNew !== undefined && (
                                            <Chip
                                                size='small'
                                                label={
                                                    post.isNew
                                                        ? t('postCard.new')
                                                        : t('postCard.used')
                                                }
                                                sx={{
                                                    fontWeight: 800,
                                                    color: '#3C3A38',
                                                    bgcolor:
                                                        'rgba(255,248,225,.92)',
                                                    backdropFilter: 'blur(8px)',
                                                }}
                                            />
                                        )}
                                    </Stack>

                                    {post.image?.url && (
                                        <Box
                                            aria-hidden='true'
                                            sx={{
                                                position: 'absolute',
                                                bottom: 12,
                                                insetInlineEnd: 12,
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: 0.5,
                                                px: 1.25,
                                                py: 0.5,
                                                borderRadius: 99,
                                                color: '#fff',
                                                bgcolor: 'rgba(18,22,28,0.6)',
                                                backdropFilter: 'blur(6px)',
                                            }}
                                        >
                                            <ZoomIn sx={{ fontSize: 16 }} />
                                            <Typography
                                                variant='caption'
                                                fontWeight={600}
                                            >
                                                {t(
                                                    'common.product.zoomIn',
                                                    'تكبير',
                                                )}
                                            </Typography>
                                        </Box>
                                    )}
                                </Box>
                            </Paper>
                        </Box>

                        {/* ───────── BUY BOX (sticky) ───────── */}
                        <Box
                            sx={{
                                gridArea: 'buy',
                                alignSelf: 'stretch',
                                minWidth: 0,
                                maxWidth: '100%',
                            }}
                        >
                            <Stack
                                spacing={2.5}
                                sx={{
                                    position: { lg: 'sticky' },
                                    top: { lg: 80 },
                                }}
                            >
                                <Paper
                                    elevation={0}
                                    sx={{
                                        ...sectionCardSx,
                                        position: 'relative',
                                        overflow: 'hidden',
                                        p: { xs: 2.25, md: 3 },
                                        '&::before': {
                                            content: '""',
                                            position: 'absolute',
                                            top: 0,
                                            insetInlineStart: 0,
                                            insetInlineEnd: 0,
                                            height: 6,
                                            background: BRAND_GRADIENT,
                                        },
                                    }}
                                >
                                    <Stack spacing={2}>
                                        <Stack
                                            direction='row'
                                            flexWrap='wrap'
                                            gap={0.75}
                                        >
                                            <Chip
                                                label={categoryLabel}
                                                size='small'
                                                onClick={() => {
                                                    const p =
                                                        categoryPathMap[
                                                            post.category
                                                        ];
                                                    if (p) navigate(p);
                                                }}
                                                sx={{
                                                    fontWeight: 600,
                                                    bgcolor: alpha(
                                                        BRAND_COLOR,
                                                        0.1,
                                                    ),
                                                    color: BRAND_DARK,
                                                }}
                                            />
                                            {post.isNew !== undefined && (
                                                <Chip
                                                    size='small'
                                                    label={
                                                        post.isNew
                                                            ? t('postCard.new')
                                                            : t('postCard.used')
                                                    }
                                                    variant='outlined'
                                                />
                                            )}
                                            <Chip
                                                size='small'
                                                label={
                                                    isSold
                                                        ? t(
                                                              'common.product.sold',
                                                              'تم البيع',
                                                          )
                                                        : post.in_stock
                                                          ? t(
                                                                'common.product.available',
                                                            )
                                                          : t(
                                                                'common.product.notAvailable',
                                                            )
                                                }
                                                color={
                                                    isSold || !post.in_stock
                                                        ? 'default'
                                                        : 'success'
                                                }
                                                sx={{ fontWeight: 600 }}
                                            />
                                        </Stack>

                                        <Typography
                                            variant='h4'
                                            component='h1'
                                            sx={{
                                                fontWeight: 900,
                                                lineHeight: 1.25,
                                                letterSpacing: '-0.02em',
                                                fontSize: {
                                                    xs: '1.55rem',
                                                    md: '1.85rem',
                                                },
                                            }}
                                        >
                                            {post.product_name}
                                        </Typography>

                                        <Stack
                                            direction='row'
                                            alignItems='center'
                                            spacing={1}
                                            role='button'
                                            tabIndex={0}
                                            onClick={scrollToReviews}
                                            onKeyDown={(e) => {
                                                if (
                                                    e.key === 'Enter' ||
                                                    e.key === ' '
                                                ) {
                                                    e.preventDefault();
                                                    scrollToReviews();
                                                }
                                            }}
                                            sx={{
                                                cursor: 'pointer',
                                                width: 'fit-content',
                                            }}
                                        >
                                            <Rating
                                                value={averageRating}
                                                precision={0.1}
                                                size='small'
                                                readOnly
                                                aria-label={`${averageRating.toFixed(1)} / 5`}
                                            />
                                            <Typography
                                                variant='body2'
                                                color='text.secondary'
                                                sx={{
                                                    '&:hover': {
                                                        textDecoration:
                                                            'underline',
                                                    },
                                                }}
                                            >
                                                {reviews.length > 0
                                                    ? `${averageRating.toFixed(1)} · ${reviews.length} ${t('reviews') || 'تقييم'}`
                                                    : t('review.noReviewsYet')}
                                            </Typography>
                                        </Stack>
                                        <Box
                                            sx={{
                                                position: 'relative',
                                                overflow: 'hidden',
                                                p: 2.25,
                                                borderRadius: '22px',
                                                color: '#FFF8E1',
                                                background:
                                                    'linear-gradient(135deg,#3C3A38 0%,#5A3A17 58%,#8B4513 100%)',
                                                border: `1px solid ${alpha(BRAND_COLOR, 0.45)}`,
                                                boxShadow: `0 24px 44px -26px ${alpha(BRAND_DARK, 0.9)}`,
                                                '&::after': {
                                                    content: '""',
                                                    position: 'absolute',
                                                    width: 150,
                                                    height: 150,
                                                    borderRadius: '50%',
                                                    insetInlineEnd: -55,
                                                    top: -75,
                                                    background: alpha(
                                                        '#F5D48A',
                                                        0.22,
                                                    ),
                                                },
                                            }}
                                        >
                                            <Stack
                                                direction='row'
                                                alignItems='baseline'
                                                flexWrap='wrap'
                                                columnGap={1.5}
                                            >
                                                <Typography
                                                    sx={{
                                                        fontSize: hasPrice
                                                            ? {
                                                                  xs: '1.9rem',
                                                                  md: '2.2rem',
                                                              }
                                                            : hasRange
                                                              ? {
                                                                    xs: '1.4rem',
                                                                    md: '1.6rem',
                                                                }
                                                              : {
                                                                    xs: '1.3rem',
                                                                    md: '1.5rem',
                                                                },
                                                        fontWeight: 900,
                                                        lineHeight: 1.1,
                                                    }}
                                                >
                                                    {priceText}
                                                </Typography>

                                                {validDiscount > 0 && (
                                                    <>
                                                        <Typography
                                                            sx={{
                                                                color: 'rgba(255,248,225,.72)',
                                                                textDecoration:
                                                                    'line-through',
                                                            }}
                                                        >
                                                            {formatPrice(
                                                                post.price,
                                                            )}
                                                        </Typography>
                                                        <Chip
                                                            label={`-${validDiscount}%`}
                                                            color='error'
                                                            size='small'
                                                            sx={{
                                                                fontWeight: 700,
                                                            }}
                                                        />
                                                    </>
                                                )}
                                            </Stack>
                                        </Box>

                                        {post._id &&
                                            post.category &&
                                            post.subcategory && (
                                                <PriceInsightsCard
                                                    key={`${post._id}-${post.category}-${post.subcategory}`}
                                                    category={post.category}
                                                    subcategory={
                                                        post.subcategory
                                                    }
                                                    location={
                                                        post.location ||
                                                        undefined
                                                    }
                                                    currentPrice={
                                                        finalPrice > 0
                                                            ? finalPrice
                                                            : undefined
                                                    }
                                                    excludePostId={post._id}
                                                />
                                            )}

                                        <Box
                                            sx={{
                                                display: 'grid',
                                                gridTemplateColumns:
                                                    'repeat(3,minmax(0,1fr))',
                                                gap: 1,
                                                color: 'text.secondary',
                                            }}
                                        >
                                            <Stack
                                                direction='column'
                                                alignItems='flex-start'
                                                spacing={0.5}
                                                sx={{
                                                    minWidth: 0,
                                                    p: 1.25,
                                                    borderRadius: '16px',
                                                    border: `1px solid ${alpha(BRAND_COLOR, 0.16)}`,
                                                    bgcolor: alpha(
                                                        BRAND_COLOR,
                                                        0.05,
                                                    ),
                                                    '& .MuiTypography-root': {
                                                        overflowWrap:
                                                            'anywhere',
                                                    },
                                                }}
                                            >
                                                <LocationOn
                                                    aria-hidden='true'
                                                    sx={{ fontSize: 18 }}
                                                />
                                                {post.location ? (
                                                    <Typography
                                                        variant='body2'
                                                        component='a'
                                                        href={`https://waze.com/ul?q=${encodeURIComponent(post.location)}&navigate=yes`}
                                                        target='_blank'
                                                        rel='noopener noreferrer'
                                                        sx={{
                                                            color: 'inherit',
                                                            textDecoration:
                                                                'none',
                                                            '&:hover': {
                                                                textDecoration:
                                                                    'underline',
                                                            },
                                                        }}
                                                    >
                                                        {post.location}
                                                    </Typography>
                                                ) : (
                                                    <Typography variant='body2'>
                                                        {t(
                                                            'common.product.locationNotSpecified',
                                                        )}
                                                    </Typography>
                                                )}
                                            </Stack>
                                            <Stack
                                                direction='column'
                                                alignItems='flex-start'
                                                spacing={0.5}
                                                sx={{
                                                    minWidth: 0,
                                                    p: 1.25,
                                                    borderRadius: '16px',
                                                    border: `1px solid ${alpha(BRAND_COLOR, 0.16)}`,
                                                    bgcolor: alpha(
                                                        BRAND_COLOR,
                                                        0.05,
                                                    ),
                                                    '& .MuiTypography-root': {
                                                        overflowWrap:
                                                            'anywhere',
                                                    },
                                                }}
                                            >
                                                <AccessTimeRounded
                                                    aria-hidden='true'
                                                    sx={{ fontSize: 18 }}
                                                />
                                                <Typography variant='body2'>
                                                    {formatTimeAgo(
                                                        post.createdAt as string,
                                                        t,
                                                    )}
                                                </Typography>
                                            </Stack>
                                            <Stack
                                                direction='column'
                                                alignItems='flex-start'
                                                spacing={0.5}
                                                sx={{
                                                    minWidth: 0,
                                                    p: 1.25,
                                                    borderRadius: '16px',
                                                    border: `1px solid ${alpha(BRAND_COLOR, 0.16)}`,
                                                    bgcolor: alpha(
                                                        BRAND_COLOR,
                                                        0.05,
                                                    ),
                                                    '& .MuiTypography-root': {
                                                        overflowWrap:
                                                            'anywhere',
                                                    },
                                                }}
                                            >
                                                <ViewIcon
                                                    aria-hidden='true'
                                                    sx={{ fontSize: 18 }}
                                                />
                                                <Typography variant='body2'>
                                                    {post.views ?? 0}{' '}
                                                    {t(
                                                        'common.product.viewsCount',
                                                    )}
                                                </Typography>
                                            </Stack>
                                        </Box>

                                        <Divider />

                                        {/* CTA — always show contact buttons for non-owner,
                                            even though header has them, because buy box
                                            is where users expect to convert. */}
                                        {isOwner ? (
                                            <Stack direction='row' spacing={1}>
                                                <Button
                                                    fullWidth
                                                    variant='outlined'
                                                    startIcon={
                                                        <EditIcon aria-hidden='true' />
                                                    }
                                                    onClick={() =>
                                                        setShowUpdateModal(true)
                                                    }
                                                    sx={{ gap: 0.5 }}
                                                >
                                                    {t('postCard.edit')}
                                                </Button>
                                                <Button
                                                    fullWidth
                                                    variant='outlined'
                                                    color='error'
                                                    startIcon={
                                                        <DeleteIcon aria-hidden='true' />
                                                    }
                                                    onClick={() =>
                                                        setShowDeleteModal(true)
                                                    }
                                                    sx={{ gap: 0.5 }}
                                                >
                                                    {t('postCard.delete')}
                                                </Button>
                                            </Stack>
                                        ) : (
                                            <Stack spacing={1}>
                                                <Button
                                                    fullWidth
                                                    variant='contained'
                                                    size='large'
                                                    startIcon={
                                                        <Comment aria-hidden='true' />
                                                    }
                                                    onClick={
                                                        handleContactSeller
                                                    }
                                                    sx={{
                                                        ...gradientBtnSx,
                                                        gap: 1,
                                                    }}
                                                >
                                                    {t(
                                                        'common.product.contactSeller',
                                                    )}
                                                </Button>

                                                {(sellerPhone ||
                                                    whatsappNumber) && (
                                                    <Stack
                                                        direction='row'
                                                        spacing={1}
                                                    >
                                                        {sellerPhone && (
                                                            <Button
                                                                fullWidth
                                                                variant='outlined'
                                                                startIcon={
                                                                    <Phone aria-hidden='true' />
                                                                }
                                                                href={`tel:${sellerPhone}`}
                                                                sx={{
                                                                    gap: 0.5,
                                                                    minHeight: 48,
                                                                    borderRadius:
                                                                        '14px',
                                                                    fontWeight: 800,
                                                                    borderColor:
                                                                        BRAND_COLOR,
                                                                    color: BRAND_DARK,
                                                                }}
                                                            >
                                                                {t(
                                                                    'common.product.callNow',
                                                                )}
                                                            </Button>
                                                        )}
                                                        {whatsappNumber && (
                                                            <Button
                                                                fullWidth
                                                                variant='outlined'
                                                                startIcon={
                                                                    <WhatsApp aria-hidden='true' />
                                                                }
                                                                href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(`${t('chat.interestedIn')} "${post.product_name}"\n${pageUrl}`)}`}
                                                                target='_blank'
                                                                rel='noopener noreferrer'
                                                                sx={{
                                                                    gap: 0.5,
                                                                    minHeight: 48,
                                                                    borderRadius:
                                                                        '14px',
                                                                    fontWeight: 800,
                                                                    borderColor:
                                                                        '#25D366',
                                                                    color: '#128C7E',
                                                                }}
                                                            >
                                                                {t('common.whatsapp')}
                                                            </Button>
                                                        )}
                                                    </Stack>
                                                )}
                                            </Stack>
                                        )}

                                        <Stack
                                            direction='row'
                                            alignItems='center'
                                            justifyContent='space-around'
                                            sx={{
                                                py: 0.75,
                                                borderRadius: 99,
                                                border: `1px solid ${alpha(BRAND_COLOR, 0.16)}`,
                                                bgcolor: alpha(
                                                    BRAND_COLOR,
                                                    0.05,
                                                ),
                                                '& .MuiIconButton-root': {
                                                    width: 44,
                                                    height: 44,
                                                },
                                            }}
                                        >
                                            <LikeButton
                                                product={post}
                                                setProduct={setPost}
                                            />
                                            <Tooltip
                                                title={t(
                                                    'common.product.shareProduct',
                                                )}
                                            >
                                                <span>
                                                    <IconButton
                                                        onClick={handleShare}
                                                        disabled={isSharing}
                                                        aria-label={t(
                                                            'common.product.shareProduct',
                                                        )}
                                                    >
                                                        <ShareIcon aria-hidden='true' />
                                                    </IconButton>
                                                </span>
                                            </Tooltip>
                                            <Tooltip title='واتساب'>
                                                <IconButton
                                                    component='a'
                                                    href={`https://wa.me/?text=${encodeURIComponent(`${post.product_name} - ${finalPrice ? `₪${finalPrice}` : ''}\n${pageUrl}`)}`}
                                                    target='_blank'
                                                    rel='noopener noreferrer'
                                                    aria-label='مشاركة واتساب'
                                                >
                                                    <WhatsApp aria-hidden='true' />
                                                </IconButton>
                                            </Tooltip>
                                            <Tooltip title='فيسبوك'>
                                                <IconButton
                                                    component='a'
                                                    href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(pageUrl)}`}
                                                    target='_blank'
                                                    rel='noopener noreferrer'
                                                    aria-label='مشاركة فيسبوك'
                                                >
                                                    <FacebookIcon aria-hidden='true' />
                                                </IconButton>
                                            </Tooltip>
                                            <Tooltip title='نسخ الرابط'>
                                                <IconButton
                                                    onClick={async () => {
                                                        await navigator.clipboard.writeText(pageUrl);
                                                        showSuccess(t('common.product.linkCopied'));
                                                    }}
                                                    aria-label='نسخ رابط الإعلان'
                                                >
                                                    <ContentCopyIcon aria-hidden='true' />
                                                </IconButton>
                                            </Tooltip>
                                            {!isOwner && post._id && (
                                                <ReportButton
                                                    targetId={post._id}
                                                    type='post'
                                                />
                                            )}
                                        </Stack>
                                    </Stack>
                                </Paper>

                                {/* ───────── SELLER CARD (with full contact info) ───────── */}
                                <Paper
                                    elevation={0}
                                    sx={{
                                        ...sectionCardSx,
                                        position: 'relative',
                                        overflow: 'hidden',
                                        p: { xs: 2, md: 2.5 },
                                        '&::before': {
                                            content: '""',
                                            position: 'absolute',
                                            top: 0,
                                            insetInlineStart: 0,
                                            insetInlineEnd: 0,
                                            height: 5,
                                            background: BRAND_GRADIENT,
                                        },
                                    }}
                                >
                                    <Stack spacing={2}>
                                        <Stack
                                            direction='row'
                                            spacing={1.5}
                                            alignItems='center'
                                        >
                                            <ButtonBase
                                                onClick={goToProfile}
                                                aria-label={sellerDisplayName}
                                                sx={{ borderRadius: '50%' }}
                                            >
                                                <Avatar
                                                    src={
                                                        post.seller?.image
                                                            ?.url || '/user.png'
                                                    }
                                                    alt={sellerDisplayName}
                                                    sx={{
                                                        width: 56,
                                                        height: 56,
                                                        border: '2px solid',
                                                        borderColor:
                                                            BRAND_COLOR,
                                                    }}
                                                />
                                            </ButtonBase>
                                            <Box sx={{ minWidth: 0, flex: 1 }}>
                                                <Typography
                                                    fontWeight={800}
                                                    noWrap
                                                >
                                                    {sellerDisplayName}
                                                </Typography>
                                                {post.seller?.slug && (
                                                    <Typography
                                                        variant='body2'
                                                        color='text.secondary'
                                                        noWrap
                                                    >
                                                        @{post.seller.slug}
                                                    </Typography>
                                                )}
                                                {memberSince && (
                                                    <Typography
                                                        variant='caption'
                                                        color='text.secondary'
                                                    >
                                                        {t(
                                                            'common.product.memberSince',
                                                            'عضو منذ',
                                                        )}{' '}
                                                        {memberSince}
                                                    </Typography>
                                                )}
                                            </Box>
                                            {isOwner && (
                                                <Chip
                                                    size='small'
                                                    label={t(
                                                        'common.product.yourListing',
                                                    )}
                                                    sx={{
                                                        background:
                                                            BRAND_GRADIENT,
                                                        color: '#fff',
                                                        fontWeight: 700,
                                                    }}
                                                />
                                            )}
                                        </Stack>

                                        {/* Verified badge */}
                                        {post.seller?.slug && (
                                            <Box
                                                sx={{
                                                    px: 1.5,
                                                    py: 1.1,
                                                    borderRadius: '16px',
                                                    border: `1px solid ${alpha(BRAND_COLOR, 0.2)}`,
                                                    background: `linear-gradient(135deg, ${alpha(BRAND_COLOR, 0.14)}, ${alpha(BRAND_DARK, 0.04)})`,
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: 1,
                                                }}
                                            >
                                                <VerifiedRounded
                                                    aria-hidden='true'
                                                    sx={{
                                                        color: BRAND_COLOR,
                                                        fontSize: 20,
                                                    }}
                                                />
                                                <Typography
                                                    variant='body2'
                                                    sx={{ fontWeight: 600 }}
                                                >
                                                    {t('verifiedSeller')} •{' '}
                                                    {t(
                                                        'common.product.quickResponse',
                                                    )}
                                                </Typography>
                                            </Box>
                                        )}

                                        {/* Full contact actions: WhatsApp + Email */}
                                        {!isOwner && (
                                            <Stack direction='row' spacing={1}>
                                                {whatsappNumber && (
                                                    <Button
                                                        fullWidth
                                                        variant='outlined'
                                                        startIcon={
                                                            <WhatsApp aria-hidden='true' />
                                                        }
                                                        sx={{
                                                            gap: 1,
                                                            borderColor:
                                                                '#25D366',
                                                            color: '#128C7E',
                                                            '&:hover': {
                                                                bgcolor: alpha(
                                                                    '#25D366',
                                                                    0.04,
                                                                ),
                                                                borderColor:
                                                                    '#128C7E',
                                                            },
                                                        }}
                                                        href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(`${t('chat.interestedIn')} "${post.product_name}"\n${pageUrl}`)}`}
                                                        target='_blank'
                                                        rel='noopener noreferrer'
                                                    >
                                                        {t('common.whatsapp')}
                                                    </Button>
                                                )}
                                                {sellerEmail && (
                                                    <Button
                                                        fullWidth
                                                        variant='outlined'
                                                        startIcon={
                                                            <Email aria-hidden='true' />
                                                        }
                                                        sx={{
                                                            gap: 1,
                                                            borderColor:
                                                                'info.main',
                                                            color: 'info.dark',
                                                            '&:hover': {
                                                                bgcolor: alpha(
                                                                    '#8B4513',
                                                                    0.04,
                                                                ),
                                                            },
                                                        }}
                                                        href={`mailto:${sellerEmail}`}
                                                    >
                                                        {t(
                                                            'common.product.email',
                                                        )}
                                                    </Button>
                                                )}
                                            </Stack>
                                        )}

                                        {post.seller?.slug && (
                                            <Button
                                                fullWidth
                                                variant='outlined'
                                                onClick={goToProfile}
                                                sx={{
                                                    borderColor: 'divider',
                                                    color: 'text.primary',
                                                    '&:hover': {
                                                        borderColor:
                                                            BRAND_COLOR,
                                                        color: BRAND_COLOR,
                                                    },
                                                }}
                                            >
                                                {t(
                                                    'common.product.viewSellerProfile',
                                                    'عرض ملف البائع وإعلاناته',
                                                )}
                                            </Button>
                                        )}

                                        <Button
                                            fullWidth
                                            variant='text'
                                            startIcon={
                                                <ShareIcon aria-hidden='true' />
                                            }
                                            onClick={handleShare}
                                            disabled={isSharing}
                                            sx={{
                                                color: 'text.secondary',
                                                '&:hover': {
                                                    color: BRAND_COLOR,
                                                    bgcolor: alpha(
                                                        BRAND_COLOR,
                                                        0.04,
                                                    ),
                                                },
                                            }}
                                        >
                                            {t('common.product.shareProduct')}
                                        </Button>
                                    </Stack>
                                </Paper>

                                {/* ───────── SAFETY ───────── */}
                                {!isOwner && (
                                    <Paper
                                        elevation={0}
                                        sx={{
                                            ...sectionCardSx,
                                            p: 2.5,
                                            background: (theme) =>
                                                theme.palette.mode === 'dark'
                                                    ? `linear-gradient(145deg, ${alpha(BRAND_COLOR, 0.16)}, rgba(60,58,56,.35))`
                                                    : `linear-gradient(145deg, ${alpha('#F5D48A', 0.32)}, rgba(255,255,255,.72))`,
                                            display: {
                                                xs: 'none',
                                                lg: 'block',
                                            },
                                        }}
                                    >
                                        <Stack
                                            direction='row'
                                            spacing={1}
                                            alignItems='center'
                                            sx={{ mb: 1 }}
                                        >
                                            <ShieldOutlined
                                                aria-hidden='true'
                                                sx={{
                                                    color: BRAND_COLOR,
                                                    fontSize: 20,
                                                }}
                                            />
                                            <Typography
                                                variant='subtitle2'
                                                component='h2'
                                                fontWeight={800}
                                            >
                                                {t(
                                                    'common.product.safetyTitle',
                                                    'نصائح للشراء الآمن',
                                                )}
                                            </Typography>
                                        </Stack>
                                        <Stack
                                            component='ul'
                                            spacing={0.5}
                                            sx={{
                                                m: 0,
                                                ps: 2.5,
                                                color: 'text.secondary',
                                            }}
                                        >
                                            <Typography
                                                component='li'
                                                variant='body2'
                                            >
                                                {t(
                                                    'common.product.safety1',
                                                    'عاين المنتج شخصياً قبل الدفع',
                                                )}
                                            </Typography>
                                            <Typography
                                                component='li'
                                                variant='body2'
                                            >
                                                {t(
                                                    'common.product.safety2',
                                                    'قابل البائع في مكان عام',
                                                )}
                                            </Typography>
                                            <Typography
                                                component='li'
                                                variant='body2'
                                            >
                                                {t(
                                                    'common.product.safety3',
                                                    'لا تحوّل أموالاً مسبقاً لأي شخص',
                                                )}
                                            </Typography>
                                        </Stack>
                                    </Paper>
                                )}
                            </Stack>
                        </Box>

                        {/* ───────── DETAILS + REVIEWS ───────── */}
                        <Stack
                            spacing={3}
                            sx={{
                                gridArea: 'details',
                                minWidth: 0,
                                maxWidth: '100%',
                            }}
                        >
                            <Paper
                                elevation={0}
                                sx={{ ...sectionCardSx, p: { xs: 2, md: 3 } }}
                            >
                                <SectionTitle
                                    title={t('common.product.description')}
                                />
                                <Typography
                                    color='text.secondary'
                                    sx={{
                                        fontSize: '1.02rem',
                                        lineHeight: 1.95,
                                        whiteSpace: 'pre-line',
                                        overflowWrap: 'anywhere',
                                    }}
                                >
                                    {post.description ||
                                        t('common.product.noDescription')}
                                </Typography>
                            </Paper>

                            <PostSpecifications
                                product={post}
                                categoryLabel={t(
                                    `categories.${post.category}.label`,
                                )}
                                t={t}
                            />

                            {/* REVIEWS */}
                            <Paper
                                id='reviews'
                                elevation={0}
                                sx={{
                                    ...sectionCardSx,
                                    p: { xs: 2, md: 3 },
                                    scrollMarginTop: '80px',
                                }}
                            >
                                <SectionTitle
                                    title={t('review.questionsAndReviews')}
                                    subtitle={t(
                                        'review.questionsAndReviewsSubtitle',
                                    )}
                                />

                                {reviews.length === 0 ? (
                                    <Alert
                                        severity='info'
                                        sx={{ mb: 3, borderRadius: '18px' }}
                                    >
                                        {t('review.noReviewsYet')}
                                    </Alert>
                                ) : (
                                    <>
                                        <RatingSummary
                                            reviews={reviews}
                                            average={averageRating}
                                        />

                                        <Stack spacing={2} sx={{ mb: 2 }}>
                                            {visibleReviews.map(
                                                (review, index) => {
                                                    const reviewUserName = [
                                                        review.user?.name
                                                            ?.first,
                                                        review.user?.name?.last,
                                                    ]
                                                        .filter(Boolean)
                                                        .join(' ');
                                                    const isMine =
                                                        !!auth?._id &&
                                                        getReviewUserId(
                                                            review,
                                                        ) === String(auth._id);

                                                    return (
                                                        <Stack
                                                            key={
                                                                review._id ??
                                                                index
                                                            }
                                                            direction='row'
                                                            spacing={2}
                                                            sx={{
                                                                p: 2,
                                                                borderRadius:
                                                                    '20px',
                                                                border: `1px solid ${alpha(BRAND_COLOR, 0.16)}`,
                                                                bgcolor: alpha(
                                                                    BRAND_COLOR,
                                                                    0.035,
                                                                ),
                                                                transition:
                                                                    'transform .2s ease, box-shadow .2s ease',
                                                                '&:hover': {
                                                                    transform:
                                                                        'translateY(-2px)',
                                                                    boxShadow: `0 18px 34px -26px ${alpha(BRAND_DARK, 0.7)}`,
                                                                },
                                                                '@media (prefers-reduced-motion: reduce)':
                                                                    {
                                                                        transition:
                                                                            'none',
                                                                        '&:hover':
                                                                            {
                                                                                transform:
                                                                                    'none',
                                                                            },
                                                                    },
                                                            }}
                                                        >
                                                            <Avatar
                                                                src={
                                                                    review.user
                                                                        ?.image
                                                                        ?.url ||
                                                                    '/user.png'
                                                                }
                                                                alt={
                                                                    reviewUserName ||
                                                                    'user'
                                                                }
                                                                sx={{
                                                                    width: 40,
                                                                    height: 40,
                                                                }}
                                                            />
                                                            <Box
                                                                sx={{
                                                                    flex: 1,
                                                                    minWidth: 0,
                                                                }}
                                                            >
                                                                <Stack
                                                                    direction='row'
                                                                    justifyContent='space-between'
                                                                    alignItems='center'
                                                                    flexWrap='wrap'
                                                                    gap={0.5}
                                                                >
                                                                    <Typography
                                                                        fontWeight={
                                                                            700
                                                                        }
                                                                    >
                                                                        {isMine
                                                                            ? t(
                                                                                  'you',
                                                                              )
                                                                            : reviewUserName ||
                                                                              'user'}
                                                                    </Typography>
                                                                    <Typography
                                                                        variant='caption'
                                                                        color='text.secondary'
                                                                    >
                                                                        {review.createdAt &&
                                                                            formatTimeAgo(
                                                                                String(
                                                                                    review.createdAt,
                                                                                ),
                                                                                t,
                                                                            )}
                                                                    </Typography>
                                                                </Stack>
                                                                <Rating
                                                                    value={Number(
                                                                        review.rating ||
                                                                            0,
                                                                    )}
                                                                    size='small'
                                                                    readOnly
                                                                    aria-label={`${Number(review.rating || 0)} / 5`}
                                                                    sx={{
                                                                        mt: 0.5,
                                                                    }}
                                                                />
                                                                <Typography
                                                                    variant='body2'
                                                                    color='text.secondary'
                                                                    sx={{
                                                                        mt: 0.75,
                                                                        lineHeight: 1.7,
                                                                        whiteSpace:
                                                                            'pre-line',
                                                                    }}
                                                                >
                                                                    {
                                                                        review.comment
                                                                    }
                                                                </Typography>
                                                            </Box>
                                                        </Stack>
                                                    );
                                                },
                                            )}
                                        </Stack>

                                        {reviews.length > 3 && (
                                            <Button
                                                fullWidth
                                                variant='text'
                                                onClick={() =>
                                                    setShowAllReviews((v) => !v)
                                                }
                                                sx={{
                                                    mb: 2,
                                                    color: BRAND_DARK,
                                                }}
                                            >
                                                {showAllReviews
                                                    ? t(
                                                          'review.showLess',
                                                          'عرض أقل',
                                                      )
                                                    : `${t('review.showMore', 'عرض كل التقييمات')} (${reviews.length})`}
                                            </Button>
                                        )}
                                    </>
                                )}

                                <Divider sx={{ mb: 3 }} />

                                {!isLoggedIn ? (
                                    <Alert
                                        severity='info'
                                        sx={{ borderRadius: '18px' }}
                                        action={
                                            <Button
                                                color='inherit'
                                                size='small'
                                                onClick={() =>
                                                    navigate(path.Login)
                                                }
                                            >
                                                {t('login', 'تسجيل الدخول')}
                                            </Button>
                                        }
                                    >
                                        {t('review.loginToReview')}
                                    </Alert>
                                ) : isOwner ? (
                                    <Alert
                                        severity='info'
                                        sx={{ borderRadius: '18px' }}
                                    >
                                        {t(
                                            'review.ownerCannotReview',
                                            'لا يمكنك تقييم منتجك الخاص',
                                        )}
                                    </Alert>
                                ) : hasReviewed ? (
                                    <Alert
                                        severity='success'
                                        sx={{ borderRadius: '18px' }}
                                    >
                                        {t(
                                            'review.alreadyReviewed',
                                            'شكراً، لقد قيّمت هذا المنتج',
                                        )}
                                    </Alert>
                                ) : (
                                    <Stack spacing={2}>
                                        <Stack spacing={0.5}>
                                            <Typography
                                                variant='body2'
                                                color='text.secondary'
                                            >
                                                {t('review.reviewExperience')}
                                            </Typography>
                                            <Rating
                                                value={reviewRating}
                                                onChange={(_, v) =>
                                                    setReviewRating(v ?? 0)
                                                }
                                                size='large'
                                            />
                                        </Stack>

                                        <TextField
                                            multiline
                                            rows={3}
                                            fullWidth
                                            value={comment}
                                            onChange={(e) =>
                                                setComment(e.target.value)
                                            }
                                            placeholder={t(
                                                'review.reviewPlaceholder',
                                            )}
                                            slotProps={{
                                                htmlInput: {
                                                    maxLength: 500,
                                                    'aria-label': t(
                                                        'review.reviewPlaceholder',
                                                    ),
                                                },
                                            }}
                                            helperText={`${comment.length}/500`}
                                            sx={{
                                                '& .MuiOutlinedInput-root': {
                                                    borderRadius: '18px',
                                                    bgcolor: alpha(
                                                        BRAND_COLOR,
                                                        0.03,
                                                    ),
                                                },
                                            }}
                                        />

                                        <Button
                                            variant='contained'
                                            disabled={
                                                !comment.trim() ||
                                                !reviewRating ||
                                                isSubmittingReview
                                            }
                                            onClick={handleSubmitReview}
                                            sx={{
                                                ...gradientBtnSx,
                                                alignSelf: { sm: 'flex-start' },
                                                px: 4,
                                                '&:disabled': {
                                                    opacity: 0.5,
                                                    color: '#fff',
                                                },
                                            }}
                                        >
                                            {isSubmittingReview
                                                ? t('review.submitting') ||
                                                  'جارٍ النشر...'
                                                : t('review.publish') ||
                                                  'نشر التقييم'}
                                        </Button>
                                    </Stack>
                                )}
                            </Paper>
                        </Stack>
                    </Box>

                    {/* ───────── RELATED ───────── */}
                    {relatedProducts.length > 0 && (
                        <Box sx={{ mt: { xs: 5, md: 7 } }}>
                            <SectionTitle
                                title={t('common.product.relatedProducts')}
                                subtitle={t(
                                    'common.product.discoverRelatedProducts',
                                )}
                            />
                            <Grid container spacing={2}>
                                {relatedProducts.map((product) => (
                                    <Grid
                                        key={product._id}
                                        size={{ xs: 6, md: 3 }}
                                    >
                                        <RelatedProductCard product={product} />
                                    </Grid>
                                ))}
                            </Grid>
                        </Box>
                    )}
                </Container>
            </Box>

            {/* ───────── MOBILE STICKY BAR ───────── */}
            {isMobile && !isOwner && (
                <Paper
                    elevation={8}
                    sx={{
                        position: 'fixed',
                        left: 12,
                        right: 12,
                        maxWidth: 'calc(100% - 24px)',
                        boxSizing: 'border-box',
                        bottom: 'calc(12px + env(safe-area-inset-bottom, 0px))',
                        zIndex: 1100,
                        px: 1.5,
                        py: 1.25,
                        border: `1px solid ${alpha(BRAND_COLOR, 0.28)}`,
                        borderRadius: '24px',
                        bgcolor: (theme) =>
                            theme.palette.mode === 'dark'
                                ? 'rgba(38,34,30,.92)'
                                : 'rgba(255,251,240,.94)',
                        backdropFilter: 'blur(16px)',
                        boxShadow: `0 26px 54px -24px ${alpha(BRAND_DARK, 0.75)}`,
                    }}
                >
                    <Stack
                        direction='row'
                        alignItems='center'
                        spacing={1.5}
                        dir={dir}
                    >
                        <Box sx={{ minWidth: 0 }}>
                            <Typography
                                variant='caption'
                                color='text.secondary'
                            >
                                {t('common.product.currentPrice')}
                            </Typography>
                            <Typography
                                sx={{
                                    fontWeight: 900,
                                    lineHeight: 1.1,
                                    fontSize: '1.15rem',
                                }}
                            >
                                {priceText}
                            </Typography>
                        </Box>

                        {sellerPhone && (
                            <IconButton
                                component='a'
                                href={`tel:${sellerPhone}`}
                                aria-label={t('common.product.callNow')}
                                sx={{
                                    width: 48,
                                    height: 48,
                                    flexShrink: 0,
                                    border: '1px solid',
                                    borderColor: BRAND_COLOR,
                                    color: BRAND_DARK,
                                    borderRadius: '16px',
                                    bgcolor: alpha(BRAND_COLOR, 0.08),
                                }}
                            >
                                <Phone aria-hidden='true' />
                            </IconButton>
                        )}
                        {whatsappNumber && (
                            <IconButton
                                component='a'
                                href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(`${t('chat.interestedIn')} "${post.product_name}"\n${pageUrl}`)}`}
                                target='_blank'
                                rel='noopener noreferrer'
                                aria-label={t('common.whatsapp')}
                                sx={{
                                    width: 48,
                                    height: 48,
                                    flexShrink: 0,
                                    border: '1px solid',
                                    borderColor: '#25D366',
                                    color: '#128C7E',
                                    borderRadius: '16px',
                                    bgcolor: alpha('#25D366', 0.08),
                                }}
                            >
                                <WhatsApp aria-hidden='true' />
                            </IconButton>
                        )}
                        <Button
                            fullWidth
                            variant='contained'
                            startIcon={<Comment aria-hidden='true' />}
                            onClick={handleContactSeller}
                            sx={{
                                ...gradientBtnSx,
                                minHeight: 52,
                                py: 1.1,
                                gap: 0.5,
                                whiteSpace: 'nowrap',
                                minWidth: 0,
                            }}
                        >
                            {t('common.product.contactSeller')}
                        </Button>
                    </Stack>
                </Paper>
            )}

            {/* ───────── MODALS ───────── */}
            <AlertDialogs
                onConfirm={handleDeletePost}
                onHide={() => setShowDeleteModal(false)}
                show={showDeleteModal}
                title={t('modals.report.deletePost.title', {
                    productName: post.product_name,
                })}
                description={t('modals.report.deletePost.description', {
                    productName: post.product_name,
                })}
            />

            <UpdateProductModal
                show={showUpdateModal}
                onHide={() => setShowUpdateModal(false)}
                postId={post._id as string}
                refresh={() => void loadPost(true)}
            />

            {/* ───────── LIGHTBOX ───────── */}
            <Dialog
                fullScreen
                open={imageDialogOpen}
                onClose={() => setImageDialogOpen(false)}
                aria-label={post.product_name}
                sx={{
                    zIndex: 9999,
                    '& .MuiDialog-paper': {
                        bgcolor: '#000',
                        width: '100%',
                        maxWidth: '100%',
                        margin: 0,
                    },
                }}
            >
                <Box
                    sx={{
                        position: 'relative',
                        width: '100%',
                        maxWidth: '100%',
                        height: '100dvh',
                        bgcolor: '#000',
                        overflow: 'hidden',
                    }}
                >
                    <IconButton
                        onClick={() => setImageDialogOpen(false)}
                        aria-label={t('common.close', 'إغلاق')}
                        sx={{
                            position: 'absolute',
                            top: 16,
                            insetInlineEnd: 16,
                            zIndex: 10,
                            color: '#fff',
                            bgcolor: 'rgba(255,255,255,0.15)',
                            backdropFilter: 'blur(8px)',
                            '&:hover': { bgcolor: 'rgba(255,255,255,0.25)' },
                        }}
                    >
                        <CloseIcon aria-hidden='true' />
                    </IconButton>

                    {post.image?.url && (
                        <TransformWrapper
                            initialScale={1}
                            minScale={1}
                            maxScale={5}
                            centerOnInit
                            doubleClick={{ mode: 'toggle' }}
                            wheel={{ step: 0.1 }}
                            pinch={{ step: 5 }}
                        >
                            {({ zoomIn, zoomOut, resetTransform }) => (
                                <>
                                    <TransformComponent
                                        wrapperStyle={{
                                            width: '100%',
                                            height: '100%',
                                        }}
                                        contentStyle={{
                                            width: '100%',
                                            height: '100%',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                        }}
                                    >
                                        <img
                                            src={post.image.url}
                                            alt={post.product_name}
                                            draggable={false}
                                            style={{
                                                maxWidth: '100%',
                                                maxHeight: '100%',
                                                objectFit: 'contain',
                                                userSelect: 'none',
                                            }}
                                        />
                                    </TransformComponent>

                                    <Stack
                                        direction='row'
                                        spacing={1}
                                        sx={{
                                            position: 'absolute',
                                            bottom: 24,
                                            left: '50%',
                                            transform: 'translateX(-50%)',
                                            bgcolor: 'rgba(0,0,0,0.6)',
                                            backdropFilter: 'blur(12px)',
                                            borderRadius: 99,
                                            px: 1.5,
                                            py: 1,
                                            zIndex: 10,
                                        }}
                                    >
                                        <IconButton
                                            onClick={() => zoomOut()}
                                            aria-label={t(
                                                'common.product.zoomOut',
                                                'تصغير',
                                            )}
                                            sx={{ color: '#fff' }}
                                            size='small'
                                        >
                                            <ZoomOut aria-hidden='true' />
                                        </IconButton>
                                        <IconButton
                                            onClick={() => resetTransform()}
                                            aria-label={t(
                                                'common.product.resetZoom',
                                                'إعادة الضبط',
                                            )}
                                            sx={{ color: '#fff' }}
                                            size='small'
                                        >
                                            <RefreshIcon aria-hidden='true' />
                                        </IconButton>
                                        <IconButton
                                            onClick={() => zoomIn()}
                                            aria-label={t(
                                                'common.product.zoomIn',
                                                'تكبير',
                                            )}
                                            sx={{ color: '#fff' }}
                                            size='small'
                                        >
                                            <ZoomIn aria-hidden='true' />
                                        </IconButton>
                                    </Stack>
                                </>
                            )}
                        </TransformWrapper>
                    )}
                </Box>
            </Dialog>
        </>
    );
};

export default PostDetails;
