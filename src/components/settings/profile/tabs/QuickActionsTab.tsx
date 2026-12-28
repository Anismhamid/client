import { FunctionComponent, ReactNode, useState } from 'react';
import {
    Box,
    Card,
    Collapse,
    List,
    ListItemButton,
    Typography,
    alpha,
} from '@mui/material';
import {
    ChevronLeft,
    ChevronRight,
    Download,
    Edit,
    Email,
    Lock,
    QrCode,
    Security,
    SupportAgent,
    Tune,
    Visibility,
    Link as LinkIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import handleRTL from '../../../../locales/handleRTL';
import { path } from '../../../../routes/routes';
import { AMBER, AMBER_DEEP, SectionHeader } from '../ProfileShared';
import { User } from '../../../../interfaces/chat/usersMessages';
import AccountSettingsPanel, {
    SettingsPanelKey,
} from '../../../settings/AccountSettingsPanels';

interface QuickActionsTabProps {
    user: User;
    onEditProfile?: () => void;
    editOpen?: boolean;
}

interface ActionRow {
    key: string;
    icon: ReactNode;
    title: string;
    description: string;
    onClick?: () => void;
    expanded?: boolean;
}

const IconTile: FunctionComponent<{ children: ReactNode; muted?: boolean }> = ({
    children,
    muted,
}) => (
    <Box
        aria-hidden='true'
        sx={(theme) => ({
            width: 40,
            height: 40,
            flexShrink: 0,
            borderRadius: '12px',
            display: 'grid',
            placeItems: 'center',
            bgcolor: muted
                ? alpha(theme.palette.text.secondary, 0.08)
                : alpha(AMBER, 0.14),
            color: muted
                ? 'text.secondary'
                : theme.palette.mode === 'dark'
                  ? AMBER
                  : AMBER_DEEP,
        })}
    >
        {children}
    </Box>
);

const QuickActionsTab: FunctionComponent<QuickActionsTabProps> = ({
    user,
    onEditProfile,
    editOpen = false,
}) => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const dir = handleRTL();
    const [openPanel, setOpenPanel] = useState<SettingsPanelKey | null>(null);
    const Chevron = dir === 'rtl' ? ChevronLeft : ChevronRight;

    const active: ActionRow[] = [
        ...(onEditProfile
            ? [
                  {
                      key: 'edit',
                      icon: <Edit />,
                      title: editOpen
                          ? t('profile.hideEditProfile')
                          : t('profile.showEditProfile'),
                      description: t('profile.actions.editDesc', {
                          defaultValue:
                              'الاسم، الهاتف، العنوان والصورة الشخصية',
                      }),
                      onClick: onEditProfile,
                      expanded: editOpen,
                  },
              ]
            : []),
        {
            key: 'business',
            icon: <QrCode />,
            title: t('profile.myBusinessPages'),
            description: t('profile.actions.businessDesc', {
                defaultValue: 'صفحتك العامة كما يراها المشترون',
            }),
            onClick: () => navigate(`/users/customer/${user?.slug}`),
        },
        {
            key: 'support',
            icon: <SupportAgent />,
            title: t('profile.technicalSupport'),
            description: t('profile.actions.supportDesc', {
                defaultValue: 'تواصل معنا إذا واجهت أي مشكلة',
            }),
            onClick: () => navigate(path.Contact),
        },
    ];

    const settingsRows: (Omit<ActionRow, 'onClick'> & { key: SettingsPanelKey })[] = [
        {
            key: 'google',
            icon: <LinkIcon />,
            title: t('profile.linkGoogle', {
                defaultValue: 'ربط حساب Google',
            }),
            description: 'الدخول بحساب Google وتأكيد بريدك',
        },
        {
            key: 'password',
            icon: <Security />,
            title: t('profile.changePassword'),
            description: 'تغيير كلمة سر حسابك',
        },
        {
            key: 'privacy',
            icon: <Lock />,
            title: t('profile.accountPrivacy'),
            description: 'ما يظهر للزوار في ملفك العام',
        },
        {
            key: 'mail',
            icon: <Email />,
            title: t('profile.mailNotifications'),
            description: 'متى نرسل لك بريداً إلكترونياً',
        },
        {
            key: 'appearance',
            icon: <Visibility />,
            title: t('profile.appearanceSettings'),
            description: 'المظهر الفاتح/الداكن ولغة الموقع',
        },
        {
            key: 'export',
            icon: <Download />,
            title: t('profile.dataExport'),
            description: 'تنزيل نسخة من بياناتك',
        },
    ];

    return (
        <Card variant='outlined' sx={{ borderRadius: '28px 28px 28px 10px', boxShadow: '0 24px 52px -38px rgba(60,58,56,.62)', overflow: 'hidden' }}>
            <SectionHeader
                icon={<Tune />}
                title={t('profile.quickProcedures')}
            />

            <List disablePadding>
                {active.map((row, i) => (
                    <ListItemButton
                        key={row.key}
                        onClick={row.onClick}
                        divider={i < active.length - 1}
                        aria-expanded={row.expanded}
                        sx={{ px: 3, py: 1.75, gap: 2 }}
                    >
                        <IconTile>{row.icon}</IconTile>
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                            <Typography fontWeight={700}>
                                {row.title}
                            </Typography>
                            <Typography variant='body2' color='text.secondary'>
                                {row.description}
                            </Typography>
                        </Box>
                        <Chevron
                            aria-hidden='true'
                            sx={{
                                color: 'text.disabled',
                                transform: row.expanded
                                    ? 'rotate(90deg)'
                                    : 'none',
                                transition: 'transform .2s',
                            }}
                        />
                    </ListItemButton>
                ))}
            </List>

            <List disablePadding>
                {settingsRows.map((row, i) => (
                    <Box
                        key={row.key}
                        sx={(theme) => ({
                            borderTop: `1px solid ${theme.palette.divider}`,
                            borderBottom:
                                i < settingsRows.length - 1
                                    ? `1px solid ${theme.palette.divider}`
                                    : 'none',
                        })}
                    >
                        <ListItemButton
                            onClick={() =>
                                setOpenPanel(
                                    openPanel === row.key ? null : row.key,
                                )
                            }
                            aria-expanded={openPanel === row.key}
                            sx={{ px: 3, py: 1.75, gap: 2 }}
                        >
                            <IconTile>{row.icon}</IconTile>
                            <Box sx={{ flex: 1, minWidth: 0 }}>
                                <Typography fontWeight={700}>
                                    {row.title}
                                </Typography>
                                <Typography
                                    variant='body2'
                                    color='text.secondary'
                                >
                                    {row.description}
                                </Typography>
                            </Box>
                            <Chevron
                                aria-hidden='true'
                                sx={{
                                    color: 'text.disabled',
                                    transform:
                                        openPanel === row.key
                                            ? 'rotate(90deg)'
                                            : 'none',
                                    transition: 'transform .2s',
                                }}
                            />
                        </ListItemButton>
                        <Collapse
                            in={openPanel === row.key}
                            unmountOnExit
                        >
                            <Box sx={{ px: 3, pb: 3, pt: 1 }}>
                                <AccountSettingsPanel panel={row.key} />
                            </Box>
                        </Collapse>
                    </Box>
                ))}
            </List>
        </Card>
    );
};

export default QuickActionsTab;
