// components/home/HeroSection.tsx
import { Box, Button, ButtonBase, Stack, Typography, alpha, useTheme } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import ApartmentOutlinedIcon from '@mui/icons-material/ApartmentOutlined';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import ChairOutlinedIcon from '@mui/icons-material/ChairOutlined';
import ChatBubbleOutlineRoundedIcon from '@mui/icons-material/ChatBubbleOutlineRounded';
import DirectionsCarOutlinedIcon from '@mui/icons-material/DirectionsCarOutlined';
import HandymanOutlinedIcon from '@mui/icons-material/HandymanOutlined';
import LocalOfferOutlinedIcon from '@mui/icons-material/LocalOfferOutlined';
import LocationOnRoundedIcon from '@mui/icons-material/LocationOnRounded';
import CampaignOutlinedIcon from '@mui/icons-material/CampaignOutlined';
import NotificationsActiveOutlinedIcon from '@mui/icons-material/NotificationsActiveOutlined';
import PhoneIphoneOutlinedIcon from '@mui/icons-material/PhoneIphoneOutlined';
import SearchIcon from '@mui/icons-material/Search';
import StarOutlineRoundedIcon from '@mui/icons-material/StarOutlineRounded';
import StorefrontOutlinedIcon from '@mui/icons-material/StorefrontOutlined';
import WorkOutlineOutlinedIcon from '@mui/icons-material/WorkOutlineOutlined';
import { ArticleOutlined } from '@mui/icons-material';
import { m } from 'framer-motion';
import { useLocation, useNavigate, Link as RouterLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useEffect } from 'react';
import { useUser } from '../../../hooks/useUSer';
import handleRTL from '../../../locales/handleRTL';
import { path, productsPathes } from '../../../routes/routes';
import AISearch from '../../../atoms/AISearch';
import { BRAND } from '../../navbar/theme/brand';

interface HeroSectionProps {
    onAddProduct: () => void;
}

const fadeUp = (delay = 0) => ({
    initial: { opacity: 0, y: 14 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.5, delay },
});

const CATEGORY_SHORTCUTS = [
    { to: productsPathes.cars, icon: DirectionsCarOutlinedIcon, key: 'categories.Cars.label', fallback: 'سيارات', bg: '#f7e7bd', color: '#8a6508' },
    { to: productsPathes.realEstate, icon: ApartmentOutlinedIcon, key: 'categories.RealEstate.label', fallback: 'عقارات', bg: '#dcead8', color: '#3f6b3a' },
    { to: '/category/Electronics/smartphones', icon: PhoneIphoneOutlinedIcon, key: 'hero.modern.phones', fallback: 'هواتف', bg: '#e4ddf5', color: '#5b4a8a' },
    { to: productsPathes.furniture, icon: ChairOutlinedIcon, key: 'categories.Furniture.label', fallback: 'أثاث', bg: '#f6ddc8', color: '#8a4b1f' },
    { to: path.jobs, icon: WorkOutlineOutlinedIcon, key: 'common.tabs.jobs', fallback: 'وظائف', bg: '#d9e8f5', color: '#315f86' },
    // No dedicated public shops route exists yet; featured ads is where
    // businesses promote their listings, so the shops tile lands there.
    { to: path.FeaturedAds, icon: StorefrontOutlinedIcon, key: 'hero.modern.shops', fallback: 'محلات', bg: '#f8d9dc', color: '#8a3a44' },
    { to: productsPathes.Services, icon: HandymanOutlinedIcon, key: 'categories.Services.label', fallback: 'خدمات', bg: '#d8eee7', color: '#2f6b5c' },
    { to: path.DiscountsAndOffers, icon: LocalOfferOutlinedIcon, key: 'hero.modern.offers', fallback: 'عروض', bg: '#fbe7b8', color: '#8a6508' },
];

const FLOATING_CARDS = [
    { to: productsPathes.cars, icon: DirectionsCarOutlinedIcon, key: 'categories.Cars.label', fallback: 'سيارات', top: '6%', insetInlineStart: '0%' },
    { to: productsPathes.realEstate, icon: ApartmentOutlinedIcon, key: 'categories.RealEstate.label', fallback: 'عقارات', top: '34%', insetInlineEnd: '0%' },
    { to: path.jobs, icon: WorkOutlineOutlinedIcon, key: 'common.tabs.jobs', fallback: 'وظائف', bottom: '8%', insetInlineStart: '4%' },
];

const HeroSection = ({ onAddProduct }: HeroSectionProps) => {
    const { isLoggedIn } = useUser();
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { pathname } = useLocation();
    const theme = useTheme();
    const dark = theme.palette.mode === 'dark';
    const direction = handleRTL();
    const rtl = direction === 'rtl';

    useEffect(() => {
        window.scrollTo({ top: 0, behavior: 'instant' });
    }, [pathname]);

    const handleAddClick = () => {
        if (isLoggedIn) onAddProduct();
        else navigate(path.Login, { state: { from: path.Home } });
    };

    const goProtected = (to: string) => {
        if (isLoggedIn) navigate(to);
        else navigate(path.Login, { state: { from: to } });
    };

    const scrollToListings = () =>
        document.getElementById('products-section')?.scrollIntoView({ behavior: 'smooth' });

    const arrowSx = { fontSize: 16, transform: rtl ? 'scaleX(-1)' : 'none' };
    const ink = dark ? '#fff8ea' : BRAND.brown;
    const muted = dark ? 'rgba(255,248,234,0.76)' : 'rgba(60,58,56,0.72)';

    const features = [
        {
            icon: CampaignOutlinedIcon,
            title: t('hero.modern.featureFree', { defaultValue: 'نشر مجاني' }),
            text: t('hero.modern.featureFreeText', { defaultValue: 'انشر إعلانك بدون أي تكلفة' }),
            onClick: handleAddClick,
        },
        {
            icon: ChatBubbleOutlineRoundedIcon,
            title: t('hero.modern.featureChat', { defaultValue: 'شات فوري' }),
            text: t('hero.modern.featureChatText', { defaultValue: 'تواصل مباشر مع المشترين والبائعين' }),
            onClick: () => goProtected(path.MessagesPage),
        },
        {
            icon: NotificationsActiveOutlinedIcon,
            title: t('hero.modern.featureAlerts', { defaultValue: 'تنبيهات بحث' }),
            text: t('hero.modern.featureAlertsText', { defaultValue: 'احصل على إشعار عند توفر ما تبحث عنه' }),
            onClick: () => goProtected(path.smartSearch),
        },
        {
            icon: StarOutlineRoundedIcon,
            title: t('hero.modern.featureRatings', { defaultValue: 'تقييمات بائعين' }),
            text: t('hero.modern.featureRatingsText', { defaultValue: 'تسوّق بثقة مع تقييمات حقيقية' }),
            onClick: scrollToListings,
        },
    ];

    return (
        <Box
            id='hero-section'
            dir={direction}
            sx={{
                position: 'relative',
                overflow: 'hidden',
                px: { xs: 1.5, sm: 3, md: 4 },
                pt: { xs: 2.5, sm: 4, md: 6 },
                pb: { xs: 3, md: 5 },
                background: dark
                    ? `radial-gradient(ellipse at ${rtl ? '85% 0%' : '15% 0%'}, ${alpha(BRAND.gold, 0.24)} 0%, transparent 42%), linear-gradient(140deg, #171310 0%, #241a10 60%, #33200f 100%)`
                    : `radial-gradient(ellipse at ${rtl ? '85% 0%' : '15% 0%'}, ${alpha(BRAND.gold, 0.2)} 0%, transparent 42%), radial-gradient(ellipse at ${rtl ? '5% 90%' : '95% 90%'}, ${alpha('#8B4513', 0.12)} 0%, transparent 45%), linear-gradient(140deg, #fffaf0 0%, #fdf1dc 58%, #f9e7c8 100%)`,
            }}
        >
            <Box sx={{ position: 'relative', zIndex: 1, maxWidth: 1180, mx: 'auto', minWidth: 0 }}>
                <Box
                    sx={{
                        display: 'grid',
                        gridTemplateColumns: { xs: 'minmax(0,1fr)', lg: 'minmax(0,1.08fr) minmax(0,0.92fr)' },
                        gap: { xs: 2.5, lg: 5 },
                        alignItems: 'center',
                    }}
                >
                    {/* Copy + search */}
                    <Box sx={{ minWidth: 0, textAlign: { xs: 'center', lg: rtl ? 'right' : 'left' } }}>
                        <m.div {...fadeUp(0)}>
                            <Box
                                sx={{
                                    display: 'inline-flex', alignItems: 'center', gap: 0.75,
                                    px: 1.75, py: 0.8, mb: { xs: 1.75, md: 2.5 },
                                    borderRadius: '999px',
                                    border: `1px solid ${alpha(BRAND.gold, dark ? 0.55 : 0.4)}`,
                                    bgcolor: dark ? 'rgba(255,255,255,0.07)' : 'rgba(255,255,255,0.72)',
                                    color: ink,
                                }}
                            >
                                <LocationOnRoundedIcon sx={{ fontSize: 17, color: BRAND.gold }} />
                                <Typography variant='caption' sx={{ fontWeight: 800, fontSize: '0.8rem' }}>
                                    {t('hero.modern.locationBadge', { defaultValue: 'أم الفحم والمنطقة | بيع، اشتري، واعثر على كل ما تحتاجه' })}
                                </Typography>
                            </Box>
                        </m.div>

                        <m.div {...fadeUp(0.06)}>
                            <Typography
                                component='h1'
                                sx={{
                                    fontWeight: 900, lineHeight: 1.18, color: ink,
                                    fontSize: { xs: '2.15rem', sm: '2.9rem', md: 'clamp(3.1rem, 4.6vw, 4.1rem)' },
                                    mb: 1.5,
                                }}
                            >
                                {t('hero.modern.titleLine1', { defaultValue: 'صفقتك القريبة' })}
                                <Box component='span' sx={{ display: 'block', color: BRAND.gold }}>
                                    {t('hero.modern.titleLine2', { defaultValue: 'تبدأ من هنا' })}
                                </Box>
                            </Typography>
                        </m.div>

                        <m.div {...fadeUp(0.12)}>
                            <Typography sx={{ color: muted, fontSize: { xs: '1rem', md: '1.12rem' }, lineHeight: 1.85, maxWidth: 560, mx: { xs: 'auto', lg: 0 }, mb: { xs: 2.25, md: 3 } }}>
                                {t('hero.modern.subtitle', { defaultValue: 'انشر إعلانك مجانًا 100٪، تحكّم ببوستاتك، وتواصل مع المشترين عن طريق صفقة.' })}
                            </Typography>
                        </m.div>

                        {/* Prominent search card */}
                        <m.div {...fadeUp(0.18)}>
                            <Box
                                sx={{
                                    borderRadius: '22px',
                                    p: { xs: 1.25, sm: 1.75 },
                                    bgcolor: dark ? 'rgba(27,24,20,0.92)' : 'rgba(255,255,255,0.94)',
                                    border: `1px solid ${alpha(BRAND.gold, dark ? 0.35 : 0.28)}`,
                                    boxShadow: `0 24px 55px -28px ${alpha('#8B4513', dark ? 0.8 : 0.45)}`,
                                    textAlign: rtl ? 'right' : 'left',
                                }}
                            >
                                <Typography sx={{ fontWeight: 800, color: ink, px: 1, pt: 0.5, fontSize: { xs: '0.98rem', md: '1.05rem' } }}>
                                    {t('hero.searchTitle', { defaultValue: 'شو بدك تدور عليه؟' })}
                                </Typography>
                                <AISearch />
                                <Stack direction='row' flexWrap='wrap' alignItems='center' gap={0.5} sx={{ px: 1, pb: 0.5 }}>
                                    <Button
                                        component={RouterLink}
                                        to={path.smartSearch}
                                        size='small'
                                        startIcon={<SearchIcon sx={{ fontSize: 17 }} />}
                                        endIcon={<ArrowForwardRoundedIcon sx={arrowSx} />}
                                        sx={{ fontWeight: 800, color: BRAND.gold, minHeight: 40, '&:hover': { bgcolor: alpha(BRAND.gold, 0.09) } }}
                                    >
                                        {t('hero.smartSearch', { defaultValue: 'البحث الذكي' })}
                                    </Button>
                                    <Button component={RouterLink} to={path.jobs} size='small' startIcon={<WorkOutlineOutlinedIcon sx={{ fontSize: 17 }} />} sx={{ fontWeight: 700, color: muted, minHeight: 40 }}>
                                        {t('common.tabs.jobs', { defaultValue: 'الوظائف' })}
                                    </Button>
                                    <Button component={RouterLink} to='/blog' size='small' startIcon={<ArticleOutlined sx={{ fontSize: 17 }} />} sx={{ fontWeight: 700, color: muted, minHeight: 40 }}>
                                        {t('common.tabs.blog', { defaultValue: 'مقالات' })}
                                    </Button>
                                </Stack>
                            </Box>
                        </m.div>

                        <m.div {...fadeUp(0.24)}>
                            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.25} justifyContent={{ xs: 'center', lg: 'flex-start' }} sx={{ mt: { xs: 2.25, md: 3 } }}>
                                <Button
                                    variant='contained' size='large'
                                    aria-label={t('hero.modern.publishFree', { defaultValue: 'انشر إعلانك مجانًا' })}
                                    startIcon={<AddIcon />}
                                    onClick={handleAddClick}
                                    sx={{
                                        minHeight: 52, px: 3.5, borderRadius: '999px', fontWeight: 900, fontSize: '1rem',
                                        background: BRAND.gradient, color: '#fff',
                                        boxShadow: `0 14px 30px -14px ${alpha('#8B4513', 0.75)}`,
                                        '&:hover': { background: BRAND.gradient, filter: 'brightness(1.07)' },
                                    }}
                                >
                                    {t('hero.modern.publishFree', { defaultValue: 'انشر إعلانك مجانًا' })}
                                </Button>
                                <Button
                                    variant='outlined' size='large'
                                    endIcon={<ArrowForwardRoundedIcon sx={arrowSx} />}
                                    onClick={scrollToListings}
                                    sx={{
                                        minHeight: 52, px: 3.25, borderRadius: '999px', fontWeight: 800, fontSize: '1rem',
                                        borderWidth: '1.5px', borderColor: alpha(BRAND.brown, dark ? 0.7 : 0.35), color: ink,
                                        bgcolor: dark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.55)',
                                        '&:hover': { borderWidth: '1.5px', borderColor: BRAND.gold, bgcolor: alpha(BRAND.gold, 0.1) },
                                    }}
                                >
                                    {t('browse-posts', { defaultValue: 'تصفح الإعلانات' })}
                                </Button>
                            </Stack>
                        </m.div>
                    </Box>

                    {/* Logo character visual */}
                    <m.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, delay: 0.15 }}>
                        <Box sx={{ position: 'relative', minHeight: { xs: 210, sm: 300, lg: 460 }, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', minWidth: 0 }}>
                            <Box
                                aria-hidden
                                sx={{
                                    position: 'absolute', bottom: '4%', width: { xs: 240, sm: 340, lg: 440 }, height: { xs: 240, sm: 340, lg: 440 },
                                    maxWidth: '92%', borderRadius: '50%',
                                    background: `radial-gradient(circle, ${alpha(BRAND.gold, dark ? 0.34 : 0.3)} 0%, ${alpha(BRAND.gold, 0.08)} 58%, transparent 72%)`,
                                    border: `1px solid ${alpha(BRAND.gold, 0.28)}`,
                                }}
                            />
                            <Box
                                component='img'
                                src='/d3.png'
                                alt={t('webPageName', { defaultValue: 'صفقة' })}
                                sx={{
                                    position: 'relative', zIndex: 1,
                                    height: { xs: 205, sm: 300, lg: 450 }, width: 'auto', maxWidth: '78%',
                                    objectFit: 'contain',
                                    filter: `drop-shadow(0 24px 28px ${alpha('#8B4513', 0.28)})`,
                                }}
                            />
                            <Box
                                sx={{
                                    position: 'absolute', zIndex: 2, top: { xs: '2%', lg: '8%' }, insetInlineEnd: { xs: '2%', lg: '4%' },
                                    width: { xs: 92, lg: 122 }, height: { xs: 92, lg: 122 }, borderRadius: '50%',
                                    display: 'grid', placeItems: 'center', textAlign: 'center', px: 1,
                                    background: BRAND.gradient, color: '#fff',
                                    border: '2px dashed rgba(255,255,255,0.75)', outline: `5px solid ${alpha(BRAND.gold, 0.22)}`,
                                    boxShadow: `0 18px 36px -16px ${alpha('#8B4513', 0.8)}`,
                                    transform: 'rotate(-6deg)',
                                }}
                            >
                                <Typography sx={{ fontWeight: 900, lineHeight: 1.25, fontSize: { xs: '0.95rem', lg: '1.15rem' } }}>
                                    {t('hero.modern.freeBadge', { defaultValue: 'مجاني 100٪' })}
                                </Typography>
                            </Box>
                            {FLOATING_CARDS.map(({ to, icon: Icon, key, fallback, ...pos }) => (
                                <ButtonBase
                                    key={to + fallback}
                                    component={RouterLink}
                                    to={to}
                                    aria-label={t(key, { defaultValue: fallback })}
                                    sx={{
                                        display: { xs: 'none', md: 'flex' },
                                        position: 'absolute', zIndex: 2, ...pos,
                                        alignItems: 'center', gap: 1, px: 1.75, py: 1.1, minHeight: 48,
                                        borderRadius: '16px', fontWeight: 900, color: ink,
                                        bgcolor: dark ? 'rgba(34,29,24,0.94)' : 'rgba(255,255,255,0.94)',
                                        border: `1px solid ${alpha(BRAND.gold, 0.3)}`,
                                        boxShadow: `0 16px 34px -18px ${alpha('#8B4513', 0.55)}`,
                                        transition: 'transform 180ms ease, box-shadow 180ms ease',
                                        '&:hover': { transform: 'translateY(-3px)' },
                                        '&.Mui-focusVisible': { outline: `3px solid ${BRAND.gold}`, outlineOffset: 3 },
                                    }}
                                >
                                    <Icon sx={{ color: BRAND.gold, fontSize: 24 }} />
                                    {t(key, { defaultValue: fallback })}
                                </ButtonBase>
                            ))}
                        </Box>
                    </m.div>
                </Box>

                {/* Category shortcuts */}
                <Box
                    component='nav'
                    aria-label={t('categories.title', { defaultValue: 'الفئات' })}
                    sx={{
                        mt: { xs: 2.5, md: 4 }, p: { xs: 1.25, sm: 2 },
                        borderRadius: '24px',
                        bgcolor: dark ? 'rgba(30,26,21,0.88)' : 'rgba(255,255,255,0.9)',
                        border: `1px solid ${alpha(BRAND.gold, dark ? 0.3 : 0.22)}`,
                        boxShadow: `0 20px 45px -30px ${alpha('#8B4513', 0.5)}`,
                    }}
                >
                    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(4, minmax(0,1fr))', lg: 'repeat(8, minmax(0,1fr))' }, gap: { xs: 0.75, sm: 1.25 } }}>
                        {CATEGORY_SHORTCUTS.map(({ to, icon: Icon, key, fallback, bg, color }) => (
                            <ButtonBase
                                key={fallback}
                                component={RouterLink}
                                to={to}
                                aria-label={t(key, { defaultValue: fallback })}
                                sx={{
                                    minWidth: 0, minHeight: { xs: 82, sm: 96 }, px: 0.5, py: 1.25,
                                    flexDirection: 'column', gap: 0.9, borderRadius: '18px', color: ink,
                                    transition: 'background-color 180ms ease, transform 180ms ease',
                                    '&:hover': { bgcolor: alpha(BRAND.gold, dark ? 0.14 : 0.09), transform: 'translateY(-2px)' },
                                    '&.Mui-focusVisible': { outline: `3px solid ${BRAND.gold}`, outlineOffset: 2 },
                                }}
                            >
                                <Box sx={{ width: { xs: 48, sm: 56 }, height: { xs: 48, sm: 56 }, borderRadius: '50%', display: 'grid', placeItems: 'center', bgcolor: dark ? alpha(color, 0.28) : bg, color: dark ? '#f5d48a' : color }}>
                                    <Icon sx={{ fontSize: { xs: 25, sm: 29 } }} />
                                </Box>
                                <Typography sx={{ fontWeight: 800, fontSize: { xs: '0.78rem', sm: '0.88rem' }, lineHeight: 1.3, textAlign: 'center', overflowWrap: 'anywhere' }}>
                                    {t(key, { defaultValue: fallback })}
                                </Typography>
                            </ButtonBase>
                        ))}
                    </Box>
                </Box>

                {/* Feature strip */}
                <Box
                    sx={{
                        mt: { xs: 2, md: 2.5 }, borderRadius: '22px', overflow: 'hidden',
                        background: 'linear-gradient(120deg, #2b2118 0%, #3c3a38 55%, #4a2c12 100%)',
                        color: '#fff8ea', boxShadow: `0 22px 45px -28px ${alpha('#3c3a38', 0.75)}`,
                    }}
                >
                    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, minmax(0,1fr))', lg: 'repeat(4, minmax(0,1fr))' } }}>
                        {features.map(({ icon: Icon, title, text, onClick }) => (
                            <ButtonBase
                                key={title}
                                onClick={onClick}
                                aria-label={title}
                                sx={{
                                    minWidth: 0, minHeight: 92, p: { xs: 1.75, md: 2.25 },
                                    justifyContent: 'flex-start', textAlign: rtl ? 'right' : 'left', color: 'inherit',
                                    borderInlineEnd: '1px solid rgba(255,248,234,0.1)',
                                    borderBottom: { xs: '1px solid rgba(255,248,234,0.1)', lg: 'none' },
                                    transition: 'background-color 180ms ease',
                                    '&:hover': { bgcolor: 'rgba(255,248,234,0.07)' },
                                    '&.Mui-focusVisible': { outline: `3px solid ${BRAND.gold}`, outlineOffset: -3 },
                                }}
                            >
                                <Stack direction='row' alignItems='flex-start' gap={1.25} sx={{ minWidth: 0 }}>
                                    <Box sx={{ flexShrink: 0, width: 42, height: 42, borderRadius: '50%', display: 'grid', placeItems: 'center', bgcolor: alpha(BRAND.gold, 0.22), color: '#f5d48a', border: `1px solid ${alpha(BRAND.gold, 0.45)}` }}>
                                        <Icon sx={{ fontSize: 22 }} />
                                    </Box>
                                    <Box sx={{ minWidth: 0 }}>
                                        <Typography sx={{ fontWeight: 900, fontSize: { xs: '0.92rem', md: '1rem' }, lineHeight: 1.35 }}>{title}</Typography>
                                        <Typography sx={{ color: 'rgba(255,248,234,0.72)', fontSize: '0.78rem', lineHeight: 1.6, mt: 0.35 }}>{text}</Typography>
                                    </Box>
                                </Stack>
                            </ButtonBase>
                        ))}
                    </Box>
                </Box>
            </Box>
        </Box>
    );
};

export default HeroSection;
