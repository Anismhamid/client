import type { ReactNode } from 'react';
import {
    Alert,
    alpha,
    Box,
    Button,
    ButtonBase,
    Card,
    CardContent,
    Chip,
    CircularProgress,
    Grid,
    LinearProgress,
    Skeleton,
    Stack,
    Typography,
    useTheme,
} from '@mui/material';
import {
    ArrowOutward,
    Campaign,
    CancelOutlined,
    CheckCircleOutline,
    ErrorOutline,
    Groups,
    PendingActions,
    Report,
    Refresh,
    Visibility,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { Link as RouterLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAdminDashboard } from '../../../hooks/useAdminDashboard';
import { useUser } from '../../../hooks/useUSer';
import { path } from '../../../routes/routes';
import {
    CHART_COLORS,
    getCategoryName,
    type CategoryStats,
    type ProductByDate,
} from '../statisticspanel/statisticsUtils';

interface StatisticCard {
    title: string;
    value: string;
    subtitle: string;
    icon: ReactNode;
    color: string;
    progress?: number;
}

interface QuickAction {
    title: string;
    description: string;
    icon: ReactNode;
    color: string;
    to: string;
}

const cardVariants = {
    hidden: { opacity: 0, y: 14 },
    visible: { opacity: 1, y: 0 },
};

const AdminDashboard = () => {
    const theme = useTheme();
    const { t, i18n } = useTranslation();
    const { auth } = useUser();
    const {
        statistics,
        loading,
        refreshing,
        error,
        lastUpdated,
        handleRefresh,
    } = useAdminDashboard(auth?.role || 'Client');

    const locale = i18n.resolvedLanguage || i18n.language;
    const hasData = Boolean(lastUpdated);
    const formatNumber = (value: number, maximumFractionDigits = 0) =>
        new Intl.NumberFormat(locale, { maximumFractionDigits }).format(value);
    const displayNumber = (value: number) =>
        hasData ? formatNumber(value) : '—';
    const pendingProgress =
        statistics.totalProducts > 0
            ? Math.min(
                  (statistics.totalPendingPosts / statistics.totalProducts) *
                      100,
                  100,
              )
            : 0;

    const cards: StatisticCard[] = [
        {
            title: t('admin.dashboard.users', 'المستخدمون'),
            value: displayNumber(statistics.totalUsers),
            subtitle: `${displayNumber(statistics.newUsersToday)} ${t(
                'admin.dashboard.newUsersToday',
                'مستخدم جديد اليوم',
            )}`,
            icon: <Groups />,
            color: theme.palette.primary.main,
        },
        {
            title: t('admin.dashboard.activeListings', 'الإعلانات النشطة'),
            value: displayNumber(statistics.activeProducts),
            subtitle: `${displayNumber(statistics.totalProducts)} ${t(
                'admin.dashboard.totalListings',
                'إجمالي الإعلانات',
            )}`,
            icon: <Campaign />,
            color: theme.palette.info.main,
        },
        {
            title: t('admin.dashboard.pendingPosts', 'قيد المراجعة'),
            value: displayNumber(statistics.totalPendingPosts),
            subtitle: t(
                'admin.dashboard.pendingPostsDescription',
                'إعلانات تحتاج إلى مراجعة',
            ),
            icon: <PendingActions />,
            color: theme.palette.warning.main,
            progress: pendingProgress,
        },
        {
            title: t('admin.dashboard.openReports', 'بلاغات مفتوحة'),
            value: displayNumber(statistics.openReports),
            subtitle: `${displayNumber(statistics.totalReports)} ${t(
                'admin.dashboard.totalReports',
                'إجمالي البلاغات',
            )}`,
            icon: <Report />,
            color: theme.palette.error.main,
        },
        {
            title: t('admin.dashboard.rejectedPosts', 'إعلانات مرفوضة'),
            value: displayNumber(statistics.rejectedPosts),
            subtitle: `${displayNumber(statistics.acceptedProducts)} ${t(
                'admin.dashboard.acceptedListings',
                'إعلان مقبول',
            )}`,
            icon: <CancelOutlined />,
            color: theme.palette.text.secondary,
        },
        {
            title: t('admin.dashboard.views', 'المشاهدات'),
            value: displayNumber(statistics.totalViews),
            subtitle: `${hasData ? formatNumber(statistics.averageViewsPerProduct, 1) : '—'} ${t(
                'admin.dashboard.averageViewsPerListing',
                'متوسط مشاهدة لكل إعلان',
            )}`,
            icon: <Visibility />,
            color: theme.palette.secondary.main,
        },
    ];

    const quickActions: QuickAction[] = [
        {
            title: t('admin.dashboard.reviewPosts', 'مراجعة الإعلانات'),
            description: t(
                'admin.dashboard.reviewPostsDescription',
                'راجع الإعلانات التي تنتظر الموافقة.',
            ),
            icon: <PendingActions />,
            color: theme.palette.warning.main,
            to: path.AdminPosts,
        },
        {
            title: t('admin.dashboard.manageUsers', 'إدارة المستخدمين'),
            description: t(
                'admin.dashboard.manageUsersDescription',
                'إدارة الحسابات والصلاحيات.',
            ),
            icon: <Groups />,
            color: theme.palette.primary.main,
            to: path.AdminUsers,
        },
        {
            title: t('admin.dashboard.reviewReports', 'مراجعة البلاغات'),
            description: t(
                'admin.dashboard.reviewReportsDescription',
                'تابع البلاغات المرسلة من المستخدمين.',
            ),
            icon: <Report />,
            color: theme.palette.error.main,
            to: path.AdminReports,
        },
        {
            title: t('admin.dashboard.notifications', 'الإشعارات'),
            description: t(
                'admin.dashboard.notificationsDescription',
                'أرسل الإشعارات وتابع سجل الإرسال.',
            ),
            icon: <Campaign />,
            color: theme.palette.success.main,
            to: path.AdminNotifications,
        },
    ];

    const isBusy = loading || refreshing;
    const statusLabel = error
        ? t('admin.dashboard.dataUpdateFailed', 'تعذر تحديث البيانات')
        : isBusy
          ? t('admin.dashboard.dataLoading', 'جارٍ تحميل البيانات')
          : t('admin.dashboard.dataUpdated', 'البيانات محدثة');
    const updatedAt = lastUpdated
        ? new Intl.DateTimeFormat(locale, {
              dateStyle: 'medium',
              timeStyle: 'short',
          }).format(lastUpdated)
        : null;

    return (
        <Box sx={{ width: '100%', maxWidth: 1600, mx: 'auto' }}>
            <Stack
                direction={{ xs: 'column', md: 'row' }}
                alignItems={{ xs: 'stretch', md: 'center' }}
                justifyContent='space-between'
                spacing={2.5}
                sx={{
                    mb: 3,
                    p: { xs: 2.5, md: 3.5 },
                    borderRadius: { xs: '28px', md: '36px' },
                    border: `1px solid ${alpha('#B8860B', 0.28)}`,
                    boxShadow: '0 32px 72px -42px rgba(60,58,56,.68)',
                    background: `linear-gradient(120deg, ${alpha(
                        theme.palette.primary.main,
                        theme.palette.mode === 'dark' ? 0.16 : 0.08,
                    )}, ${alpha(theme.palette.info.main, 0.04)})`,
                }}
            >
                <Box>
                    <Chip
                        label={t('admin.dashboard.overview', 'نظرة عامة')}
                        size='small'
                        variant='outlined'
                        color='primary'
                        sx={{ mb: 1.25, fontWeight: 700 }}
                    />
                    <Typography
                        component='h1'
                        variant='h4'
                        fontWeight={800}
                        sx={{ mb: 0.75 }}
                    >
                        {t('admin.dashboard.title', 'لوحة الإدارة')}
                    </Typography>
                    <Typography
                        color='text.secondary'
                        sx={{ maxWidth: 700, lineHeight: 1.7 }}
                    >
                        {t(
                            'admin.dashboard.description',
                            'تابع نشاط صفقة وأدر المستخدمين والإعلانات من مكان واحد.',
                        )}
                    </Typography>
                </Box>

                <Stack
                    direction={{ xs: 'column', sm: 'row' }}
                    alignItems={{ xs: 'stretch', sm: 'center' }}
                    spacing={1.5}
                >
                    <Stack spacing={0.75} alignItems={{ xs: 'flex-start', sm: 'flex-end' }}>
                        <Chip
                            icon={
                                error ? (
                                    <ErrorOutline />
                                ) : isBusy ? (
                                    <CircularProgress size={14} />
                                ) : (
                                    <CheckCircleOutline />
                                )
                            }
                            label={statusLabel}
                            size='small'
                            color={error ? 'error' : isBusy ? 'default' : 'success'}
                            variant='outlined'
                        />
                        {updatedAt && (
                            <Typography
                                variant='caption'
                                color='text.secondary'
                                sx={{ whiteSpace: 'nowrap' }}
                            >
                                {t('admin.dashboard.lastUpdated', 'آخر تحديث')}:{' '}
                                {updatedAt}
                            </Typography>
                        )}
                    </Stack>
                    <Button
                        variant='contained'
                        startIcon={
                            refreshing ? (
                                <CircularProgress size={17} color='inherit' />
                            ) : (
                                <Refresh />
                            )
                        }
                        onClick={() => void handleRefresh()}
                        disabled={isBusy}
                        sx={{ minHeight: 42, px: 2.25, whiteSpace: 'nowrap' }}
                    >
                        {t('admin.dashboard.refresh', 'تحديث البيانات')}
                    </Button>
                </Stack>
            </Stack>

            {error && (
                <Alert
                    severity='error'
                    sx={{ mb: 3, borderRadius: 2.5 }}
                    action={
                        <Button
                            color='inherit'
                            size='small'
                            onClick={() => void handleRefresh()}
                            disabled={isBusy}
                        >
                            {t('admin.dashboard.retry', 'إعادة المحاولة')}
                        </Button>
                    }
                >
                    {hasData
                        ? t(
                              'admin.dashboard.refreshFailed',
                              'تعذر تحديث البيانات. الأرقام المعروضة من آخر تحديث ناجح.',
                          )
                        : t(
                              'admin.dashboard.loadFailed',
                              'تعذر تحميل بيانات لوحة التحكم.',
                          )}
                </Alert>
            )}

            <Grid container spacing={2} sx={{ mb: 3.5 }}>
                {cards.map((card, index) => (
                    <Grid
                        key={card.title}
                        size={{ xs: 12, sm: 6, xl: 3 }}
                    >
                        <motion.div
                            variants={cardVariants}
                            initial='hidden'
                            animate='visible'
                            transition={{ duration: 0.3, delay: index * 0.05 }}
                            style={{ height: '100%' }}
                        >
                            <Card
                                elevation={0}
                                sx={{
                                    position: 'relative',
                                    height: '100%',
                                    overflow: 'hidden',
                                    borderRadius: '28px 28px 28px 10px',
                                    border: `1px solid ${alpha(card.color, 0.2)}`,
                                    background: `linear-gradient(150deg, ${alpha(card.color, 0.1)}, transparent 58%), ${theme.palette.background.paper}`,
                                    boxShadow: `0 24px 52px -38px ${alpha(card.color, 0.8)}`,
                                    transition:
                                        'transform .22s ease, box-shadow .22s ease, border-color .22s ease',
                                    '&:hover': {
                                        transform: 'translateY(-3px)',
                                        borderColor: alpha(card.color, 0.55),
                                        boxShadow: theme.shadows[3],
                                    },
                                }}
                            >
                                <Box
                                    aria-hidden='true'
                                    sx={{
                                        position: 'absolute',
                                        insetInlineStart: 0,
                                        top: 0,
                                        bottom: 0,
                                        width: 4,
                                        bgcolor: card.color,
                                    }}
                                />
                                <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
                                    <Stack
                                        direction='row'
                                        alignItems='flex-start'
                                        justifyContent='space-between'
                                        spacing={2}
                                    >
                                        <Box sx={{ minWidth: 0 }}>
                                            <Typography
                                                variant='body2'
                                                color='text.secondary'
                                                sx={{ mb: 1.25 }}
                                            >
                                                {card.title}
                                            </Typography>
                                            {loading && !hasData ? (
                                                <Skeleton
                                                    variant='text'
                                                    width={110}
                                                    height={42}
                                                />
                                            ) : (
                                                <Typography
                                                    variant='h4'
                                                    component='div'
                                                    fontWeight={800}
                                                    sx={{
                                                        fontVariantNumeric:
                                                            'tabular-nums',
                                                    }}
                                                >
                                                    {card.value}
                                                </Typography>
                                            )}
                                        </Box>
                                        <Box
                                            sx={{
                                                width: 48,
                                                height: 48,
                                                flexShrink: 0,
                                                borderRadius: '17px 17px 17px 6px',
                                                display: 'grid',
                                                placeItems: 'center',
                                                color: card.color,
                                                bgcolor: alpha(card.color, 0.12),
                                                '& svg': { fontSize: 24 },
                                            }}
                                        >
                                            {card.icon}
                                        </Box>
                                    </Stack>
                                    <Typography
                                        variant='caption'
                                        color='text.secondary'
                                        display='block'
                                        sx={{ mt: 1.5 }}
                                    >
                                        {card.subtitle}
                                    </Typography>
                                    {typeof card.progress === 'number' && (
                                        <LinearProgress
                                            variant='determinate'
                                            value={card.progress}
                                            color='warning'
                                            sx={{
                                                mt: 1.5,
                                                height: 5,
                                                borderRadius: 10,
                                            }}
                                        />
                                    )}
                                </CardContent>
                            </Card>
                        </motion.div>
                    </Grid>
                ))}
            </Grid>

            <Card
                elevation={0}
                sx={{
                    mb: 3.5,
                    borderRadius: '30px 30px 30px 11px',
                    border: `1px solid ${alpha('#B8860B', 0.2)}`,
                    boxShadow: '0 28px 64px -44px rgba(60,58,56,.64)',
                }}
            >
                <CardContent sx={{ p: { xs: 2, md: 3 }, '&:last-child': { pb: { xs: 2, md: 3 } } }}>
                    <Stack spacing={0.5} sx={{ mb: 2.5 }}>
                        <Typography variant='h6' fontWeight={800}>
                            {t('admin.dashboard.quickActions', 'إجراءات سريعة')}
                        </Typography>
                        <Typography variant='body2' color='text.secondary'>
                            {t(
                                'admin.dashboard.quickActionsDescription',
                                'انتقل مباشرة إلى المهام الإدارية الأكثر استخدامًا.',
                            )}
                        </Typography>
                    </Stack>
                    <Grid container spacing={1.5}>
                        {quickActions.map((action) => (
                            <Grid
                                key={action.to}
                                size={{ xs: 12, sm: 6, xl: 3 }}
                            >
                                <ButtonBase
                                    component={RouterLink}
                                    to={action.to}
                                    sx={{
                                        width: '100%',
                                        height: '100%',
                                        p: 2,
                                        border: `1px solid ${theme.palette.divider}`,
                                        borderRadius: '22px 22px 22px 8px',
                                        textAlign: 'start',
                                        transition:
                                            'transform .2s ease, border-color .2s ease, background-color .2s ease',
                                        '&:hover': {
                                            transform: 'translateY(-2px)',
                                            borderColor: alpha(action.color, 0.6),
                                            bgcolor: alpha(action.color, 0.04),
                                        },
                                        '&:focus-visible': {
                                            outline: `2px solid ${action.color}`,
                                            outlineOffset: 2,
                                        },
                                    }}
                                >
                                    <Stack
                                        direction='row'
                                        alignItems='center'
                                        spacing={1.5}
                                        sx={{ width: '100%' }}
                                    >
                                        <Box
                                            sx={{
                                                width: 44,
                                                height: 44,
                                                flexShrink: 0,
                                                borderRadius: '17px 17px 17px 6px',
                                                display: 'grid',
                                                placeItems: 'center',
                                                color: action.color,
                                                bgcolor: alpha(action.color, 0.12),
                                            }}
                                        >
                                            {action.icon}
                                        </Box>
                                        <Box sx={{ minWidth: 0, flex: 1 }}>
                                            <Typography fontWeight={700}>
                                                {action.title}
                                            </Typography>
                                            <Typography
                                                variant='body2'
                                                color='text.secondary'
                                                sx={{ mt: 0.4, lineHeight: 1.5 }}
                                            >
                                                {action.description}
                                            </Typography>
                                        </Box>
                                        <ArrowOutward
                                            aria-hidden='true'
                                            sx={{
                                                flexShrink: 0,
                                                fontSize: 18,
                                                color: 'text.secondary',
                                            }}
                                        />
                                    </Stack>
                                </ButtonBase>
                            </Grid>
                        ))}
                    </Grid>
                </CardContent>
            </Card>

            <Grid container spacing={2.5}>
                <Grid size={{ xs: 12, lg: 7 }}>
                    <Card
                        elevation={0}
                        sx={{
                            height: '100%',
                            border: `1px solid ${theme.palette.divider}`,
                            borderRadius: 3.5,
                        }}
                    >
                        <CardContent sx={{ p: { xs: 2, md: 3 } }}>
                            <Typography variant='h6' fontWeight={800}>
                                {t('admin.dashboard.productsTrend', 'نشاط الإعلانات')}
                            </Typography>
                            <Typography
                                variant='body2'
                                color='text.secondary'
                                sx={{ mb: 2 }}
                            >
                                {t(
                                    'admin.dashboard.productsTrendDescription',
                                    'عدد الإعلانات المنشورة خلال آخر 7 أيام.',
                                )}
                            </Typography>
                            {loading && !hasData ? (
                                <Skeleton
                                    variant='rounded'
                                    height={260}
                                    sx={{ borderRadius: 2 }}
                                />
                            ) : !hasData && error ? (
                                <EmptyChartState
                                    message={t(
                                        'admin.dashboard.noData',
                                        'ستظهر البيانات هنا بعد نجاح المزامنة.',
                                    )}
                                />
                            ) : statistics.totalProducts > 0 ? (
                                <ProductsTrendChart
                                    data={statistics.productsByDate}
                                    locale={locale}
                                    formatNumber={formatNumber}
                                />
                            ) : (
                                <EmptyChartState
                                    message={t(
                                        'admin.dashboard.noProducts',
                                        'لا توجد إعلانات لعرض النشاط بعد.',
                                    )}
                                />
                            )}
                        </CardContent>
                    </Card>
                </Grid>
                <Grid size={{ xs: 12, lg: 5 }}>
                    <Card
                        elevation={0}
                        sx={{
                            height: '100%',
                            border: `1px solid ${theme.palette.divider}`,
                            borderRadius: 3.5,
                        }}
                    >
                        <CardContent sx={{ p: { xs: 2, md: 3 } }}>
                            <Typography variant='h6' fontWeight={800}>
                                {t(
                                    'admin.dashboard.categoryBreakdown',
                                    'توزيع الإعلانات',
                                )}
                            </Typography>
                            <Typography
                                variant='body2'
                                color='text.secondary'
                                sx={{ mb: 1 }}
                            >
                                {t(
                                    'admin.dashboard.categoryBreakdownDescription',
                                    'الفئات الأكثر نشاطًا على المنصة.',
                                )}
                            </Typography>
                            {loading && !hasData ? (
                                <Skeleton
                                    variant='rounded'
                                    height={300}
                                    sx={{ borderRadius: 2 }}
                                />
                            ) : !hasData && error ? (
                                <EmptyChartState
                                    message={t(
                                        'admin.dashboard.noData',
                                        'ستظهر البيانات هنا بعد نجاح المزامنة.',
                                    )}
                                />
                            ) : statistics.productsByCategory.length > 0 ? (
                                <CategoryBreakdown
                                    data={statistics.productsByCategory}
                                    formatNumber={formatNumber}
                                    translateCategory={(category) =>
                                        t(
                                            `categories.${category}.heading`,
                                            getCategoryName(category),
                                        )
                                    }
                                />
                            ) : (
                                <EmptyChartState
                                    message={t(
                                        'admin.dashboard.noProducts',
                                        'لا توجد إعلانات لعرض النشاط بعد.',
                                    )}
                                />
                            )}
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>
        </Box>
    );
};

const EmptyChartState = ({ message }: { message: string }) => (
    <Box
        sx={{
            minHeight: 260,
            display: 'grid',
            placeItems: 'center',
            px: 2,
            textAlign: 'center',
        }}
    >
        <Typography color='text.secondary'>{message}</Typography>
    </Box>
);

interface ProductsTrendChartProps {
    data: ProductByDate[];
    locale: string;
    formatNumber: (value: number, maximumFractionDigits?: number) => string;
}

const ProductsTrendChart = ({
    data,
    locale,
    formatNumber,
}: ProductsTrendChartProps) => {
    const theme = useTheme();
    const { t } = useTranslation();
    const maxCount = Math.max(...data.map((item) => item.count), 1);

    return (
        <Box
            role='group'
            aria-label={t(
                'admin.dashboard.productsTrendDescription',
                'عدد الإعلانات المنشورة خلال آخر 7 أيام.',
            )}
            sx={{
                height: 270,
                pt: 2,
                backgroundImage: `linear-gradient(to bottom, transparent calc(25% - 1px), ${theme.palette.divider} 25%, transparent calc(25% + 1px))`,
                backgroundSize: '100% 25%',
                backgroundRepeat: 'repeat-y',
            }}
        >
            <Stack
                direction='row'
                alignItems='stretch'
                spacing={{ xs: 0.75, sm: 1.5 }}
                sx={{ height: '100%' }}
            >
                {data.map((item) => {
                    const date = new Date(`${item.date}T00:00:00`);
                    const dayLabel = date.toLocaleDateString(locale, {
                        weekday: 'short',
                    });
                    const barHeight = item.count
                        ? Math.max((item.count / maxCount) * 100, 4)
                        : 0;

                    return (
                        <Stack
                            key={item.date}
                            alignItems='center'
                            sx={{ flex: 1, minWidth: 0, height: '100%' }}
                        >
                            <Typography
                                variant='caption'
                                color='text.secondary'
                                sx={{ minHeight: 22 }}
                            >
                                {formatNumber(item.count)}
                            </Typography>
                            <Box
                                sx={{
                                    width: '100%',
                                    flex: 1,
                                    display: 'flex',
                                    alignItems: 'flex-end',
                                    justifyContent: 'center',
                                }}
                            >
                                <Box
                                    title={`${dayLabel}: ${formatNumber(item.count)}`}
                                    sx={{
                                        width: 'min(34px, 72%)',
                                        height: `${barHeight}%`,
                                        minHeight: item.count ? 6 : 2,
                                        borderRadius: '10px 10px 3px 3px',
                                        background: 'linear-gradient(180deg, #D9A62E, #B8860B 55%, #8B4513)',
                                        boxShadow: '0 10px 20px -12px rgba(139,69,19,.8)',
                                        opacity: item.count ? 1 : 0.16,
                                        transition: 'height .25s ease',
                                    }}
                                />
                            </Box>
                            <Typography
                                variant='caption'
                                color='text.secondary'
                                noWrap
                                sx={{ minHeight: 22, maxWidth: '100%' }}
                            >
                                {dayLabel}
                            </Typography>
                        </Stack>
                    );
                })}
            </Stack>
        </Box>
    );
};

interface CategoryBreakdownProps {
    data: CategoryStats[];
    formatNumber: (value: number, maximumFractionDigits?: number) => string;
    translateCategory: (category: string) => string;
}

const CategoryBreakdown = ({
    data,
    formatNumber,
    translateCategory,
}: CategoryBreakdownProps) => (
    <Stack spacing={2.25} sx={{ py: 1, minHeight: 270 }}>
        {data.slice(0, 5).map((category, index) => {
            const color = CHART_COLORS[index % CHART_COLORS.length];

            return (
                <Box key={category.category}>
                    <Stack
                        direction='row'
                        alignItems='center'
                        justifyContent='space-between'
                        spacing={1}
                        sx={{ mb: 0.75 }}
                    >
                        <Typography
                            variant='body2'
                            fontWeight={700}
                            noWrap
                            sx={{ minWidth: 0 }}
                        >
                            {translateCategory(category.category)}
                        </Typography>
                        <Typography
                            variant='caption'
                            color='text.secondary'
                            sx={{ flexShrink: 0 }}
                        >
                            {formatNumber(category.count)} ·{' '}
                            {formatNumber(category.percentage, 1)}%
                        </Typography>
                    </Stack>
                    <LinearProgress
                        variant='determinate'
                        value={category.percentage}
                        sx={{
                            height: 8,
                            borderRadius: 10,
                            bgcolor: alpha(color, 0.12),
                            '& .MuiLinearProgress-bar': {
                                borderRadius: 10,
                                bgcolor: color,
                            },
                        }}
                    />
                </Box>
            );
        })}
    </Stack>
);

export default AdminDashboard;
