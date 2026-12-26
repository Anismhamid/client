import {
    Box,
    Button,
    Card,
    CircularProgress,
    Container,
    Grid,
    Paper,
    Typography,
    alpha,
    useTheme,
} from '@mui/material';
import {
    FunctionComponent,
    SyntheticEvent,
    useCallback,
    useEffect,
    useMemo,
    useState,
} from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
    ArrowBack,
    LocalOffer,
    Star,
    ThumbUp,
    Visibility,
} from '@mui/icons-material';
import { m, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { absoluteSiteUrl } from '../../../../utils/siteUrl';

import { User } from '../../../interfaces/chat/usersMessages';
import { Posts } from '../../../interfaces/Posts';
import { getCustomerProfileBySlug } from '../../../services/usersServices';
import {
    getCustomerProfilePostsBySlug,
    getMyPosts,
} from '../../../services/postsServices';
import { useUser } from '../../../hooks/useUSer';
import { showError, showSuccess } from '../../../atoms/toasts/ReactToast';
import handleRTL from '../../../locales/handleRTL';
import JsonLd from '../../../../utils/JsonLd';

import CustomerProfileHeader from './CustomerProfileHeader';
import CustomTabs from './taps/Tabs';
import TabPanel from './taps/TabPanel';
import ProductsTab from './taps/ProductsTap';
import RatingsTab from './taps/RatingsTab';
import ContactInfoTab from './taps/ContactInfoTab';
import { initStats, Stats } from './types/states';
import { getJobsByUserId } from '../../../services/jobsService';
import { Job } from '../../../interfaces/jobs.types';
import JobsTab from './taps/JobsTap';

const BRAND_GOLD = '#B8860B';
const BRAND_BROWN = '#8B4513';
const BRAND_GRADIENT = `linear-gradient(135deg, ${BRAND_GOLD} 0%, ${BRAND_BROWN} 100%)`;

interface StatCardProps {
    icon: React.ReactNode;
    value: string | number;
    label: string;
    color: string;
    delay?: number;
}

const StatCard: FunctionComponent<StatCardProps> = ({
    icon,
    value,
    label,
    color,
    delay = 0,
}) => {
    const theme = useTheme();
    return (
        <m.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay }}
        >
            <Paper
                elevation={0}
                sx={{
                    p: { xs: 1.5, sm: 2 },
                    height: '100%',
                    minHeight: 82,
                    display: 'flex',
                    alignItems: 'center',
                    gap: { xs: 1.25, sm: 1.75 },
                    borderRadius: '24px 24px 24px 9px',
                    border: `1px solid ${alpha(color, 0.22)}`,
                    background: `linear-gradient(145deg, ${alpha(color, 0.1)}, transparent 58%), ${theme.palette.background.paper}`,
                    boxShadow: `0 20px 42px -30px ${alpha(color, 0.75)}`,
                    transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
                    '&:hover': {
                        borderColor: alpha(color, 0.35),
                        boxShadow: `0 8px 20px ${alpha(color, 0.1)}`,
                    },
                }}
            >
                <Box
                    sx={{
                        width: 42,
                        height: 42,
                        flexShrink: 0,
                        borderRadius: '16px 16px 16px 6px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        bgcolor: alpha(color, 0.1),
                        color,
                    }}
                >
                    {icon}
                </Box>
                <Box sx={{ minWidth: 0 }}>
                    <Typography
                        variant='h6'
                        fontWeight={800}
                        sx={{ color, lineHeight: 1.1, mb: 0.35 }}
                    >
                        {value}
                    </Typography>
                    <Typography
                        variant='caption'
                        color='text.secondary'
                        fontWeight={600}
                        noWrap
                    >
                        {label}
                    </Typography>
                </Box>
            </Paper>
        </m.div>
    );
};

const CustomerProfile: FunctionComponent = () => {
    const { slug } = useParams<{ slug: string }>();
    const { auth } = useUser();
    const navigate = useNavigate();
    const theme = useTheme();
    const { t } = useTranslation();

    const [user, setUser] = useState<User | null>(null);
    const [posts, setPosts] = useState<Posts[]>([]);
    const [resolvedSlug, setResolvedSlug] = useState<string | null>(null);
    const [tabValue, setTabValue] = useState(0);
    const [stats, setStats] = useState<Stats>(initStats);
    const [jobsResult, setJobsResult] = useState<{
        userId: string;
        jobs: Job[];
    } | null>(null);
    const jobs =
        user?._id && jobsResult?.userId === user._id ? jobsResult.jobs : [];
    const jobsLoading = Boolean(user?._id && jobsResult?.userId !== user._id);
    const loading = Boolean(slug) && resolvedSlug !== slug;

    const handleTabChange = useCallback(
        (_: SyntheticEvent, v: number) => setTabValue(v),
        [],
    );

    useEffect(() => {
        if (!slug) return;

        const ctrl = new AbortController();
        (async () => {
            try {
                // Own profile ("إعلاناتي"): fetch every state so
                // pending/rejected listings are visible to their
                // owner. Other sellers' profiles stay accepted-only.
                const isOwnProfile = Boolean(auth?.slug && auth.slug === slug);
                const [profile, productsData] = await Promise.all([
                    getCustomerProfileBySlug(slug),
                    isOwnProfile
                        ? getMyPosts()
                        : getCustomerProfilePostsBySlug(slug),
                ]);

                if (ctrl.signal.aborted) return;

                if (!profile) {
                    setUser(null);
                    setPosts([]);
                    setStats(initStats);
                    return;
                }

                setUser(profile);
                setPosts(productsData);

                const totalLikes = productsData.reduce(
                    (sum, p) => sum + (p.likes?.length || 0),
                    0,
                );

                const totalViews = productsData.reduce(
                    (sum, p) => sum + (Number((p as Posts).views) || 0),
                    0,
                );

                const reviewsCount = productsData.reduce(
                    (sum, p) => sum + (p.reviews?.length || 0),
                    0,
                );

                const ratings = productsData
                    .flatMap((p) => p.reviews ?? [])
                    .map((r) => Number(r.rating))
                    .filter((r) => Number.isFinite(r) && r > 0);

                const computedRating = ratings.length
                    ? Number(
                          (
                              ratings.reduce((s, r) => s + r, 0) /
                              ratings.length
                          ).toFixed(1),
                      )
                    : 0;

                setStats({
                    totalProducts: productsData.length,
                    totalLikes,
                    totalViews,
                    reviewsCount,
                    rating: computedRating || Number(profile.rating) || 0,
                });
            } catch (e) {
                if (!ctrl.signal.aborted) {
                    console.error(e);
                    setUser(null);
                    setPosts([]);
                    setStats(initStats);
                    showError(t('common.loadUserError'));
                }
            } finally {
                if (!ctrl.signal.aborted) {
                    setResolvedSlug(slug);
                }
            }
        })();

        return () => ctrl.abort();
    }, [slug, t, auth?.slug]);

    useEffect(() => {
        const userId = user?._id;
        if (!userId) return;

        let active = true;
        getJobsByUserId(userId)
            .then((userJobs) => {
                if (active) setJobsResult({ userId, jobs: userJobs });
            })
            .catch((error) => {
                console.error('Failed to load user jobs:', error);
                if (active) setJobsResult({ userId, jobs: [] });
            });

        return () => {
            active = false;
        };
    }, [user?._id]);

    const handleShareProfile = useCallback(async () => {
        if (!user || !slug) return;

        const profileUrl = absoluteSiteUrl(
            `/users/customer/${encodeURIComponent(slug)}`,
        );
        const message = t('common.shareProfileText', {
            name: user.name?.first ?? '',
        });

        try {
            if (navigator.share) {
                await navigator.share({
                    title: t('common.shareProfileTitle', {
                        name: `${user.name?.first ?? ''} ${user.name?.last ?? ''}`.trim(),
                    }),
                    text: message,
                    url: profileUrl,
                });
            } else {
                await navigator.clipboard.writeText(
                    `${message}\n\n${profileUrl}`,
                );
                showSuccess(t('common.profileLinkCopied'));
            }
        } catch (e) {
            if (e instanceof Error && e.name !== 'AbortError') {
                console.error('Share profile error:', e);
            }
        }
    }, [user, slug, t]);

    const handleWhatsApp = useCallback(() => {
        if (!user?.phone?.phone_1) {
            showError(t('common.noWhatsappNumber'));
            return;
        }

        // wa.me بده رقم دولي بدون + وبدون 0 بالأول (05x... → 9725x...)
        const digits = user.phone.phone_1.replace(/\D/g, '');
        const international = digits.startsWith('0')
            ? `972${digits.slice(1)}`
            : digits;

        const msg = t('common.whatsappGreeting', { name: user.name?.first });

        window.open(
            `https://wa.me/${international}?text=${encodeURIComponent(msg)}`,
            '_blank',
            'noopener,noreferrer',
        );
    }, [user, t]);

    const statCards = useMemo(
        () => [
            {
                icon: <LocalOffer sx={{ fontSize: 22 }} />,
                value: stats.totalProducts,
                label: t('common.products'),
                color: '#B8860B', // ذهبي أساسي
            },
            {
                icon: <ThumbUp sx={{ fontSize: 22 }} />,
                value: stats.totalLikes,
                label: t('common.likes'),
                color: '#A0522D', // بني متوسط
            },
            {
                icon: <Visibility sx={{ fontSize: 22 }} />,
                value: stats.totalViews,
                label: t('common.views'),
                color: '#8B6914', // ذهبي داكن
            },
            {
                icon: <Star sx={{ fontSize: 22 }} />,
                value: stats.rating ? stats.rating.toFixed(1) : '—',
                label: t('common.rating'),
                color: '#8B4513', // بني أساسي
            },
        ],
        [stats, t],
    );

    /* === Loading === */
    if (loading) {
        return (
            <Box
                display='flex'
                flexDirection='column'
                justifyContent='center'
                alignItems='center'
                minHeight='70vh'
                gap={3}
            >
                <CircularProgress
                aria-label={t('common.loading', 'جاري التحميل')} 
                    size={52}
                    thickness={4}
                    sx={{ color: BRAND_GOLD }}
                />
                <Typography
                    variant='body1'
                    color='text.secondary'
                    fontWeight={500}
                >
                    {t('common.loadingProfile')}
                </Typography>
            </Box>
        );
    }

    /* === Not Found === */
    if (!user || !slug) {
        return (
            <Container maxWidth='sm' sx={{ py: 10, textAlign: 'center' }}>
                <Card
                    sx={{
                        p: 5,
                        borderRadius: 4,
                        border: `1px solid ${alpha(theme.palette.divider, 0.6)}`,
                    }}
                >
                    <Box sx={{ fontSize: 72, mb: 2 }}>😔</Box>
                    <Typography variant='h5' fontWeight={800} gutterBottom>
                        {t('common.userNotFound')}
                    </Typography>
                    <Typography
                        variant='body2'
                        color='text.secondary'
                        sx={{ mb: 4 }}
                    >
                        {t('common.userNotFoundDescription')}
                    </Typography>
                    <Button
                        variant='contained'
                        startIcon={<ArrowBack />}
                        onClick={() => navigate(-1)}
                        sx={{
                            px: 4,
                            py: 1.25,
                            borderRadius: 2.5,
                            textTransform: 'none',
                            fontWeight: 700,
                            background: BRAND_GRADIENT,
                        }}
                    >
                        {t('common.goBack')}
                    </Button>
                </Card>
            </Container>
        );
    }

    const dir = handleRTL();
    const currentUrl = absoluteSiteUrl(
        `/users/customer/${encodeURIComponent(slug)}`,
    );
    const fullName = `${user.name?.first ?? ''} ${user.name?.last ?? ''}`.trim();

    return (
        <>
            <link rel='canonical' href={currentUrl} />
            <title>
                {t('profile.seo.title', {
                    firstName: user.name?.first ?? '',
                    lastName: user.name?.last ?? '',
                    city: user.address?.city || t('profile.seo.defaultCity'),
                })}
            </title>
            <meta
                name='description'
                content={t('profile.seo.description', {
                    firstName: user.name?.first ?? '',
                    city: user.address?.city || t('profile.seo.defaultCity'),
                    count: posts.length,
                })}
            />
            <JsonLd
                data={{
                    '@context': 'https://schema.org',
                    '@type': 'ProfilePage',
                    url: currentUrl,
                    mainEntity: {
                        '@type': 'Person',
                        name: fullName,
                        url: currentUrl,
                        ...(user.image?.url ? { image: user.image.url } : {}),
                    },
                }}
            />
            <Box
                sx={{
                    minHeight: '100vh',
                    background: (th) =>
                        th.palette.mode === 'dark'
                            ? 'radial-gradient(720px 360px at 88% -80px, rgba(184,134,11,.22), transparent 65%), linear-gradient(180deg, #211D1A, #171412)'
                            : 'radial-gradient(760px 380px at 88% -90px, rgba(184,134,11,.24), transparent 65%), radial-gradient(560px 320px at 0% 16%, rgba(139,69,19,.1), transparent 60%), linear-gradient(180deg, #FFF9EE, #FFFDF8 42%, #F8EFE1)',
                    pt: { xs: 2, md: 3 },
                    pb: { xs: 12, md: 4 },
                }}
            >
                <Container dir={dir} maxWidth='lg'>
                    <CustomerProfileHeader
                        handleShareProfile={handleShareProfile}
                        handleWhatsApp={handleWhatsApp}
                        navigate={navigate}
                        user={user}
                        slug={slug ?? ''}
                        stats={stats}
                        dir={dir}
                    />

                    <Grid container spacing={1.5} sx={{ mb: 2.5 }}>
                        {statCards.map((s, i) => (
                            <Grid size={{ xs: 6, sm: 3 }} key={i}>
                                <StatCard {...s} delay={i * 0.06} />
                            </Grid>
                        ))}
                    </Grid>

                    <Card
                        elevation={0}
                        sx={{
                            borderRadius: { xs: '28px', md: '34px' },
                            overflow: 'hidden',
                            border: `1px solid ${alpha(BRAND_GOLD, 0.22)}`,
                            boxShadow: '0 30px 70px -42px rgba(60,58,56,.62)',
                        }}
                    >
                        <CustomTabs
                            handleTabChange={handleTabChange}
                            tabValue={tabValue}
                        />

                        <AnimatePresence mode='wait'>
                            <m.div
                                key={tabValue}
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -8 }}
                                transition={{ duration: 0.2 }}
                            >
                                <TabPanel value={tabValue} index={0}>
                                    <ProductsTab
                                        products={posts}
                                        user={user}
                                    />
                                </TabPanel>
                                <TabPanel value={tabValue} index={1}>
                                    <JobsTab
                                        jobs={jobs}
                                        user={user}
                                        loading={jobsLoading}
                                    />
                                </TabPanel>

                                <TabPanel value={tabValue} index={2}>
                                    <RatingsTab posts={posts} user={user} />
                                </TabPanel>

                                <TabPanel value={tabValue} index={3}>
                                    <ContactInfoTab user={user} />
                                </TabPanel>
                            </m.div>
                        </AnimatePresence>
                    </Card>
                </Container>
            </Box>
        </>
    );
};

export default CustomerProfile;
