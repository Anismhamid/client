// components/home/HeroSection.tsx
import { Box, Button, Stack, Typography, alpha } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import VerifiedIcon from '@mui/icons-material/Verified';
import SupportAgentOutlinedIcon from '@mui/icons-material/SupportAgentOutlined';
import HandshakeOutlinedIcon from '@mui/icons-material/HandshakeOutlined';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import {
    ArticleOutlined,
    NotificationsActiveOutlined,
    Search,
    WorkOutlineOutlined,
} from '@mui/icons-material';
import { m } from 'framer-motion';
import { useLocation, useNavigate, Link as RouterLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useEffect } from 'react';
import { useUser } from '../../../hooks/useUSer';
import handleRTL from '../../../locales/handleRTL';
import { path } from '../../../routes/routes';
import SealBadge from './SealBadge';
import AISearch from '../../../atoms/AISearch';
import { BRAND } from '../../navbar/theme/brand';

interface HeroSectionProps {
    onAddProduct: () => void;
}

const GOLD_LIGHT = '#f5d48a';

const TRUST_ITEMS = [
    {
        icon: SupportAgentOutlinedIcon,
        key: 'common.trust.support',
        fallback: 'دعم ٢٤/٧',
    },
    {
        icon: HandshakeOutlinedIcon,
        key: 'common.trust.verifiedDeals',
        fallback: 'صفقات موثوقة',
    },
];

const QUICK_LINKS = [
    {
        to: '/jobs',
        icon: WorkOutlineOutlined,
        key: 'common.tabs.jobs',
        fallback: 'الوظائف',
    },
    {
        to: '/blog',
        icon: ArticleOutlined,
        key: 'common.tabs.blog',
        fallback: 'مقالات',
    },
    {
        to: '/saved-searches',
        icon: NotificationsActiveOutlined,
        key: 'common.tabs.mySmartSearch',
        requiresLogin: true,
        fallback: 'تنبيهاتي',
    },
];

const fadeUp = (delay = 0) => ({
    initial: { opacity: 0, y: 14 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.5, delay },
});

const HeroSection = ({ onAddProduct }: HeroSectionProps) => {
    const { isLoggedIn } = useUser();
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { pathname } = useLocation();
    const direction = handleRTL();
    const rtl = direction === 'rtl';

    useEffect(() => {
        window.scrollTo({ top: 0, behavior: 'instant' });
    }, [pathname]);

    const handleAddClick = () => {
        if (isLoggedIn) onAddProduct();
        else navigate(path.Login, { state: { from: path.Home } });
    };

    const arrowSx = {
        fontSize: 16,
        transform: rtl ? 'scaleX(-1)' : 'none',
    };

    return (
        <Box
            id='hero-section'
            dir={direction}
            sx={{
                position: 'relative',
                overflow: 'hidden',
                borderBottom: '1px solid',
                borderColor: alpha('#fff', 0.12),
                background: (theme) => `
                    radial-gradient(ellipse at ${rtl ? '82% 0%' : '18% 0%'}, ${alpha(BRAND.gold, theme.palette.mode === 'dark' ? 0.22 : 0.28)} 0%, transparent 38%),
                    linear-gradient(125deg, #15191c 0%, #211b13 58%, #382516 100%)
                `,
                py: { xs: 4, sm: 6, md: 8 },
                px: { xs: 2, sm: 3, md: 4 },
            }}
        >
            {/* Ledger texture */}
            <Box
                sx={{
                    position: 'absolute',
                    inset: 0,
                    backgroundImage: BRAND.ledgerLines(0.05, 30),
                    maskImage:
                        'radial-gradient(ellipse 80% 60% at 50% 40%, black 0%, transparent 85%)',
                    WebkitMaskImage:
                        'radial-gradient(ellipse 80% 60% at 50% 40%, black 0%, transparent 85%)',
                    pointerEvents: 'none',
                }}
            />

            {/* Single warm glow on the title side */}
            <Box
                sx={{
                    position: 'absolute',
                    top: { xs: '5%', md: '15%' },
                    [rtl ? 'right' : 'left']: { xs: '-25%', md: '-5%' },
                    width: { xs: 340, md: 560 },
                    height: { xs: 340, md: 560 },
                    borderRadius: '50%',
                    background:
                        'radial-gradient(circle, rgba(184,134,11,0.18) 0%, transparent 65%)',
                    filter: 'blur(30px)',
                    pointerEvents: 'none',
                }}
            />

            {/* ── Main split grid ──────────────────────────────── */}
            <Box
                sx={{
                    position: 'relative',
                    zIndex: 1,
                    maxWidth: 1160,
                    mx: 'auto',
                    display: 'grid',
                    gridTemplateColumns: {
                        xs: 'minmax(0, 1fr)',
                        lg: 'minmax(0, 1.1fr) minmax(0, 0.9fr)',
                    },
                    gap: { xs: 3.5, sm: 4.5, lg: 7 },
                    alignItems: 'center',
                }}
            >
                {/* ── Copy column ─────────────────────────────── */}
                <Box
                    sx={{
                        minWidth: 0,
                        textAlign: { xs: 'center', lg: rtl ? 'right' : 'left' },
                    }}
                >
                    {/* Eyebrow: site name */}
                    <m.div {...fadeUp(0)}>
                        <Box
                            sx={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 1,
                                px: 1.5,
                                py: 0.75,
                                mb: { xs: 2, sm: 3 },
                                border: '1px solid rgba(255,255,255,0.2)',
                                borderRadius: '999px',
                                bgcolor: 'rgba(255,255,255,0.08)',
                                backdropFilter: 'blur(6px)',
                            }}
                        >
                            <SealBadge size={20} rotate={-8}>
                                <VerifiedIcon sx={{ fontSize: 12 }} />
                            </SealBadge>
                            <Typography
                                variant='caption'
                                sx={{
                                    color: GOLD_LIGHT,
                                    fontWeight: 700,
                                    letterSpacing: 0.5,
                                    fontSize: '0.78rem',
                                }}
                            >
                                {t('webPageName')} ·{' '}
                                {t('TrustedOnlineMarketplace')}
                            </Typography>
                        </Box>
                    </m.div>

                    {/* Value headline */}
                    <m.div {...fadeUp(0.08)}>
                        <Typography
                            component='h1'
                            sx={{
                                fontWeight: 900,
                                fontSize: {
                                    xs: '2.2rem',
                                    sm: '2.8rem',
                                    md: 'clamp(3rem, 4.4vw, 3.9rem)',
                                },
                                lineHeight: 1.2,
                                mb: { xs: 1.5, sm: 2 },
                                color: 'common.white',
                                maxWidth: 640,
                                mx: { xs: 'auto', lg: 0 },
                            }}
                        >
                            {t(
                                'hero.title',
                                'بيع واشتري بثقة، وخلّص صفقتك بسرعة',
                            )}
                        </Typography>
                    </m.div>

                    {/* Description */}
                    <m.div {...fadeUp(0.14)}>
                        <Typography
                            variant='body1'
                            sx={{
                                color: 'rgba(255,255,255,0.76)',
                                fontSize: { xs: '1rem', md: '1.1rem' },
                                lineHeight: 1.8,
                                mb: { xs: 3, sm: 4 },
                                maxWidth: 500,
                                mx: { xs: 'auto', lg: 0 },
                            }}
                        >
                            {t('bestOffers')}
                        </Typography>
                    </m.div>

                    {/* CTAs: one primary, one secondary */}
                    <m.div {...fadeUp(0.2)}>
                        <Stack
                            direction={{ xs: 'column', sm: 'row' }}
                            spacing={1.5}
                            justifyContent={{ xs: 'center', lg: 'flex-start' }}
                            sx={{ mb: { xs: 3, sm: 3.5 } }}
                        >
                            <Button
                                variant='contained'
                                size='large'
                                aria-label={t('create-post')}
                                title={t('create-post')}
                                startIcon={<AddIcon />}
                                onClick={handleAddClick}
                                sx={{
                                    px: 3.5,
                                    py: 1.4,
                                    borderRadius: '12px',
                                    fontWeight: 700,
                                    fontSize: '0.95rem',
                                    background: BRAND.gradient,
                                    boxShadow: `0 12px 28px -12px ${BRAND.ledger(0.6)}`,
                                    '&:hover': {
                                        boxShadow: `0 16px 32px -12px ${BRAND.ledger(0.7)}`,
                                        background: BRAND.gradient,
                                        filter: 'brightness(1.06)',
                                    },
                                }}
                            >
                                {t('create-post')}
                            </Button>
                            <Button
                                variant='outlined'
                                size='large'
                                aria-label={t('browse-posts') || 'تصفح المنتجات'}
                                title={t('browse-posts') || 'تصفح المنتجات'}
                                endIcon={<ArrowForwardRoundedIcon sx={arrowSx} />}
                                onClick={() =>
                                    document
                                        .getElementById('products-section')
                                        ?.scrollIntoView({ behavior: 'smooth' })
                                }
                                sx={{
                                    px: 3.5,
                                    py: 1.4,
                                    borderRadius: '12px',
                                    fontWeight: 600,
                                    fontSize: '0.95rem',
                                    borderWidth: '1.5px',
                                    borderColor: 'rgba(255,255,255,0.38)',
                                    color: 'common.white',
                                    '&:hover': {
                                        borderWidth: '1.5px',
                                        borderColor: GOLD_LIGHT,
                                        color: '#ffe9aa',
                                        bgcolor: 'rgba(255,255,255,0.08)',
                                    },
                                }}
                            >
                                {t('browse-posts') || 'تصفح المنتجات'}
                            </Button>
                        </Stack>
                    </m.div>

                    {/* Trust row */}
                    <m.div {...fadeUp(0.26)}>
                        <Stack
                            direction='row'
                            flexWrap='wrap'
                            rowGap={1}
                            columnGap={2.5}
                            justifyContent={{ xs: 'center', lg: 'flex-start' }}
                        >
                            {TRUST_ITEMS.map(({ icon: Icon, key, fallback }) => (
                                <Box
                                    key={key}
                                    sx={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 0.75,
                                        color: 'rgba(255,255,255,0.7)',
                                    }}
                                >
                                    <Icon
                                        sx={{ fontSize: 17, color: GOLD_LIGHT }}
                                    />
                                    <Typography
                                        variant='caption'
                                        sx={{
                                            fontWeight: 600,
                                            fontSize: '0.78rem',
                                        }}
                                    >
                                        {t(key, fallback)}
                                    </Typography>
                                </Box>
                            ))}
                        </Stack>
                    </m.div>
                </Box>

                {/* ── Search card: AISearch is the hero ───────── */}
                <m.div
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.2 }}
                >
                    <Box
                        sx={{
                            minWidth: 0,
                            position: 'relative',
                            borderRadius: { xs: '20px', md: '26px' },
                            p: { xs: 2.5, md: 3.5 },
                            bgcolor: (theme) =>
                                theme.palette.mode === 'dark'
                                    ? '#1b1a17'
                                    : '#fffdf8',
                            border: '1px solid rgba(255,255,255,0.55)',
                            boxShadow:
                                '0 28px 80px -30px rgba(0,0,0,0.58), 0 0 0 1px rgba(255,255,255,0.08)',
                            overflow: 'hidden',
                            '&::before': {
                                content: '""',
                                position: 'absolute',
                                top: 0,
                                insetInlineStart: 0,
                                insetInlineEnd: 0,
                                height: 5,
                                background:
                                    'linear-gradient(90deg, #f3cb70 0%, #b8860b 46%, #8b4513 100%)',
                            },
                        }}
                    >
                        <Typography
                            sx={{
                                fontWeight: 800,
                                fontSize: { xs: '1.05rem', md: '1.15rem' },
                                mb: 2,
                                color: 'text.primary',
                            }}
                        >
                            {t('hero.searchTitle', 'شو بدك تدور عليه؟')}
                        </Typography>

                        <AISearch />

                        <Button
                            component={RouterLink}
                            to={path.smartSearch}
                            size='small'
                            startIcon={<Search sx={{ fontSize: 18 }} />}
                            endIcon={<ArrowForwardRoundedIcon sx={arrowSx} />}
                            sx={{
                                mt: 2,
                                px: 0.5,
                                fontWeight: 700,
                                fontSize: '0.85rem',
                                color: BRAND.gold,
                                '&:hover': {
                                    bgcolor: alpha(BRAND.gold, 0.08),
                                },
                            }}
                        >
                            {t('hero.smartSearch', 'البحث الذكي')}
                        </Button>
                    </Box>
                </m.div>
            </Box>

            {/* ── Quick links strip ──────────────────────────── */}
            <Stack
                direction='row'
                flexWrap='wrap'
                justifyContent='center'
                rowGap={0.5}
                columnGap={{ xs: 0.5, sm: 2 }}
                sx={{
                    position: 'relative',
                    zIndex: 1,
                    maxWidth: 1160,
                    mx: 'auto',
                    mt: { xs: 4, md: 5 },
                    pt: { xs: 2, md: 2.5 },
                    borderTop: `1px solid ${alpha('#fff', 0.12)}`,
                }}
            >
                {QUICK_LINKS.map(
                    ({ to, icon: Icon, key, fallback, requiresLogin }) => {
                        const locked = Boolean(requiresLogin && !isLoggedIn);
                        return (
                            <Button
                                key={to}
                                component={RouterLink}
                                to={locked ? path.Login : to}
                                state={locked ? { from: to } : undefined}
                                size='small'
                                startIcon={<Icon sx={{ fontSize: 18 }} />}
                                sx={{
                                    fontWeight: 600,
                                    fontSize: '0.85rem',
                                    whiteSpace: 'nowrap',
                                    color: 'rgba(255,255,255,0.78)',
                                    '&:hover': {
                                        color: GOLD_LIGHT,
                                        bgcolor: 'rgba(255,255,255,0.06)',
                                    },
                                }}
                            >
                                {t(key, fallback)}
                            </Button>
                        );
                    },
                )}
            </Stack>
        </Box>
    );
};

export default HeroSection;