// components/home/TransitionAlerts.tsx
import { useEffect, useState } from 'react';
import {
    Box,
    Fab,
    IconButton,
    Slide,
    SlideProps,
    Snackbar,
    Tooltip,
    Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import ConstructionRoundedIcon from '@mui/icons-material/ConstructionRounded';
import ChatBubbleOutlineRoundedIcon from '@mui/icons-material/ChatBubbleOutlineRounded';
import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate } from 'react-router-dom';
import { BRAND } from '../../navbar/theme/brand';

function SlideTransition(props: SlideProps) {
    return <Slide {...props} direction='up' />;
}

function TransitionAlerts() {
    const [seen, setSeen] = useState(
        () => localStorage.getItem('development-alert') === 'true',
    );
    const [open, setOpen] = useState(false);
    const navigate = useNavigate();
    const { pathname } = useLocation();
    const { t } = useTranslation();
    const isAuthPage =
        pathname === '/login' ||
        pathname === '/register' ||
        pathname === '/password-recover' ||
        pathname.startsWith('/reset-password/');

    useEffect(() => {
        if (seen) return;

        const timer = setTimeout(() => {
            setOpen(true);
            const audio = new Audio('/perfect-ding-1-355745.mp3');
            audio.volume = 0.5;
            audio.play().catch(() => {});
        }, 3000);

        return () => clearTimeout(timer);
    }, [seen]);

    const handleClose = () => {
        setOpen(false);
        setSeen(true);
        localStorage.setItem('development-alert', 'true');
    };

    return (
        <>
            <Snackbar
                open={open && !isAuthPage}
                autoHideDuration={9000}
                onClose={(_, reason) => {
                    // لا يسكّر بمجرد الضغط بأي مكان بالصفحة
                    if (reason === 'clickaway') return;
                    handleClose();
                }}
                TransitionComponent={SlideTransition}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
                sx={{
                    bottom: {
                        xs: 'calc(76px + env(safe-area-inset-bottom))',
                        sm: 24,
                    },
                }}
            >
                <Box
                    role='alert'
                    sx={{
                        width: { xs: 'calc(100vw - 24px)', sm: 400 },
                        borderRadius: 3,
                        overflow: 'hidden',
                        boxShadow: '0 16px 40px -16px rgba(0,0,0,0.42)',
                        border: '1px solid rgba(255,255,255,0.08)',
                        bgcolor: '#12121a',
                        position: 'relative',
                    }}
                >
                    {/* Header */}
                    <Box
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1.25,
                            px: 2,
                            py: 1.25,
                            background: BRAND.gradient,
                            position: 'relative',
                        }}
                    >
                        <Box
                            sx={{
                                width: 28,
                                height: 28,
                                borderRadius: '50%',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                bgcolor: 'rgba(255,255,255,0.18)',
                                flexShrink: 0,
                            }}
                        >
                            <ConstructionRoundedIcon
                                sx={{ color: '#fff', fontSize: 20 }}
                            />
                        </Box>
                        <Typography
                            sx={{
                                color: '#fff',
                                fontWeight: 800,
                                fontSize: 15,
                                flexGrow: 1,
                            }}
                        >
                            🚧 الموقع في مرحلة التطوير
                        </Typography>
                        <IconButton
                            onClick={handleClose}
                            size='small'
                            aria-label='إغلاق'
                            title='إغلاق'
                            sx={{ color: 'rgba(255,255,255,0.85)' }}
                        >
                            <CloseIcon fontSize='small' />
                        </IconButton>

                    </Box>

                    {/* Body */}
                    <Box sx={{ px: 2, pt: 1.5, pb: 1.75 }}>
                        <Typography
                            sx={{
                                color: 'rgba(255,255,255,0.85)',
                                fontSize: 13.5,
                                lineHeight: 1.9,
                            }}
                        >
                            قد تواجه بعض الأخطاء أو ميزات لم تكتمل بعد، ونعمل
                            باستمرار على تحسين تجربتك.
                        </Typography>

                        <Box
                            onClick={() => {
                                navigate('/contact', {
                                    state: { from: 'alert' },
                                });
                                handleClose();
                            }}
                            sx={{
                                mt: 1.5,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: 1,
                                py: 1,
                                borderRadius: 2.5,
                                cursor: 'pointer',
                                fontWeight: 700,
                                fontSize: 13.5,
                                color: '#fff',
                                background: BRAND.gradient,
                                transition:
                                    'transform 0.15s ease, filter 0.15s ease',
                                '&:hover': {
                                    filter: 'brightness(1.1)',
                                    transform: 'translateY(-1px)',
                                },
                            }}
                        >
                            <ChatBubbleOutlineRoundedIcon
                                sx={{ fontSize: 17 }}
                            />
                            {t('common.contact')}
                        </Box>

                        <Typography
                            sx={{
                                mt: 1.25,
                                textAlign: 'center',
                                color: 'rgba(255,255,255,0.45)',
                                fontSize: 12,
                                fontWeight: 600,
                            }}
                        >
                            شكرًا لتفهمكم ودعمكم ❤️
                        </Typography>
                    </Box>
                </Box>
            </Snackbar>

            {seen && !open && !isAuthPage && (
                <Tooltip title='إظهار التنبيه' placement='left'>
                    <Fab
                        size='small'
                        onClick={() => setOpen(true)}
                        aria-label='إظهار التنبيه'
                        sx={{
                            position: 'fixed',
                            bottom: 20,
                            insetInlineEnd: 20,
                            background: BRAND.gradient,
                            color: '#fff',
                            boxShadow: `0 8px 20px -6px ${BRAND.ledger(0.6)}`,
                            '&:hover': {
                                background: BRAND.gradient,
                                filter: 'brightness(1.1)',
                            },
                            '&::after': {
                                content: '""',
                                position: 'absolute',
                                inset: 0,
                                borderRadius: '50%',
                                border: `2px solid ${BRAND.gold}`,
                                animation: 'ring 1.8s ease-out infinite',
                            },
                            '@keyframes ring': {
                                '0%': { transform: 'scale(1)', opacity: 0.7 },
                                '100%': { transform: 'scale(1.6)', opacity: 0 },
                            },
                        }}
                    >
                        <ConstructionRoundedIcon fontSize='small' />
                    </Fab>
                </Tooltip>
            )}
        </>
    );
}

export default TransitionAlerts;
