import Footer from './components/footer/Footer.tsx';
import { ToastContainer } from 'react-toastify';
import { useUser } from './hooks/useUSer.tsx';
import {
    Box,
    CssBaseline,
    ThemeProvider,
    createTheme,
    PaletteMode,
} from '@mui/material';
import './locales/i18n.tsx';
import AppRoutes from './routes/AppRoutes.tsx';
import Theme from './components/navbar/theme/AppTheme.tsx';
import useSocketEvents from './hooks/socket/useSocketEvents.ts';
import { lazy, useEffect, useMemo, useRef, useState, Suspense } from 'react';
import handleRTL from './locales/handleRTL.ts';
import Loader from './atoms/loader/Loader.tsx';
import usePushSync from './hooks/usePushSync.ts';
import { Capacitor } from '@capacitor/core';
import { useLocation, useNavigate } from 'react-router-dom';
import NotificationListener from './components/settings/NotificationListener.tsx';
import EmailVerificationBanner from './components/settings/EmailVerificationBanner.tsx';
import axios from 'axios';
import { useTranslation } from 'react-i18next';
import { BRAND } from './components/navbar/theme/brand.ts';
import MobileBottomNav from './components/navbar/MobileBottomNav.tsx';
import CreatePostHost from './atoms/productsManage/CreatePostHost.tsx';

const FloatingChats = lazy(
    () => import('./components/pages/chatBox/FloatingChats'),
);
const SafqaAssistant = lazy(
    () => import('./components/assistant/SafqaAssistant'),
);

const api = import.meta.env.VITE_API_URL;

const getInitialMode = (): PaletteMode => {
    const stored = localStorage.getItem('theme');
    return (stored as PaletteMode) || 'light';
};

function App() {
    const { auth } = useUser();
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { pathname } = useLocation();

    // ✅ تفعيل الإشعارات
    const { isInitialized, refreshPushToken } = usePushSync();

    // ✅ تفعيل Socket Events
    useSocketEvents();

    useEffect(() => {
        axios.get(api).catch(() => {});
    }, []);

    const [mode, setMode] = useState<PaletteMode>(getInitialMode);
    const diriction = handleRTL();
    const isAdminRoute = pathname.startsWith('/admin');
    const isAuthRoute =
        pathname === '/login' ||
        pathname === '/register' ||
        pathname === '/password-recover' ||
        pathname.startsWith('/reset-password/') ||
        pathname.startsWith('/verify-email/');
    const isConversationRoute =
        pathname.startsWith('/messages/chat') ||
        pathname === '/chat' ||
        pathname.startsWith('/chat/');
    // The mobile bottom bar is the primary navigation; it steps
    // aside on admin/auth screens and inside a conversation, where
    // the chat itself owns the screen (back returns to the list).
    const showBottomNav = !isAdminRoute && !isAuthRoute && !isConversationRoute;

    useEffect(() => {
        localStorage.setItem('theme', mode);
    }, [mode]);

    // ✅ إعداد التنقل من الإشعارات (native فقط)
    const navigateRef = useRef(navigate);
    useEffect(() => {
        navigateRef.current = navigate;
    }, [navigate]);

    useEffect(() => {
        if (!Capacitor.isNativePlatform()) return;

        let cancelled = false;

        import('./services/pushNotifications.service').then(
            ({ setupNotificationNavigation }) => {
                if (cancelled) return;

                setupNotificationNavigation((path: string) => {
                    console.log('🔔 Navigating from notification:', path);
                    navigateRef.current(path);
                });
            },
        );

        return () => {
            cancelled = true;
        };
    }, []);

    // ✅ تحديث التوكن بشكل دوري (كل 5 دقائق)
    useEffect(() => {
        if (!Capacitor.isNativePlatform() || !isInitialized || !auth) return;

        const interval = setInterval(() => {
            refreshPushToken();
        }, 300000);

        return () => clearInterval(interval);
    }, [isInitialized, refreshPushToken, auth]);

    const theme = useMemo(() => {
        const isDark = mode === 'dark';
        const surface = isDark ? '#211D19' : BRAND.surface;
        const surfaceMuted = isDark ? '#2A241E' : '#FFF9EF';
        const borderColor = isDark
            ? 'rgba(245, 212, 138, 0.18)'
            : BRAND.border;
        const softShadow = isDark
            ? '0 18px 45px -24px rgba(0, 0, 0, 0.75)'
            : BRAND.shadow;

        return createTheme({
            palette: {
                mode,
                primary: {
                    main: BRAND.gold,
                    light: BRAND.goldLight,
                    dark: BRAND.saddle,
                    contrastText: '#FFFFFF',
                },
                secondary: {
                    main: isDark ? BRAND.goldLight : BRAND.brown,
                    light: isDark ? '#FFE9AA' : '#6F655B',
                    dark: isDark ? BRAND.gold : '#24211E',
                    contrastText: isDark ? '#2E2A26' : '#FFFFFF',
                },
                background: {
                    default: isDark ? '#171410' : BRAND.cream,
                    paper: surface,
                },
                text: {
                    primary: isDark ? '#FFF8EA' : BRAND.ink,
                    secondary: isDark
                        ? 'rgba(255, 248, 234, 0.72)'
                        : BRAND.muted,
                    disabled: isDark
                        ? 'rgba(255, 248, 234, 0.42)'
                        : 'rgba(60, 58, 56, 0.42)',
                },
                divider: borderColor,
                error: { main: isDark ? '#FF8A80' : '#C62828' },
                warning: { main: isDark ? '#FFB74D' : '#B26A00' },
                info: { main: isDark ? '#8EC9E8' : '#38677D' },
                success: { main: isDark ? '#9CCC65' : '#3B6D11' },
                action: {
                    hover: isDark
                        ? 'rgba(245, 212, 138, 0.10)'
                        : 'rgba(184, 134, 11, 0.08)',
                    selected: isDark
                        ? 'rgba(245, 212, 138, 0.18)'
                        : 'rgba(184, 134, 11, 0.14)',
                    focus: isDark
                        ? 'rgba(245, 212, 138, 0.24)'
                        : 'rgba(184, 134, 11, 0.22)',
                },
            },
            direction: diriction,
            typography: {
                fontFamily:
                    '"Cairo", "IBM Plex Sans Hebrew", "Segoe UI", Arial, sans-serif',
                h1: { fontWeight: 900, letterSpacing: '-0.03em' },
                h2: { fontWeight: 850, letterSpacing: '-0.025em' },
                h3: { fontWeight: 800, letterSpacing: '-0.02em' },
                h4: { fontWeight: 750 },
                h5: { fontWeight: 750 },
                h6: { fontWeight: 700 },
                subtitle1: { fontWeight: 650 },
                subtitle2: { fontWeight: 650 },
                button: { textTransform: 'none', fontWeight: 750 },
            },
            shape: { borderRadius: BRAND.radius.md },
            shadows: [
                'none',
                '0 2px 8px -4px rgba(92,58,18,0.22)',
                '0 6px 18px -10px rgba(92,58,18,0.28)',
                '0 10px 28px -16px rgba(92,58,18,0.32)',
                softShadow,
                softShadow,
                softShadow,
                softShadow,
                softShadow,
                softShadow,
                softShadow,
                softShadow,
                softShadow,
                softShadow,
                softShadow,
                softShadow,
                softShadow,
                softShadow,
                softShadow,
                softShadow,
                softShadow,
                softShadow,
                softShadow,
                softShadow,
                softShadow,
            ] as never,
            components: {
                MuiCssBaseline: {
                    styleOverrides: {
                        body: {
                            backgroundColor: isDark
                                ? '#171410'
                                : BRAND.cream,
                            color: isDark ? '#FFF8EA' : BRAND.ink,
                            overflowX: 'hidden',
                        },
                        '::selection': {
                            backgroundColor: 'rgba(184, 134, 11, 0.28)',
                        },
                    },
                },
                MuiButton: {
                    styleOverrides: {
                        root: {
                            minHeight: 44,
                            borderRadius: BRAND.radius.pill,
                            paddingInline: 20,
                            boxShadow: 'none',
                            transition:
                                'transform 180ms ease, box-shadow 180ms ease, background-color 180ms ease, border-color 180ms ease',
                            '&:hover': { transform: 'translateY(-1px)' },
                            '&:active': { transform: 'translateY(0)' },
                            '&.Mui-disabled': { transform: 'none' },
                        },
                        containedPrimary: {
                            background: BRAND.gradient,
                            color: '#FFFFFF',
                            boxShadow:
                                '0 12px 28px -14px rgba(139, 69, 19, 0.75)',
                            '&:hover': {
                                background: BRAND.gradient,
                                filter: 'brightness(1.06)',
                                boxShadow:
                                    '0 16px 34px -14px rgba(139, 69, 19, 0.8)',
                            },
                        },
                        outlined: {
                            borderColor: borderColor,
                            backgroundColor: isDark
                                ? 'rgba(255,255,255,0.02)'
                                : 'rgba(255,255,255,0.72)',
                            '&:hover': {
                                borderColor: BRAND.gold,
                                backgroundColor: isDark
                                    ? 'rgba(245,212,138,0.10)'
                                    : 'rgba(184,134,11,0.08)',
                            },
                        },
                        text: {
                            '&:hover': {
                                backgroundColor: isDark
                                    ? 'rgba(245,212,138,0.10)'
                                    : 'rgba(184,134,11,0.08)',
                            },
                        },
                        sizeSmall: { minHeight: 44, paddingInline: 14 },
                        sizeLarge: { minHeight: 52, paddingInline: 26 },
                    },
                },
                MuiIconButton: {
                    styleOverrides: {
                        root: {
                            minWidth: 44,
                            minHeight: 44,
                            borderRadius: BRAND.radius.md,
                            '&:hover': {
                                backgroundColor: isDark
                                    ? 'rgba(245,212,138,0.12)'
                                    : 'rgba(184,134,11,0.10)',
                            },
                        },
                    },
                },
                MuiPaper: {
                    styleOverrides: {
                        root: {
                            backgroundImage: 'none',
                            borderColor,
                        },
                        rounded: { borderRadius: BRAND.radius.lg },
                        elevation1: { boxShadow: softShadow },
                        elevation2: { boxShadow: softShadow },
                        elevation3: { boxShadow: softShadow },
                    },
                },
                MuiCard: {
                    styleOverrides: {
                        root: {
                            borderRadius: BRAND.radius.xl,
                            border: `1px solid ${borderColor}`,
                            backgroundColor: surface,
                            boxShadow: softShadow,
                            overflow: 'hidden',
                        },
                    },
                },
                MuiCardActionArea: {
                    styleOverrides: {
                        root: { borderRadius: 'inherit' },
                        focusHighlight: {
                            backgroundColor: 'rgba(184,134,11,0.16)',
                        },
                    },
                },
                MuiOutlinedInput: {
                    styleOverrides: {
                        root: {
                            minHeight: 52,
                            borderRadius: BRAND.radius.md,
                            backgroundColor: surfaceMuted,
                            '& .MuiOutlinedInput-notchedOutline': {
                                borderColor,
                            },
                            '&:hover .MuiOutlinedInput-notchedOutline': {
                                borderColor: isDark
                                    ? 'rgba(245,212,138,0.42)'
                                    : 'rgba(184,134,11,0.45)',
                            },
                            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                                borderColor: BRAND.gold,
                                borderWidth: 2,
                            },
                            '&.Mui-focused': {
                                boxShadow:
                                    '0 0 0 4px rgba(184,134,11,0.14)',
                            },
                        },
                        input: { paddingBlock: 14 },
                    },
                },
                MuiFilledInput: {
                    styleOverrides: {
                        root: {
                            borderRadius: `${BRAND.radius.md}px ${BRAND.radius.md}px 0 0`,
                            backgroundColor: surfaceMuted,
                            '&:before': { borderBottomColor: borderColor },
                            '&:after': { borderBottomColor: BRAND.gold },
                        },
                    },
                },
                MuiInputLabel: {
                    styleOverrides: {
                        root: {
                            fontWeight: 650,
                            '&.Mui-focused': { color: BRAND.saddle },
                        },
                    },
                },
                MuiFormHelperText: {
                    styleOverrides: { root: { marginInline: 4 } },
                },
                MuiSelect: {
                    styleOverrides: {
                        select: { minHeight: 24, display: 'flex', alignItems: 'center' },
                    },
                },
                MuiMenu: {
                    styleOverrides: {
                        paper: {
                            borderRadius: BRAND.radius.lg,
                            border: `1px solid ${borderColor}`,
                            boxShadow: softShadow,
                            marginTop: 8,
                        },
                        list: { padding: 8 },
                    },
                },
                MuiMenuItem: {
                    styleOverrides: {
                        root: {
                            minHeight: 44,
                            borderRadius: BRAND.radius.sm,
                            marginBlock: 2,
                            '&.Mui-selected': {
                                backgroundColor: isDark
                                    ? 'rgba(245,212,138,0.18)'
                                    : 'rgba(184,134,11,0.14)',
                                fontWeight: 750,
                            },
                        },
                    },
                },
                MuiDialog: {
                    styleOverrides: {
                        paper: {
                            borderRadius: BRAND.radius.xl,
                            border: `1px solid ${borderColor}`,
                            boxShadow: softShadow,
                            margin: 16,
                            maxHeight: 'calc(100% - 32px)',
                        },
                    },
                },
                MuiDrawer: {
                    styleOverrides: {
                        paper: {
                            backgroundColor: surface,
                            backgroundImage: 'none',
                            borderColor,
                        },
                    },
                },
                MuiAppBar: {
                    styleOverrides: {
                        root: {
                            backgroundImage: 'none',
                            boxShadow: 'none',
                        },
                    },
                },
                MuiToolbar: {
                    styleOverrides: {
                        root: {
                            minHeight: 68,
                            '@media (max-width:600px)': { minHeight: 62 },
                        },
                    },
                },
                MuiChip: {
                    styleOverrides: {
                        root: {
                            minHeight: 44,
                            borderRadius: BRAND.radius.pill,
                            fontWeight: 700,
                            borderColor,
                        },
                        filledPrimary: {
                            background: BRAND.gradient,
                            color: '#FFFFFF',
                        },
                        outlined: {
                            backgroundColor: isDark
                                ? 'rgba(255,255,255,0.03)'
                                : 'rgba(255,255,255,0.78)',
                        },
                    },
                },
                MuiTabs: {
                    styleOverrides: {
                        indicator: {
                            height: 4,
                            borderRadius: BRAND.radius.pill,
                            background: BRAND.gradient,
                        },
                    },
                },
                MuiTab: {
                    styleOverrides: {
                        root: {
                            minHeight: 48,
                            borderRadius: BRAND.radius.md,
                            fontWeight: 750,
                            textTransform: 'none',
                        },
                    },
                },
                MuiListItemButton: {
                    styleOverrides: {
                        root: {
                            minHeight: 48,
                            borderRadius: BRAND.radius.md,
                            '&.Mui-selected': {
                                backgroundColor: isDark
                                    ? 'rgba(245,212,138,0.18)'
                                    : 'rgba(184,134,11,0.14)',
                            },
                        },
                    },
                },
                MuiBottomNavigation: {
                    styleOverrides: {
                        root: {
                            minHeight: 68,
                            backgroundColor: surface,
                            borderTop: `1px solid ${borderColor}`,
                            boxShadow: '0 -12px 35px -24px rgba(92,58,18,0.45)',
                        },
                    },
                },
                MuiBottomNavigationAction: {
                    styleOverrides: {
                        root: {
                            minWidth: 56,
                            minHeight: 60,
                            borderRadius: BRAND.radius.md,
                            '&.Mui-selected': { color: BRAND.saddle },
                        },
                        label: { fontWeight: 700 },
                    },
                },
                MuiFab: {
                    styleOverrides: {
                        root: {
                            boxShadow:
                                '0 16px 34px -14px rgba(139,69,19,0.75)',
                        },
                        primary: {
                            background: BRAND.gradient,
                            color: '#FFFFFF',
                            '&:hover': {
                                background: BRAND.gradient,
                                filter: 'brightness(1.06)',
                            },
                        },
                    },
                },
                MuiTableContainer: {
                    styleOverrides: {
                        root: {
                            borderRadius: BRAND.radius.lg,
                            border: `1px solid ${borderColor}`,
                            boxShadow: softShadow,
                        },
                    },
                },
                MuiTableHead: {
                    styleOverrides: {
                        root: {
                            '& .MuiTableCell-root': {
                                backgroundColor: surfaceMuted,
                                fontWeight: 800,
                            },
                        },
                    },
                },
                MuiTableCell: {
                    styleOverrides: {
                        root: { borderBottomColor: borderColor, paddingBlock: 14 },
                    },
                },
                MuiPaginationItem: {
                    styleOverrides: {
                        root: {
                            minWidth: 44,
                            minHeight: 44,
                            borderRadius: BRAND.radius.sm,
                            fontWeight: 750,
                            '&.Mui-selected': {
                                background: BRAND.gradient,
                                color: '#FFFFFF',
                            },
                        },
                    },
                },
                MuiAlert: {
                    styleOverrides: {
                        root: {
                            borderRadius: BRAND.radius.lg,
                            border: `1px solid ${borderColor}`,
                            alignItems: 'center',
                        },
                    },
                },
                MuiSnackbarContent: {
                    styleOverrides: {
                        root: {
                            borderRadius: BRAND.radius.lg,
                            backgroundColor: isDark ? '#342B22' : BRAND.brown,
                            color: '#FFF8EA',
                            boxShadow: softShadow,
                        },
                    },
                },
                MuiTooltip: {
                    styleOverrides: {
                        tooltip: {
                            borderRadius: BRAND.radius.sm,
                            backgroundColor: isDark ? '#342B22' : BRAND.brown,
                            color: '#FFF8EA',
                            fontWeight: 650,
                            padding: '8px 12px',
                        },
                    },
                },
                MuiSkeleton: {
                    styleOverrides: {
                        root: {
                            backgroundColor: isDark
                                ? 'rgba(245,212,138,0.12)'
                                : 'rgba(184,134,11,0.12)',
                        },
                        rounded: { borderRadius: BRAND.radius.md },
                    },
                },
                MuiDivider: {
                    styleOverrides: { root: { borderColor } },
                },
                MuiAvatar: {
                    styleOverrides: {
                        root: {
                            backgroundColor: isDark
                                ? 'rgba(245,212,138,0.18)'
                                : 'rgba(184,134,11,0.14)',
                            color: isDark ? BRAND.goldLight : BRAND.saddle,
                            fontWeight: 800,
                        },
                    },
                },
                MuiSwitch: {
                    styleOverrides: {
                        switchBase: {
                            '&.Mui-checked': { color: BRAND.gold },
                            '&.Mui-checked + .MuiSwitch-track': {
                                backgroundColor: BRAND.gold,
                            },
                        },
                    },
                },
                MuiCheckbox: {
                    styleOverrides: {
                        root: {
                            minWidth: 44,
                            minHeight: 44,
                            '&.Mui-checked': { color: BRAND.gold },
                        },
                    },
                },
                MuiRadio: {
                    styleOverrides: {
                        root: {
                            minWidth: 44,
                            minHeight: 44,
                            '&.Mui-checked': { color: BRAND.gold },
                        },
                    },
                },
                MuiLinearProgress: {
                    styleOverrides: {
                        root: {
                            height: 8,
                            borderRadius: BRAND.radius.pill,
                            backgroundColor: isDark
                                ? 'rgba(245,212,138,0.16)'
                                : 'rgba(184,134,11,0.16)',
                        },
                        bar: { borderRadius: BRAND.radius.pill, background: BRAND.gradient },
                    },
                },
                MuiCircularProgress: {
                    styleOverrides: { root: { color: BRAND.gold } },
                },
            },
        });
    }, [mode, diriction]);
    return (
        <ThemeProvider theme={theme}>
            <CssBaseline />
            <Box
                component='a'
                href='#main-content'
                sx={{
                    position: 'fixed',
                    top: 1,
                    insetInlineStart: 1,
                    zIndex: (currentTheme) => currentTheme.zIndex.tooltip + 1,
                    transform: 'translateY(calc(-100% - 1rem))',
                    px: 2,
                    py: 1.5,
                    borderRadius: 1,
                    bgcolor: 'primary.dark',
                    color: 'common.white',
                    fontWeight: 700,
                    textDecoration: 'none',
                    '&:focus': {
                        transform: 'translateY(0)',
                        outline: '3px solid',
                        outlineColor: 'secondary.main',
                        outlineOffset: 2,
                    },
                }}
            >
                {t('accessibility.skipToMain')}
            </Box>
            <ToastContainer
                position='top-right'
                autoClose={3000}
                hideProgressBar={false}
                newestOnTop
                closeOnClick
                rtl={diriction === 'rtl'}
                pauseOnFocusLoss
                draggable
                pauseOnHover
                theme={mode}
            />
            {/* Admin has its own header; the main navbar must not
                stack above it. */}
            {!isAdminRoute && <Theme mode={mode} setMode={setMode} />}
            {!isAdminRoute && <EmailVerificationBanner />}

            <Suspense fallback={null}>
                {!isAdminRoute && !isConversationRoute && <FloatingChats />}
                {!isAdminRoute && !isConversationRoute && <SafqaAssistant />}
            </Suspense>
            {!isAdminRoute && <CreatePostHost />}
            {showBottomNav && <MobileBottomNav />}

            <Box
                sx={{
                    minWidth: 0,
                    // Room for the mobile bottom bar so it never
                    // covers the footer or page actions.
                    pb: showBottomNav
                        ? { xs: 'calc(72px + env(safe-area-inset-bottom))', md: 0 }
                        : 0,
                }}
            >
                <Suspense fallback={<Loader compact />}>
                    <main id='main-content' tabIndex={-1}>
                        <AppRoutes auth={auth} />
                    </main>
                </Suspense>
                {!isAdminRoute && <Footer />}
            </Box>

            {/* مستمع الإشعارات */}
            <NotificationListener />

        </ThemeProvider>
    );
}

export default App;
