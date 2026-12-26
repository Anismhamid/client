import { FunctionComponent, useState } from 'react';
import {
    Box,
    Button,
    Chip,
    CircularProgress,
    Paper,
    Stack,
    TextField,
    Typography,
} from '@mui/material';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import { useTranslation } from 'react-i18next';
import { useUser } from '../../hooks/useUSer';
import { changeEmail, setRecoveryEmail } from '../../services/usersServices';
import { showError, showSuccess } from '../../atoms/toasts/ReactToast';

/**
 * Change the account (login/recovery) email. The new address only
 * becomes the account email after its verification link is opened,
 * so accounts registered with a fake/unreachable address can move
 * to a real one.
 */
const ChangeEmailForm: FunctionComponent = () => {
    const { auth } = useUser();
    const { t } = useTranslation();
    const [newEmail, setNewEmail] = useState('');
    const [currentPassword, setCurrentPassword] = useState('');
    const [sending, setSending] = useState(false);
    const [recoveryEmail, setRecoveryEmailValue] = useState('');
    const [sendingRecovery, setSendingRecovery] = useState(false);

    if (!auth?._id) return null;

    const handleSubmit = async () => {
        const email = newEmail.trim().toLowerCase();
        if (!/^\S+@\S+\.\S+$/.test(email)) {
            showError(
                t('changeEmail.invalid', {
                    defaultValue: 'أدخل بريداً إلكترونياً صحيحاً',
                }),
            );
            return;
        }
        if (!currentPassword) {
            showError(
                t('changeEmail.passwordRequired', {
                    defaultValue: 'أدخل كلمة السر الحالية',
                }),
            );
            return;
        }

        setSending(true);
        try {
            const message = await changeEmail(email, currentPassword);
            showSuccess(message);
            setNewEmail('');
            setCurrentPassword('');
        } catch (err) {
            const message =
                (err as { response?: { data?: { message?: string } } })
                    ?.response?.data?.message ||
                t('changeEmail.failed', {
                    defaultValue: 'تعذّر تغيير البريد حالياً',
                });
            showError(message);
        } finally {
            setSending(false);
        }
    };

    const handleRecoverySubmit = async () => {
        const email = recoveryEmail.trim().toLowerCase();
        if (!/^\S+@\S+\.\S+$/.test(email)) {
            showError(
                t('changeEmail.invalid', {
                    defaultValue: 'أدخل بريداً إلكترونياً صحيحاً',
                }),
            );
            return;
        }
        setSendingRecovery(true);
        try {
            showSuccess(await setRecoveryEmail(email));
            setRecoveryEmailValue('');
        } catch (err) {
            showError(
                (err as { response?: { data?: { message?: string } } })
                    ?.response?.data?.message ||
                    t('changeEmail.failed', {
                        defaultValue: 'تعذّر حفظ بريد الاسترداد حالياً',
                    }),
            );
        } finally {
            setSendingRecovery(false);
        }
    };

    return (
        <Paper elevation={0} sx={{ p: 3, borderRadius: 3 }}>
            <Stack direction='row' alignItems='center' spacing={1.5} mb={1}>
                <EmailOutlinedIcon color='primary' />
                <Typography variant='subtitle1' fontWeight={800}>
                    {t('changeEmail.title', {
                        defaultValue: 'بريد الحساب الإلكتروني',
                    })}
                </Typography>
                <Chip
                    size='small'
                    color={auth.emailVerified ? 'success' : 'warning'}
                    label={
                        auth.emailVerified
                            ? t('changeEmail.verified', {
                                  defaultValue: 'مؤكد',
                              })
                            : t('changeEmail.unverified', {
                                  defaultValue: 'غير مؤكد',
                              })
                    }
                />
            </Stack>
            <Typography color='text.secondary' mb={2}>
                {t('changeEmail.current', {
                    email: auth.email,
                    defaultValue:
                        'بريدك الحالي: {{email}}. إذا كان غير حقيقي أو لا تصلك رسائله، غيّره لبريدك الحقيقي: سنرسل رابط تأكيد للبريد الجديد، ويصبح بريد حسابك بعد فتحه.',
                })}
            </Typography>
            <Box
                sx={{
                    display: 'grid',
                    gap: 2,
                    gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr auto' },
                    alignItems: 'start',
                }}
            >
                <TextField
                    label={t('changeEmail.newEmail', {
                        defaultValue: 'البريد الإلكتروني الجديد',
                    })}
                    type='email'
                    autoComplete='email'
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    fullWidth
                />
                <TextField
                    label={t('changeEmail.currentPassword', {
                        defaultValue: 'كلمة السر الحالية',
                    })}
                    type='password'
                    autoComplete='current-password'
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    fullWidth
                />
                <Button
                    variant='contained'
                    onClick={handleSubmit}
                    disabled={sending}
                    startIcon={
                        sending ? <CircularProgress size={16} /> : undefined
                    }
                    sx={{ minHeight: 52 }}
                >
                    {t('changeEmail.submit', {
                        defaultValue: 'إرسال رابط التأكيد',
                    })}
                </Button>
            </Box>

            <Box sx={{ mt: 4 }}>
                <Stack direction='row' alignItems='center' spacing={1.5} mb={1}>
                    <Typography variant='subtitle1' fontWeight={800}>
                        {t('changeEmail.recoveryTitle', {
                            defaultValue: 'بريد الاسترداد والتواصل',
                        })}
                    </Typography>
                    {auth.recoveryEmail && (
                        <Chip
                            size='small'
                            color={
                                auth.recoveryEmailVerified
                                    ? 'success'
                                    : 'warning'
                            }
                            label={
                                auth.recoveryEmailVerified
                                    ? t('changeEmail.verified', {
                                          defaultValue: 'مؤكد',
                                      })
                                    : t('changeEmail.unverified', {
                                          defaultValue: 'غير مؤكد',
                                      })
                            }
                        />
                    )}
                </Stack>
                <Typography color='text.secondary' mb={2}>
                    {t('changeEmail.recoveryHint', {
                        current: auth.recoveryEmail || '—',
                        defaultValue:
                            'بريد إضافي تقدر يكون مختلفاً عن بريد حسابك، نستخدمه لاستعادة حسابك إذا فقدت الوصول إليه وللتواصل الأمني معك. الحالي: {{current}}. لازم تأكده من رابط يصله قبل ما يشتغل للاسترداد.',
                    })}
                </Typography>
                <Box
                    sx={{
                        display: 'grid',
                        gap: 2,
                        gridTemplateColumns: { xs: '1fr', sm: '1fr auto' },
                        alignItems: 'start',
                    }}
                >
                    <TextField
                        label={t('changeEmail.recoveryEmail', {
                            defaultValue: 'بريد الاسترداد الإلكتروني',
                        })}
                        type='email'
                        autoComplete='email'
                        value={recoveryEmail}
                        onChange={(e) => setRecoveryEmailValue(e.target.value)}
                        fullWidth
                    />
                    <Button
                        variant='outlined'
                        onClick={handleRecoverySubmit}
                        disabled={sendingRecovery}
                        startIcon={
                            sendingRecovery ? (
                                <CircularProgress size={16} />
                            ) : undefined
                        }
                        sx={{ minHeight: 52 }}
                    >
                        {t('changeEmail.recoverySubmit', {
                            defaultValue: 'حفظ وإرسال رابط التأكيد',
                        })}
                    </Button>
                </Box>
            </Box>
        </Paper>
    );
};

export default ChangeEmailForm;
