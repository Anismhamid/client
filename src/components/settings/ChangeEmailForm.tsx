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
import { setRecoveryEmail } from '../../services/usersServices';
import { showError, showSuccess } from '../../atoms/toasts/ReactToast';

/**
 * Account email (read-only: it cannot be changed) plus an optional
 * recovery/contact email that may differ and is verified separately.
 */
const ChangeEmailForm: FunctionComponent = () => {
    const { auth } = useUser();
    const { t } = useTranslation();
    const [recoveryEmail, setRecoveryEmailValue] = useState('');
    const [sendingRecovery, setSendingRecovery] = useState(false);
    const [currentPassword, setCurrentPassword] = useState('');
    const [showRecoveryForm, setShowRecoveryForm] = useState(false);

    if (!auth?._id) return null;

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
            showSuccess(await setRecoveryEmail(email, currentPassword || undefined));
            setCurrentPassword('');
            setRecoveryEmailValue('');
            setShowRecoveryForm(false);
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
                        'بريد حسابك: {{email}}. هذا هو بريد الدخول ولا يمكن تغييره. إذا احتجت بريداً إضافياً للاسترداد والتواصل، أضفه بالأسفل.',
                })}
            </Typography>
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
                    {auth.recoveryEmailVerified
                        ? t('changeEmail.recoveryConfirmedHint', {
                              current: auth.recoveryEmail || '—',
                              defaultValue:
                                  'بريد الاسترداد مؤكد وجاهز: {{current}}. نستخدمه لاستعادة حسابك إذا فقدت الوصول إليه وللتواصل الأمني معك.',
                          })
                        : t('changeEmail.recoveryHint', {
                              current: auth.recoveryEmail || '—',
                              defaultValue:
                                  'بريد إضافي تقدر يكون مختلفاً عن بريد حسابك، نستخدمه لاستعادة حسابك إذا فقدت الوصول إليه وللتواصل الأمني معك. الحالي: {{current}}. لازم تأكده من رابط يصله قبل ما يشتغل للاسترداد.',
                          })}
                </Typography>
                {auth.recoveryEmailVerified && !showRecoveryForm ? (
                    <Button
                        variant='outlined'
                        onClick={() => setShowRecoveryForm(true)}
                        sx={{ minHeight: 44 }}
                    >
                        {t('changeEmail.changeRecovery', {
                            defaultValue: 'تغيير بريد الاسترداد',
                        })}
                    </Button>
                ) : (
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
                    <TextField
                        label={t('changeEmail.currentPassword', { defaultValue: 'كلمة السر الحالية (عند تغيير بريد استرداد مؤكد)' })}
                        type='password'
                        autoComplete='current-password'
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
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
                    {auth.recoveryEmailVerified && (
                        <Button
                            variant='text'
                            onClick={() => setShowRecoveryForm(false)}
                            sx={{ minHeight: 52 }}
                        >
                            {t('changeEmail.cancel', {
                                defaultValue: 'إلغاء',
                            })}
                        </Button>
                    )}
                </Box>
                )}
            </Box>
        </Paper>
    );
};

export default ChangeEmailForm;
