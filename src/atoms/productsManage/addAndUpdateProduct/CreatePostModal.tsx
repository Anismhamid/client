import { FunctionComponent, memo, useState } from 'react';
import {
    Modal,
    Box,
    IconButton,
    Typography,
    Paper,
    Fade,
    useTheme,
    useMediaQuery,
    alpha,
    Alert,
    Button,
    CircularProgress,
    Stack,
} from '@mui/material';
import { Close as CloseIcon, AddCircleOutline } from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import { m } from 'framer-motion';
import handleRTL from '../../../locales/handleRTL';
import PostForm from './PostForm';
import useAddProductFormik from '../../../hooks/useAddProductFormik';
import { BRAND } from '../../../components/navbar/theme/brand';
import { useUser } from '../../../hooks/useUSer';
import { resendVerification } from '../../../services/usersServices';
import { showError, showSuccess } from '../../toasts/ReactToast';

const INK = '#12161C';

interface AddProductModalProps {
    show: boolean;
    onHide: () => void;
    onSuccess?: () => void;
}

// ─── Header: ثابت، ما بيتأثر بالكتابة بالفورم ───────────────────────────────
const ModalHeader = memo(function ModalHeader({
    isMobile,
    onHide,
}: {
    isMobile: boolean;
    onHide: () => void;
}) {
    const { t } = useTranslation();
    const theme = useTheme();

    return (
        <Box
            sx={{
                position: 'sticky',
                top: 0,
                zIndex: 20,
                px: isMobile ? 2.5 : { xs: 3, sm: 4 },
                py: isMobile ? 2 : 2.5,
                background: BRAND.gradient,
            }}
        >
            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                }}
            >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <m.div
                        whileHover={{ rotate: 5, scale: 1.05 }}
                        transition={{ duration: 0.2 }}
                    >
                        <Box
                            sx={{
                                width: 44,
                                height: 44,
                                borderRadius: '16px',
                                bgcolor: alpha('#fff', 0.18),
                                border: `1px solid ${alpha('#fff', 0.25)}`,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                            }}
                        >
                            <AddCircleOutline
                                sx={{ color: '#fff', fontSize: 24 }}
                            />
                        </Box>
                    </m.div>

                    <Box>
                        <Typography
                            variant='h5'
                            sx={{
                                fontWeight: 800,
                                fontSize: isMobile ? '1.3rem' : '1.6rem',
                                letterSpacing: '-0.5px',
                                color: '#fff',
                            }}
                        >
                            {t('modals.addProductModal.title') ||
                                'إضافة منتج جديد'}
                        </Typography>
                        <Typography
                            variant='caption'
                            sx={{
                                color: alpha('#fff', 0.8),
                                display: 'flex',
                                alignItems: 'center',
                                gap: 0.5,
                            }}
                        >
                            <Box
                                sx={{
                                    width: 6,
                                    height: 6,
                                    borderRadius: '50%',
                                    bgcolor: theme.palette.success.light,
                                }}
                            />
                            {t('modals.addProductModal.subtitle') ||
                                'املأ المعلومات التالية لنشر منتجك'}
                        </Typography>
                    </Box>
                </Box>

                <IconButton
                    onClick={onHide}
                    aria-label={t('common.close', 'إغلاق')}
                    sx={{
                        color: '#fff',
                        backgroundColor: alpha('#fff', 0.14),
                        '&:hover': {
                            backgroundColor: alpha('#fff', 0.26),
                            transform: 'rotate(90deg)',
                        },
                        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                        width: 40,
                        height: 40,
                    }}
                >
                    <CloseIcon />
                </IconButton>
            </Box>
        </Box>
    );
});

// ─── Body: هون عايش الـ formik، فبس هو بيعمل re-render مع الكتابة ──────────
// (قبل: الـ hook كان بالمودال الأب، فكل ضغطة حرف كانت بتعيد رسم الـ Paper
//  والـ gradients والـ header والـ framer-motion).
const AddProductBody = memo(function AddProductBody({
    isMobile,
    onHide,
    onSuccess,
}: {
    isMobile: boolean;
    onHide: () => void;
    onSuccess?: () => void;
}) {
    const { t } = useTranslation();
    const theme = useTheme();

    const { formik, imageFile, setImageFile, imageData, setImageData } =
        useAddProductFormik(onHide, onSuccess);

    return (
        <>
            <Box
                sx={{
                    background:
                        theme.palette.mode === 'dark'
                            ? alpha(theme.palette.common.white, 0.02)
                            : alpha(theme.palette.common.black, 0.01),
                    borderRadius: '20px',
                    p: isMobile ? 1.5 : { xs: 2, sm: 2.5 },
                    border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                }}
            >
                <PostForm
                    formik={formik}
                    imageFile={imageFile}
                    setImageFile={setImageFile}
                    imageData={imageData}
                    setImageData={setImageData}
                    onHide={onHide}
                    mode='add'
                    wizard
                />
            </Box>

            {/* Footer Note */}
            <Typography
                variant='caption'
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 1,
                    mt: 3,
                    pt: 2,
                    borderTop: `1px dashed ${alpha(theme.palette.divider, 0.5)}`,
                    color: alpha(theme.palette.text.secondary, 0.7),
                    textAlign: 'center',
                }}
            >
                <Box
                    sx={{
                        width: 4,
                        height: 4,
                        borderRadius: '50%',
                        background: BRAND.gradient,
                    }}
                />
                {t('modals.addProductModal.footerNote') ||
                    'جميع الحقول المميزة بـ * مطلوبة'}
                <Box
                    sx={{
                        width: 4,
                        height: 4,
                        borderRadius: '50%',
                        background: BRAND.gradient,
                    }}
                />
            </Typography>
        </>
    );
});


// ─── بوابة تأكيد البريد: النشر يتطلب بريداً مؤكداً ─────────────────────────
const VerifyEmailGate = memo(function VerifyEmailGate({
    email,
    onHide,
}: {
    email: string;
    onHide: () => void;
}) {
    const { t } = useTranslation();
    const [sending, setSending] = useState(false);

    const handleResend = async () => {
        setSending(true);
        try {
            showSuccess(await resendVerification());
        } catch (err) {
            showError(
                (err as { response?: { data?: { message?: string } } })
                    ?.response?.data?.message ||
                    t('verifyEmail.resendFailed', {
                        defaultValue:
                            'تعذّر إرسال رسالة التأكيد حالياً، حاول مرة ثانية بعد قليل.',
                    }),
            );
        } finally {
            setSending(false);
        }
    };

    return (
        <Stack spacing={2}>
            <Alert severity='warning'>
                {t('verifyEmail.postingBlocked', {
                    email,
                    defaultValue:
                        'لازم تأكد بريدك الإلكتروني {{email}} قبل نشر إعلان. أرسلنا رابط التأكيد إلى بريدك، افتحه ثم ارجع انشر.',
                })}
            </Alert>
            <Stack direction='row' spacing={1.5}>
                <Button
                    variant='contained'
                    onClick={handleResend}
                    disabled={sending}
                    startIcon={
                        sending ? <CircularProgress size={16} /> : undefined
                    }
                >
                    {t('verifyEmail.resend', {
                        defaultValue: 'إعادة إرسال رابط التأكيد',
                    })}
                </Button>
                <Button variant='outlined' onClick={onHide}>
                    {t('common.close', { defaultValue: 'إغلاق' })}
                </Button>
            </Stack>
        </Stack>
    );
});

const AddProductModal: FunctionComponent<AddProductModalProps> = ({
    show,
    onHide,
    onSuccess,
}) => {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const dir = handleRTL();
    const { auth, isLoggedIn } = useUser();
    const needsVerification =
        isLoggedIn &&
        auth?._id &&
        !auth.emailVerified &&
        !auth.recoveryEmailVerified &&
        auth.role !== 'Admin' &&
        auth.role !== 'Moderator';

    return (
        <Modal
            dir={dir}
            open={show}
            onClose={onHide}
            closeAfterTransition
            slotProps={{
                backdrop: {
                    timeout: 300,
                    sx: {
                        backgroundColor: alpha(INK, 0.85),
                        backdropFilter: 'blur(8px)',
                    },
                },
            }}
            sx={{
                display: 'flex',
                alignItems: isMobile ? 'flex-end' : 'center',
                justifyContent: 'center',
            }}
        >
            <Fade in={show} timeout={200}>
                <Paper
                    elevation={0}
                    sx={{
                        position: 'relative',
                        width: '100%',
                        maxWidth: isMobile ? '95%' : { xs: '95%', md: '600px' },
                        maxHeight: isMobile ? '92vh' : '90vh',
                        borderRadius: isMobile ? '28px 28px 0 0' : '28px',
                        overflow: 'hidden',
                        background:
                            theme.palette.mode === 'dark'
                                ? `linear-gradient(145deg, ${alpha(theme.palette.background.paper, 0.98)}, ${alpha(theme.palette.grey[900], 0.98)})`
                                : `linear-gradient(145deg, ${theme.palette.background.paper}, ${alpha(theme.palette.grey[50], 0.98)})`,
                        backdropFilter: 'blur(10px)',
                        border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                        boxShadow: isMobile
                            ? `0 -20px 40px -12px ${alpha(INK, 0.4)}`
                            : `0 30px 60px -20px ${alpha(INK, 0.5)}`,
                    }}
                >
                    {/* Swipe indicator for mobile */}
                    {isMobile && (
                        <Box
                            sx={{
                                display: 'flex',
                                justifyContent: 'center',
                                pt: 1.5,
                                pb: 0.5,
                            }}
                        >
                            <Box
                                sx={{
                                    width: 50,
                                    height: 4,
                                    borderRadius: 2,
                                    backgroundColor: alpha(
                                        theme.palette.text.disabled,
                                        0.4,
                                    ),
                                }}
                            />
                        </Box>
                    )}

                    <ModalHeader isMobile={isMobile} onHide={onHide} />

                    {/* Body */}
                    <Box
                        sx={{
                            p: isMobile ? 2.5 : { xs: 3, sm: 4 },
                            maxHeight: isMobile
                                ? 'calc(92vh - 120px)'
                                : 'calc(90vh - 130px)',
                            overflowY: 'auto',
                            WebkitOverflowScrolling: 'touch',
                            '&::-webkit-scrollbar': { width: 6 },
                            '&::-webkit-scrollbar-track': {
                                background: alpha(theme.palette.divider, 0.1),
                                borderRadius: 3,
                            },
                            '&::-webkit-scrollbar-thumb': {
                                background: BRAND.ledger(0.4),
                                borderRadius: 3,
                                '&:hover': { background: BRAND.ledger(0.6) },
                            },
                        }}
                    >
                        {needsVerification ? (
                            <VerifyEmailGate
                                email={auth.email}
                                onHide={onHide}
                            />
                        ) : (
                            <AddProductBody
                                isMobile={isMobile}
                                onHide={onHide}
                                onSuccess={onSuccess}
                            />
                        )}
                    </Box>
                </Paper>
            </Fade>
        </Modal>
    );
};

export default AddProductModal;