import { FunctionComponent, useEffect, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
    Alert,
    Box,
    Button,
    CircularProgress,
    Container,
    Paper,
    Typography,
} from '@mui/material';
import { MarkEmailRead, ErrorOutline } from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import { path } from '../../routes/routes';
import { verifyEmail } from '../../services/usersServices';
import handleRTL from '../../locales/handleRTL';

type Status = 'loading' | 'success' | 'error';

const VerifyEmail: FunctionComponent = () => {
    const { token } = useParams<{ token: string }>();
    const [searchParams] = useSearchParams();
    const { t } = useTranslation();
    const dire = handleRTL();
    const [status, setStatus] = useState<Status>('loading');
    const [message, setMessage] = useState('');
    const attempted = useRef(false);

    useEffect(() => {
        if (attempted.current) return;
        attempted.current = true;

        const email = searchParams.get('email') || '';
        if (!token || !email) {
            setStatus('error');
            setMessage(
                t('verifyEmail.invalidLink', {
                    defaultValue: 'رابط التأكيد غير صالح.',
                }),
            );
            return;
        }

        verifyEmail(token, email, searchParams.get('purpose') || undefined)
            .then((msg) => {
                setStatus('success');
                setMessage(msg);
            })
            .catch((err) => {
                setStatus('error');
                setMessage(
                    err?.response?.data?.message ||
                        t('verifyEmail.failed', {
                            defaultValue:
                                'تعذّر تأكيد البريد. الرابط قد يكون منتهياً، اطلب رابطاً جديداً من حسابك.',
                        }),
                );
            });
    }, [token, searchParams, t]);

    return (
        <>
            <title>
                {`${t('verifyEmail.title', { defaultValue: 'تأكيد البريد الإلكتروني' })} | صفقة`}
            </title>
            <Container dir={dire} maxWidth='sm' sx={{ py: 8 }}>
                <Box
                    sx={{
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        minHeight: '60vh',
                    }}
                >
                    <Paper elevation={3} sx={{ p: 4, width: '100%', textAlign: 'center' }}>
                        {status === 'loading' && (
                            <>
                                <CircularProgress sx={{ mb: 2 }} />
                                <Typography>
                                    {t('verifyEmail.loading', {
                                        defaultValue: 'جارٍ تأكيد بريدك الإلكتروني…',
                                    })}
                                </Typography>
                            </>
                        )}
                        {status === 'success' && (
                            <>
                                <MarkEmailRead
                                    color='success'
                                    sx={{ fontSize: 56, mb: 1 }}
                                />
                                <Typography variant='h6' fontWeight={700} mb={1}>
                                    {message}
                                </Typography>
                                <Typography color='text.secondary' mb={3}>
                                    {t('verifyEmail.successHint', {
                                        defaultValue:
                                            'صار بإمكانك نشر الإعلانات على صفقة.',
                                    })}
                                </Typography>
                                <Button
                                    component={Link}
                                    to={path.Home}
                                    variant='contained'
                                >
                                    {t('verifyEmail.goHome', {
                                        defaultValue: 'العودة إلى الرئيسية',
                                    })}
                                </Button>
                            </>
                        )}
                        {status === 'error' && (
                            <>
                                <ErrorOutline
                                    color='error'
                                    sx={{ fontSize: 56, mb: 1 }}
                                />
                                <Alert severity='error' sx={{ mb: 3 }}>
                                    {message}
                                </Alert>
                                <Button
                                    component={Link}
                                    to={path.Login}
                                    variant='contained'
                                >
                                    {t('verifyEmail.goLogin', {
                                        defaultValue: 'تسجيل الدخول',
                                    })}
                                </Button>
                            </>
                        )}
                    </Paper>
                </Box>
            </Container>
        </>
    );
};

export default VerifyEmail;
