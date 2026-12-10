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
import TransitionAlerts from './components/pages/home/TransitionAlerts.tsx';
import usePushSync from './hooks/usePushSync.ts';
import { Capacitor } from '@capacitor/core';
import { useLocation, useNavigate } from 'react-router-dom';
import NotificationListener from './components/settings/NotificationListener.tsx';
import axios from 'axios';
import { useTranslation } from 'react-i18next';
import ChipNavigation, {
    CATEGORY_NAV_COLLAPSED_WIDTH,
    CATEGORY_NAV_WIDTH,
} from './components/navbar/ChepNavigation.tsx';

const FloatingChats = lazy(
    () => import('./components/pages/chatBox/FloatingChats'),
);
const SpeedDialComponent = lazy(
    () => import('./atoms/productsManage/SpeedDialComponent.tsx'),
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
    const [categoryNavigationOpen, setCategoryNavigationOpen] = useState(false);
    const diriction = handleRTL();
    const isAdminRoute = pathname.startsWith('/admin');
    const hideCategoryNavigation =
        isAdminRoute ||
        pathname === '/login' ||
        pathname === '/register' ||
        pathname === '/password-recover' ||
        pathname.startsWith('/reset-password/');
    const categoryNavigationOffset = hideCategoryNavigation
        ? 0
        : categoryNavigationOpen
          ? CATEGORY_NAV_WIDTH
          : CATEGORY_NAV_COLLAPSED_WIDTH;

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

    const theme = useMemo(
        () =>
            createTheme({
                palette: {
                    mode,
                    ...(mode === 'light'
                        ? {
                              primary: { main: '#d48d12' },
                              secondary: { main: '#1976d2' },
                              background: {
                                  default: '#F8F5EF',
                                  paper: '#ffffff',
                              },
                              text: {
                                  primary: 'rgba(0, 0, 0, 0.87)',
                                  secondary: 'rgba(0, 0, 0, 0.6)',
                              },
                          }
                        : {
                              primary: { main: '#f59f0b' },
                              secondary: { main: '#000000' },
                              background: {
                                  default: '#0f0e0d',
                                  paper: '#0f0e0d',
                              },
                              text: {
                                  primary: '#ffffff',
                                  secondary: 'rgba(255, 255, 255, 0.7)',
                              },
                              error: { main: '#f44336' },
                              warning: { main: '#ffa726' },
                              info: { main: '#29b6f6' },
                              success: { main: '#66bb6a' },
                          }),
                },
                direction: diriction,
                typography: {
                    fontFamily:
                        '"Segoe UI", "Helvetica Neue", Arial, sans-serif',
                    h1: { fontWeight: 700 },
                    h2: { fontWeight: 600 },
                    h3: { fontWeight: 600 },
                    h4: { fontWeight: 500 },
                    h5: { fontWeight: 500 },
                    h6: { fontWeight: 500 },
                    button: { textTransform: 'none' },
                },
                shape: {
                    borderRadius: 8,
                },
                components: {
                    MuiButton: {
                        styleOverrides: {
                            root: {
                                borderRadius: 8,
                                fontWeight: 600,
                            },
                        },
                    },
                    MuiCard: {
                        styleOverrides: {
                            root: {
                                borderRadius: 12,
                            },
                        },
                    },
                },
            }),
        [mode, diriction],
    );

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
            <Theme mode={mode} setMode={setMode} />
            {!isAdminRoute && <TransitionAlerts />}

            <Suspense fallback={null}>
                {!isAdminRoute && <SpeedDialComponent />}
                {!isAdminRoute && <FloatingChats />}
            </Suspense>

            <Box
                sx={{
                    minWidth: 0,
                    marginInlineEnd: {
                        xs: 0,
                        md: `${categoryNavigationOffset}px`,
                    },
                    transition: 'margin-inline-end 220ms ease',
                }}
            >
                <Suspense fallback={<Loader />}>
                    <main id='main-content' tabIndex={-1}>
                        <AppRoutes auth={auth} />
                    </main>
                </Suspense>
                {!isAdminRoute && <Footer />}
            </Box>

            {!isAdminRoute && (
                <ChipNavigation
                    open={categoryNavigationOpen}
                    setOpen={setCategoryNavigationOpen}
                />
            )}

            {/* مستمع الإشعارات */}
            <NotificationListener />

        </ThemeProvider>
    );
}

export default App;
