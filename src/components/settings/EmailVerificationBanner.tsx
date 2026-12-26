import { FunctionComponent, useState } from 'react';
import { Alert, Button, CircularProgress } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../../hooks/useUSer';
import { resendVerification } from '../../services/usersServices';
import { showError, showSuccess } from '../../atoms/toasts/ReactToast';

/**
 * Shown to signed-in users whose email is not verified yet.
 * Posting requires verification; browsing and login stay open.
 */
const EmailVerificationBanner: FunctionComponent = () => {
    const { auth, isLoggedIn } = useUser();
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [sending, setSending] = useState(false);

    if (!isLoggedIn || !auth?._id) return null;

    // Every account, including Google sign-ins, must add a verified
    // recovery email: password reset is sent there only.
    if (auth.emailVerified && !auth.recoveryEmailVerified) {
        return (
            <Alert
                severity='info'
                sx={{ borderRadius: 0, justifyContent: 'center' }}
                action={
                    <Button
                        color='inherit'
                        size='small'
                        onClick={() => navigate('/profile?tab=settings')}
                    >
                        {t('verifyEmail.addRecovery', {
                            defaultValue: 'إضافة بريد الاسترداد',
                        })}
                    </Button>
                }
            >
                {t('verifyEmail.recoveryRequired', {
                    defaultValue:
                        'لازم تضيف بريد استرداد وتأكده: رابط إعادة تعيين كلمة السر يُرسل إليه فقط، وبدونه قد تفقد الوصول لحسابك.',
                })}
            </Alert>
        );
    }

    if (auth.emailVerified) return null;
    if (auth.role === 'Admin' || auth.role === 'Moderator') return null;

    const handleResend = async () => {
        setSending(true);
        try {
            const message = await resendVerification();
            showSuccess(message);
        } catch (err) {
            const message =
                (err as { response?: { data?: { message?: string } } })
                    ?.response?.data?.message ||
                t('verifyEmail.resendFailed', {
                    defaultValue:
                        'تعذّر إرسال رسالة التأكيد حالياً، حاول مرة ثانية بعد قليل.',
                });
            showError(message);
        } finally {
            setSending(false);
        }
    };

    return (
        <Alert
            severity='warning'
            sx={{ borderRadius: 0, justifyContent: 'center' }}
            action={
                <Button
                    color='inherit'
                    size='small'
                    onClick={handleResend}
                    disabled={sending}
                    startIcon={
                        sending ? <CircularProgress size={14} /> : undefined
                    }
                >
                    {t('verifyEmail.resend', {
                        defaultValue: 'إعادة إرسال رابط التأكيد',
                    })}
                </Button>
            }
        >
            {auth.recoveryEmailVerified
                ? t('verifyEmail.bannerRecoveryDone', {
                      email: auth.email,
                      defaultValue:
                          'بريدك الإلكتروني {{email}} غير مؤكد بعد. أكّده لتقدر تنشر إعلانات. بريد الاسترداد عندك مؤكد وجاهز لاستعادة كلمة السر.',
                  })
                : t('verifyEmail.banner', {
                      email: auth.email,
                      defaultValue:
                          'بريدك الإلكتروني {{email}} غير مؤكد بعد. أكّده لتقدر تنشر إعلانات، ولازم أيضاً تضيف بريد استرداد وتأكده من الإعدادات لاستعادة كلمة السر.',
                  })}
        </Alert>
    );
};

export default EmailVerificationBanner;
