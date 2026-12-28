import { FunctionComponent, useState } from 'react';
import {
    Box,
    Button,
    CircularProgress,
    FormControlLabel,
    Stack,
    Switch,
    TextField,
    ToggleButton,
    ToggleButtonGroup,
    Typography,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useUser } from '../../hooks/useUSer';
import {
    changeMyPassword,
    exportMyData,
    linkGoogleAccount,
    updateAccountSettings,
    AccountSettings,
} from '../../services/usersServices';
import { GoogleLogin, CredentialResponse } from '@react-oauth/google';
import { showError, showSuccess } from '../../atoms/toasts/ReactToast';
import { loadLanguage, Lang } from '../../locales/i18n';

export type SettingsPanelKey =
    | 'google'
    | 'password'
    | 'privacy'
    | 'mail'
    | 'appearance'
    | 'export';

const errorMessage = (err: unknown, fallback: string) =>
    (err as { response?: { data?: { message?: string } } })?.response?.data
        ?.message || fallback;

/* ── Change password ─────────────────────────────────────────── */
const PasswordPanel: FunctionComponent = () => {
    const { auth } = useUser();
    const { t } = useTranslation();
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [saving, setSaving] = useState(false);

    const submit = async () => {
        if (newPassword.length < 8) {
            showError(
                t('settings.passwordTooShort', {
                    defaultValue: 'كلمة السر الجديدة لازم تكون 8 أحرف على الأقل',
                }),
            );
            return;
        }
        if (newPassword !== confirmPassword) {
            showError(
                t('settings.passwordMismatch', {
                    defaultValue: 'كلمتا السر الجديدتان غير متطابقتين',
                }),
            );
            return;
        }
        setSaving(true);
        try {
            await changeMyPassword(auth._id, currentPassword, newPassword);
            showSuccess(
                t('settings.passwordChanged', {
                    defaultValue:
                        'تم تغيير كلمة السر، وسجّلنا خروج باقي الأجهزة.',
                }),
            );
            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');
        } catch (err) {
            showError(
                errorMessage(
                    err,
                    t('settings.passwordChangeFailed', {
                        defaultValue: 'تعذّر تغيير كلمة السر',
                    }),
                ),
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <Stack spacing={2}>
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
            <TextField
                label={t('settings.newPassword', {
                    defaultValue: 'كلمة السر الجديدة',
                })}
                type='password'
                autoComplete='new-password'
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                fullWidth
            />
            <TextField
                label={t('settings.confirmNewPassword', {
                    defaultValue: 'تأكيد كلمة السر الجديدة',
                })}
                type='password'
                autoComplete='new-password'
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                fullWidth
            />
            <Box>
                <Button
                    variant='contained'
                    onClick={submit}
                    disabled={saving}
                    startIcon={
                        saving ? <CircularProgress size={16} /> : undefined
                    }
                >
                    {t('settings.changePasswordSubmit', {
                        defaultValue: 'تغيير كلمة السر',
                    })}
                </Button>
            </Box>
        </Stack>
    );
};

/* ── Privacy + notification toggles ──────────────────────────── */
const TogglesPanel: FunctionComponent<{
    section: 'privacy' | 'notificationPreferences';
    items: { key: string; label: string; hint?: string }[];
}> = ({ section, items }) => {
    const { auth, refreshAuth } = useUser();
    const { t } = useTranslation();
    const [values, setValues] = useState<Record<string, boolean>>(() => {
        const source =
            (auth?.[section] as Record<string, boolean> | undefined) || {};
        return Object.fromEntries(
            items.map((item) => [item.key, Boolean(source[item.key])]),
        );
    });
    const [savingKey, setSavingKey] = useState<string | null>(null);

    const toggle = async (key: string, checked: boolean) => {
        setValues((prev) => ({ ...prev, [key]: checked }));
        setSavingKey(key);
        try {
            await updateAccountSettings({
                [section]: { [key]: checked },
            } as AccountSettings);
            void refreshAuth();
        } catch (err) {
            setValues((prev) => ({ ...prev, [key]: !checked }));
            showError(
                errorMessage(
                    err,
                    t('settings.saveFailed', {
                        defaultValue: 'تعذّر حفظ الإعداد',
                    }),
                ),
            );
        } finally {
            setSavingKey(null);
        }
    };

    return (
        <Stack>
            {items.map((item) => (
                <Box key={item.key} sx={{ py: 0.5 }}>
                    <FormControlLabel
                        control={
                            <Switch
                                checked={Boolean(values[item.key])}
                                disabled={savingKey === item.key}
                                onChange={(e) =>
                                    toggle(item.key, e.target.checked)
                                }
                            />
                        }
                        label={item.label}
                    />
                    {item.hint && (
                        <Typography
                            variant='body2'
                            color='text.secondary'
                            sx={{ ms: 6 }}
                        >
                            {item.hint}
                        </Typography>
                    )}
                </Box>
            ))}
        </Stack>
    );
};

/* ── Appearance: theme + language ────────────────────────────── */
const AppearancePanel: FunctionComponent = () => {
    const { t, i18n } = useTranslation();
    const [mode, setMode] = useState(
        () => localStorage.getItem('theme') || 'light',
    );
    const [lang, setLang] = useState<Lang>(
        () => (localStorage.getItem('lang') as Lang) || 'ar',
    );

    const changeMode = (value: string | null) => {
        if (!value) return;
        setMode(value);
        localStorage.setItem('theme', value);
        // The app shell reads the theme at startup.
        window.location.reload();
    };

    const changeLang = async (value: string | null) => {
        if (!value) return;
        setLang(value as Lang);
        localStorage.setItem('lang', value);
        await loadLanguage(value as Lang);
        void i18n;
    };

    return (
        <Stack spacing={3}>
            <Box>
                <Typography fontWeight={700} mb={1}>
                    {t('settings.theme', { defaultValue: 'المظهر' })}
                </Typography>
                <ToggleButtonGroup
                    exclusive
                    value={mode}
                    onChange={(_, v) => changeMode(v)}
                >
                    <ToggleButton value='light'>
                        {t('settings.themeLight', { defaultValue: 'فاتح' })}
                    </ToggleButton>
                    <ToggleButton value='dark'>
                        {t('settings.themeDark', { defaultValue: 'داكن' })}
                    </ToggleButton>
                </ToggleButtonGroup>
            </Box>
            <Box>
                <Typography fontWeight={700} mb={1}>
                    {t('settings.language', { defaultValue: 'اللغة' })}
                </Typography>
                <ToggleButtonGroup
                    exclusive
                    value={lang}
                    onChange={(_, v) => void changeLang(v)}
                >
                    <ToggleButton value='ar'>العربية</ToggleButton>
                    <ToggleButton value='he'>עברית</ToggleButton>
                    <ToggleButton value='en'>English</ToggleButton>
                </ToggleButtonGroup>
            </Box>
        </Stack>
    );
};

/* ── Data export ─────────────────────────────────────────────── */
const ExportPanel: FunctionComponent = () => {
    const { t } = useTranslation();
    const [saving, setSaving] = useState(false);

    const download = async () => {
        setSaving(true);
        try {
            await exportMyData();
            showSuccess(
                t('settings.exportDone', {
                    defaultValue: 'تم تنزيل بياناتك',
                }),
            );
        } catch (err) {
            showError(
                errorMessage(
                    err,
                    t('settings.exportFailed', {
                        defaultValue: 'تعذّر تصدير البيانات',
                    }),
                ),
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <Stack spacing={2} alignItems='flex-start'>
            <Typography color='text.secondary'>
                {t('settings.exportHint', {
                    defaultValue:
                        'نزّل نسخة من بيانات حسابك وإعلاناتك ورسائلك بصيغة JSON.',
                })}
            </Typography>
            <Button
                variant='contained'
                onClick={download}
                disabled={saving}
                startIcon={
                    saving ? <CircularProgress size={16} /> : undefined
                }
            >
                {t('settings.exportSubmit', {
                    defaultValue: 'تنزيل بياناتي',
                })}
            </Button>
        </Stack>
    );
};


/* ── Link Google ─────────────────────────────────────────────── */
const GooglePanel: FunctionComponent = () => {
    const { auth, refreshAuth } = useUser();
    const { t } = useTranslation();
    const [linking, setLinking] = useState(false);
    const [currentPassword, setCurrentPassword] = useState('');

    if (auth.googleId) {
        return (
            <Typography variant='body2'>
                {t('settings.googleLinked', {
                    defaultValue:
                        'حساب Google مربوط بحسابك، وتقدر تسجّل دخولك فيه مباشرة.',
                })}
            </Typography>
        );
    }

    const onSuccess = async (response: CredentialResponse) => {
        if (!response.credential) return;
        if (!currentPassword) {
            showError(
                t('settings.googlePasswordRequired', {
                    defaultValue: 'أدخل كلمة سرك الحالية أولاً لتأكيد الربط',
                }),
            );
            return;
        }
        setLinking(true);
        try {
            const result = await linkGoogleAccount(
                response.credential,
                currentPassword,
            );
            await refreshAuth();
            setCurrentPassword('');
            showSuccess(
                result?.signInEnabled
                    ? t('settings.googleLinkDone', {
                          defaultValue:
                              'تم ربط حساب Google، وصار بريدك مؤكداً وبريد الاسترداد جاهزاً.',
                      })
                    : t('settings.googleRecoveryOnly', {
                          defaultValue:
                              'حفظنا بريد Google كبريد استرداد مؤكد. الدخول بهذا الحساب غير مفعّل لأن بريده مختلف عن بريد حسابك.',
                      }),
            );
        } catch (err) {
            const code = (
                err as { response?: { data?: { code?: string } } }
            )?.response?.data?.code;
            showError(
                code === 'WRONG_CURRENT_PASSWORD'
                    ? t('settings.wrongCurrentPassword', {
                          defaultValue: 'كلمة السر الحالية غير صحيحة',
                      })
                    : code === 'GOOGLE_ALREADY_LINKED'
                      ? t('settings.googleAlreadyLinked', {
                            defaultValue:
                                'حساب Google هذا مربوط بمستخدم آخر.',
                        })
                      : errorMessage(
                            err,
                            t('settings.googleLinkFailed', {
                                defaultValue: 'تعذّر ربط حساب Google',
                            }),
                        ),
            );
        } finally {
            setLinking(false);
        }
    };

    return (
        <Stack spacing={2} alignItems='flex-start'>
            <Typography variant='body2' color='text.secondary'>
                {t('settings.googleLinkHint', {
                    defaultValue:
                        'اربط حساب Google: إذا كان بنفس بريد حسابك تقدر تسجّل دخولك فيه، وإذا كان ببريد مختلف يُحفظ كبريد استرداد مؤكد فقط بدون دخول. أكّد بكلمة سرك الحالية أولاً.',
                })}
            </Typography>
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
            {linking ? (
                <CircularProgress size={24} />
            ) : (
                <GoogleLogin
                    onSuccess={onSuccess}
                    onError={() =>
                        showError(
                            t('settings.googleLinkFailed', {
                                defaultValue: 'تعذّر ربط حساب Google',
                            }),
                        )
                    }
                />
            )}
        </Stack>
    );
};

const AccountSettingsPanel: FunctionComponent<{
    panel: SettingsPanelKey;
}> = ({ panel }) => {
    const { t } = useTranslation();

    if (panel === 'google') return <GooglePanel />;
    if (panel === 'password') return <PasswordPanel />;
    if (panel === 'privacy') {
        return (
            <TogglesPanel
                section='privacy'
                items={[
                    {
                        key: 'showPhoneOnProfile',
                        label: t('settings.showPhone', {
                            defaultValue: 'إظهار رقم هاتفي في ملفي العام',
                        }),
                        hint: t('settings.showPhoneHint', {
                            defaultValue:
                                'بدون تفعيله لا يظهر هاتفك للزوار، والتواصل يكون عبر رسائل صفقة.',
                        }),
                    },
                    {
                        key: 'showEmailOnProfile',
                        label: t('settings.showEmail', {
                            defaultValue: 'إظهار بريدي الإلكتروني في ملفي العام',
                        }),
                    },
                ]}
            />
        );
    }
    if (panel === 'mail') {
        return (
            <TogglesPanel
                section='notificationPreferences'
                items={[
                    {
                        key: 'emailMessages',
                        label: t('settings.emailMessages', {
                            defaultValue: 'رسائل بريد عند وصول رسالة جديدة',
                        }),
                    },
                    {
                        key: 'emailOffers',
                        label: t('settings.emailOffers', {
                            defaultValue: 'رسائل بريد عند وصول عرض على إعلاناتي',
                        }),
                    },
                    {
                        key: 'emailPromotions',
                        label: t('settings.emailPromotions', {
                            defaultValue: 'رسائل تسويقية وعروض صفقة',
                        }),
                        hint: t('settings.emailPromotionsHint', {
                            defaultValue:
                                'اختياري تماماً، ولا نرسل تسويقاً بدون موافقتك. تقدر تلغي بأي وقت.',
                        }),
                    },
                ]}
            />
        );
    }
    if (panel === 'appearance') return <AppearancePanel />;
    return <ExportPanel />;
};

export default AccountSettingsPanel;
