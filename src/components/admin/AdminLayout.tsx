import {
    alpha,
    AppBar,
    Box,
    Breadcrumbs,
    ButtonBase,
    Divider,
    Drawer,
    IconButton,
    List,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Toolbar,
    Tooltip,
    Typography,
    useMediaQuery,
    useTheme,
} from '@mui/material';

import {
    Dashboard,
    Group,
    Campaign,
    Report,
    Security,
    ManageSearch,
    Notifications,
    Work,
    Menu as MenuIcon,
    Home,
    NavigateNext,
} from '@mui/icons-material';

import { Outlet, useLocation, useNavigate } from 'react-router-dom';

import { motion, AnimatePresence } from 'framer-motion';

import { useCallback, useMemo, useState, type ReactNode } from 'react';

import { useTranslation } from 'react-i18next';

import { path } from '../../routes/routes';

import { useUser } from '../../hooks/useUSer';
import RoleType from '../../interfaces/UserType';
import type { StaffPermission } from '../../services/usersServices';

// ============================================================
// Constants
// ============================================================

const DRAWER_WIDTH = 280;
const COLLAPSED_DRAWER_WIDTH = 76;
const MOBILE_DRAWER_WIDTH = 300;
const ADMIN_GOLD = '#B8860B';
const ADMIN_BROWN = '#8B4513';
const ADMIN_GRADIENT = `linear-gradient(135deg, ${ADMIN_GOLD} 0%, ${ADMIN_BROWN} 100%)`;

// ============================================================
// Types
// ============================================================

interface AdminMenuItem {
    labelKey: string;
    fallbackLabel: string;
    path: string;
    icon: ReactNode;
    children?: AdminMenuItem[];
    /**
     * Staff permission required to see this section.
     * Undefined = always visible. Admins see everything
     * regardless (their permissions are implicit).
     */
    permission?: StaffPermission;
}

// ============================================================
// Motion
// ============================================================

const pageVariants = {
    initial: {
        opacity: 0,
        y: 12,
    },

    animate: {
        opacity: 1,
        y: 0,
    },

    exit: {
        opacity: 0,
        y: -8,
    },
};

// ============================================================
// Admin Menu
// ============================================================

const ADMIN_MENU: AdminMenuItem[] = [
    {
        labelKey: 'admin.dashboardTitle',
        fallbackLabel: 'لوحة التحكم',
        path: path.Admin,
        icon: <Dashboard />,
    },

    {
        labelKey: 'admin.users',
        fallbackLabel: 'المستخدمون',
        path: path.AdminUsers,
        icon: <Group />,
        permission: 'canManageUsers',
    },

    {
        labelKey: 'admin.posts',
        fallbackLabel: 'الإعلانات',
        path: path.AdminPosts,
        icon: <Campaign />,
        permission: 'canReviewPosts',
    },

    {
        labelKey: 'admin.reports',
        fallbackLabel: 'التقارير',
        path: path.AdminReports,
        icon: <Report />,
        permission: 'canManageReports',
    },

    {
        labelKey: 'admin.jobsTitle',
        fallbackLabel: 'الوظائف',
        path: path.AdminJobs,
        icon: <Work />,
        // Jobs and blog share canManageBlog; there is no
        // separate blog entry in this sidebar.
        permission: 'canManageBlog',
    },

    {
        labelKey: 'admin.security',
        fallbackLabel: 'الأمان',
        path: path.AdminSecurity,
        icon: <Security />,
        children: [
            {
                labelKey: 'admin.auditLogs',
                fallbackLabel: 'سجل التدقيق',
                path: path.AdminAuditLogs,
                icon: <ManageSearch />,
                permission: 'canViewMessageAuditLogs',
            },

            {
                labelKey: 'admin.investigation',
                fallbackLabel: 'التحقيق بالرسائل',
                path: path.AdminMessageInvestigation,
                icon: <Security />,
                permission: 'canViewMessages',
            },
        ],
    },

    {
        labelKey: 'admin.notifications',
        fallbackLabel: 'الإشعارات',
        path: path.AdminNotifications,
        icon: <Notifications />,
        permission: 'canSendBroadcast',
    },


];

// ============================================================
// Component
// ============================================================

const AdminLayout = () => {
    const theme = useTheme();

    const navigate = useNavigate();

    const location = useLocation();

    const { t, i18n } = useTranslation();

    const isMobile = useMediaQuery(theme.breakpoints.down('md'));

    const [mobileOpen, setMobileOpen] = useState(false);

    const [collapsed, setCollapsed] = useState(false);

    const { auth, isAuthLoading } = useUser();

    // Hide admin sections the current staff member has no
    // permission for. Admins see everything; while auth is
    // still loading, show everything to avoid a flicker for
    // the (most common) admin. Server routes enforce the
    // same permissions, so this is presentation only.
    const visibleMenu = useMemo<AdminMenuItem[]>(() => {
        if (isAuthLoading || auth.role === RoleType.Admin) {
            return ADMIN_MENU;
        }

        const canSee = (item: AdminMenuItem): boolean =>
            !item.permission ||
            auth.permissions?.[item.permission] === true;

        return ADMIN_MENU.flatMap((item) => {
            if (item.children?.length) {
                const children = item.children.filter(canSee);
                // A parent section (e.g. Security) shows only
                // when at least one of its children is visible.
                return children.length
                    ? [{ ...item, children }]
                    : [];
            }
            return canSee(item) ? [item] : [];
        });
    }, [auth, isAuthLoading]);

    // ========================================================
    // Direction
    // ========================================================

    const isRTL =
        i18n.dir?.() === 'rtl' ||
        ['ar', 'he'].includes(i18n.language?.split('-')[0] ?? '');

    const direction = isRTL ? 'rtl' : 'ltr';

    // ========================================================
    // Active path
    // ========================================================

    const isPathActive = useCallback(
        (menuPath: string): boolean => {
            if (menuPath === path.Admin) {
                return location.pathname === path.Admin;
            }

            return (
                location.pathname === menuPath ||
                location.pathname.startsWith(`${menuPath}/`)
            );
        },
        [location.pathname],
    );

    // ========================================================
    // Menu item active state
    // ========================================================

    const isMenuItemActive = useCallback(
        (item: AdminMenuItem): boolean => {
            if (isPathActive(item.path)) {
                return true;
            }

            if (item.children?.length) {
                return item.children.some((child) => isPathActive(child.path));
            }

            return false;
        },
        [isPathActive],
    );

    // ========================================================
    // Navigation
    // ========================================================

    const handleNavigate = useCallback(
        (targetPath: string) => {
            if (isMobile) {
                setMobileOpen(false);
            }

            navigate(targetPath);
        },
        [isMobile, navigate],
    );

    // ========================================================
    // Breadcrumbs
    // ========================================================

    const breadcrumbs = useMemo(() => {
        const result: Array<{
            label: string;
            path?: string;
        }> = [
            {
                label: t('admin.home', 'الرئيسية'),
                path: path.Admin,
            },
        ];

        // Dashboard
        if (location.pathname === path.Admin) {
            result.push({
                label: t('admin.dashboardTitle', 'لوحة التحكم'),
            });

            return result;
        }

        const findMenuItem = (
            items: AdminMenuItem[],
        ): AdminMenuItem | undefined => {
            for (const item of items) {
                if (item.children?.length) {
                    const child = findMenuItem(item.children);

                    if (child) {
                        return child;
                    }
                }

                if (item.path !== path.Admin && isPathActive(item.path)) {
                    return item;
                }
            }

            return undefined;
        };

        const activeItem = findMenuItem(ADMIN_MENU);

        if (activeItem) {
            result.push({
                label: t(activeItem.labelKey, activeItem.fallbackLabel),
            });
        }

        return result;
    }, [isPathActive, location.pathname, t]);

    // ========================================================
    // Sidebar
    // ========================================================

    const sidebarContent = (
        <Box
            sx={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                color: '#FFF8EC',
                background:
                    'radial-gradient(420px 240px at 85% -60px, rgba(184,134,11,.42), transparent 65%), linear-gradient(180deg, #3C3A38 0%, #2C2723 58%, #211D1A 100%)',
                direction,
            }}
        >
            {/* ==================================================
                Brand
            ================================================== */}

            <Box
                sx={{
                    minHeight: 72,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent:
                        collapsed && !isMobile ? 'center' : 'space-between',
                    px: collapsed && !isMobile ? 1 : 2,
                    borderBottom: `1px solid ${alpha('#fff', 0.1)}`,
                }}
            >
                <ButtonBase
                    onClick={() => handleNavigate(path.Admin)}
                    sx={{
                        borderRadius: '18px 18px 18px 7px',
                        px: 1,
                        py: 0.5,
                    }}
                >
                    <Box
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1.2,
                        }}
                    >
                        <Box
                            sx={{
                                width: 46,
                                height: 46,
                                flexShrink: 0,
                                borderRadius: '17px 17px 17px 6px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                background: ADMIN_GRADIENT,
                                color: '#fff',
                                boxShadow: `0 14px 28px -14px ${alpha(ADMIN_GOLD, 0.95)}`,
                                fontWeight: 900,
                                fontSize: 21,
                            }}
                        >
                            ص
                        </Box>

                        {(!collapsed || isMobile) && (
                            <Box
                                sx={{
                                    textAlign: isRTL ? 'right' : 'left',
                                }}
                            >
                                <Typography fontWeight={800} lineHeight={1.1}>
                                    صفقة
                                </Typography>

                                <Typography
                                    variant='caption'
                                    sx={{ color: alpha('#FFF8EC', 0.68), fontWeight: 700 }}
                                >
                                    {t('admin.center', 'مركز الإدارة')}
                                </Typography>
                            </Box>
                        )}
                    </Box>
                </ButtonBase>
            </Box>

            {/* ==================================================
                Navigation
            ================================================== */}

            <Box
                sx={{
                    flex: 1,
                    overflowY: 'auto',
                    py: 1.5,
                }}
            >
                <List
                    disablePadding
                    sx={{
                        px: collapsed && !isMobile ? 1 : 1.5,
                    }}
                >
                    {visibleMenu.map((item) => {
                        const active = isMenuItemActive(item);

                        const hasChildren = Boolean(item.children?.length);

                        const targetPath =
                            hasChildren && item.path === path.AdminSecurity
                                ? (item.children?.find(
                                      (child) =>
                                          child.path ===
                                          path.AdminAuditLogs,
                                  )?.path ??
                                  item.children?.[0]?.path ??
                                  item.path)
                                : item.path;

                        return (
                            <Box key={item.path}>
                                {/* Main item */}

                                <Tooltip
                                    title={
                                        collapsed && !isMobile
                                            ? t(
                                                  item.labelKey,
                                                  item.fallbackLabel,
                                              )
                                            : ''
                                    }
                                    placement={isRTL ? 'left' : 'right'}
                                    arrow
                                >
                                    <ListItemButton
                                        selected={active}
                                        onClick={() =>
                                            handleNavigate(targetPath)
                                        }
                                        sx={{
                                            minHeight: 52,
                                            mb: 0.65,
                                            borderRadius: '17px 17px 17px 7px',
                                            color: alpha('#FFF8EC', 0.82),

                                            justifyContent:
                                                collapsed && !isMobile
                                                    ? 'center'
                                                    : 'initial',

                                            '&.Mui-selected': {
                                                background: ADMIN_GRADIENT,
                                                color: '#fff',
                                                boxShadow: `0 16px 30px -16px ${alpha(ADMIN_GOLD, 0.95)}`,

                                                '& .MuiListItemIcon-root': {
                                                    color: '#fff',
                                                },
                                            },

                                            '&:hover': {
                                                bgcolor: alpha('#fff', 0.08),
                                                color: '#fff',
                                            },
                                        }}
                                    >
                                        <ListItemIcon
                                            sx={{
                                                minWidth:
                                                    collapsed && !isMobile
                                                        ? 0
                                                        : 42,

                                                justifyContent: 'center',

                                                color: active
                                                    ? '#fff'
                                                    : alpha('#FFF8EC', 0.62),
                                            }}
                                        >
                                            {item.icon}
                                        </ListItemIcon>

                                        {(!collapsed || isMobile) && (
                                            <ListItemText
                                                primary={t(
                                                    item.labelKey,
                                                    item.fallbackLabel,
                                                )}
                                                primaryTypographyProps={{
                                                    fontWeight: active
                                                        ? 700
                                                        : 500,
                                                }}
                                            />
                                        )}
                                    </ListItemButton>
                                </Tooltip>

                                {/* ==================================================
                                    Children
                                ================================================== */}

                                {hasChildren &&
                                    active &&
                                    (!collapsed || isMobile) && (
                                        <List
                                            disablePadding
                                            sx={{
                                                marginInlineStart: 2,
                                                mt: 0.5,
                                                mb: 1,

                                                borderInlineStart: `2px solid ${alpha(ADMIN_GOLD, 0.42)}`,
                                            }}
                                        >
                                            {item.children!.map((child) => {
                                                const childActive =
                                                    isPathActive(child.path);

                                                return (
                                                    <ListItemButton
                                                        key={child.path}
                                                        selected={childActive}
                                                        onClick={() =>
                                                            handleNavigate(
                                                                child.path,
                                                            )
                                                        }
                                                        sx={{
                                                            minHeight: 46,
                                                            mx: 1,
                                                            mb: 0.35,
                                                            borderRadius: '14px 14px 14px 6px',
                                                            color: alpha('#FFF8EC', 0.78),

                                                            '&.Mui-selected': {
                                                                bgcolor: alpha(ADMIN_GOLD, 0.24),
                                                                color: '#FFE7A8',

                                                                '& .MuiListItemIcon-root':
                                                                    {
                                                                        color: '#FFE7A8',
                                                                    },
                                                            },

                                                            '&:hover': {
                                                                bgcolor: alpha('#fff', 0.08),
                                                                color: '#fff',
                                                            },
                                                        }}
                                                    >
                                                        <ListItemIcon
                                                            sx={{
                                                                minWidth: 34,
                                                                color: childActive
                                                                    ? '#FFE7A8'
                                                                    : alpha('#FFF8EC', 0.58),
                                                            }}
                                                        >
                                                            {child.icon}
                                                        </ListItemIcon>

                                                        <ListItemText
                                                            primary={t(
                                                                child.labelKey,
                                                                child.fallbackLabel,
                                                            )}
                                                            primaryTypographyProps={{
                                                                variant:
                                                                    'body2',
                                                                fontWeight:
                                                                    childActive
                                                                        ? 700
                                                                        : 400,
                                                            }}
                                                        />
                                                    </ListItemButton>
                                                );
                                            })}
                                        </List>
                                    )}
                            </Box>
                        );
                    })}
                </List>
            </Box>

            {/* ==================================================
                Bottom
            ================================================== */}

            <Divider sx={{ borderColor: alpha('#fff', 0.1) }} />

            <Box sx={{ p: 1.5 }}>
                <Tooltip
                    title={
                        collapsed && !isMobile
                            ? t('admin.backToHome', 'العودة للموقع')
                            : ''
                    }
                    placement={isRTL ? 'left' : 'right'}
                    arrow
                >
                    <ListItemButton
                        onClick={() => handleNavigate(path.Home)}
                        sx={{
                            minHeight: 50,
                            borderRadius: '16px 16px 16px 7px',
                            color: alpha('#FFF8EC', 0.84),
                            '&:hover': { bgcolor: alpha('#fff', 0.08), color: '#fff' },
                            justifyContent:
                                collapsed && !isMobile ? 'center' : 'initial',
                        }}
                    >
                        <ListItemIcon
                            sx={{
                                minWidth: collapsed && !isMobile ? 0 : 42,

                                justifyContent: 'center',
                            }}
                        >
                            <Home />
                        </ListItemIcon>

                        {(!collapsed || isMobile) && (
                            <ListItemText
                                primary={t('admin.backToHome', 'العودة للموقع')}
                            />
                        )}
                    </ListItemButton>
                </Tooltip>
            </Box>
        </Box>
    );

    const NAVBAR_HEIGHT = {
        xs: 60,
        md: 68,
    };

    // ========================================================
    // Render
    // ========================================================

    return (
        <Box
            sx={{
                minHeight: '100vh',
                display: 'flex',
                background:
                    theme.palette.mode === 'dark'
                        ? 'radial-gradient(760px 360px at 88% -80px, rgba(184,134,11,.2), transparent 65%), linear-gradient(180deg, #211D1A, #171412)'
                        : 'radial-gradient(780px 380px at 88% -90px, rgba(184,134,11,.22), transparent 65%), radial-gradient(560px 320px at 0% 14%, rgba(139,69,19,.09), transparent 60%), linear-gradient(180deg, #FFF9EE, #FFFDF8 42%, #F8EFE1)',
                direction,
            }}
        >
            {/* ==================================================
                Desktop Drawer
            ================================================== */}

            {!isMobile && (
                <Drawer
                    variant='permanent'
                    anchor={isRTL ? 'right' : 'left'}
                    sx={{
                        width: collapsed
                            ? COLLAPSED_DRAWER_WIDTH
                            : DRAWER_WIDTH,

                        flexShrink: 0,

                        '& .MuiDrawer-paper': {
                            width: collapsed
                                ? COLLAPSED_DRAWER_WIDTH
                                : DRAWER_WIDTH,
                            top: NAVBAR_HEIGHT,
                            height: {
                                xs: `calc(100dvh - ${NAVBAR_HEIGHT.xs}px)`,
                                md: `calc(100dvh - ${NAVBAR_HEIGHT.md}px)`,
                            },
                            boxSizing: 'border-box',
                            border: 0,
                            boxShadow: '24px 0 60px -42px rgba(60,58,56,.75)',
                            borderInlineEnd: isRTL
                                ? 'none'
                                : `1px solid ${theme.palette.divider}`,
                            borderInlineStart: isRTL
                                ? `1px solid ${theme.palette.divider}`
                                : 'none',
                            transition: theme.transitions.create('width'),
                        },
                    }}
                >
                    {sidebarContent}
                </Drawer>
            )}

            {/* ==================================================
                Mobile Drawer
            ================================================== */}

            {isMobile && (
                <Drawer
                    variant='temporary'
                    open={mobileOpen}
                    onClose={() => setMobileOpen(false)}
                    anchor={isRTL ? 'right' : 'left'}
                    ModalProps={{
                        keepMounted: true,
                    }}
                    sx={{
                        '& .MuiDrawer-paper': {
                            width: MOBILE_DRAWER_WIDTH,
                            boxSizing: 'border-box',
                            borderRadius: isRTL ? '28px 0 0 28px' : '0 28px 28px 0',
                            overflow: 'hidden',
                        },
                    }}
                >
                    {sidebarContent}
                </Drawer>
            )}

            {/* ==================================================
                Main
            ================================================== */}

            <Box
                component='div'
                sx={{
                    flexGrow: 1,
                    minWidth: 0,
                    minHeight: '100vh',
                    width: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                }}
            >
                {/* ==================================================
                    Header
                ================================================== */}

                <AppBar
                    position='sticky'
                    elevation={0}
                    color='inherit'
                    sx={{
                        top: NAVBAR_HEIGHT,
                        borderBottom: `1px solid ${alpha(ADMIN_GOLD, 0.2)}`,
                        bgcolor: alpha(theme.palette.background.paper, 0.86),
                        backdropFilter: 'blur(18px)',

                        zIndex: theme.zIndex.drawer - 1,
                    }}
                >
                    <Toolbar
                        sx={{
                            minHeight: {
                                xs: 64,
                                md: 72,
                            },
                            gap: 1,
                        }}
                    >
                        <IconButton
                            onClick={() => {
                                if (isMobile) {
                                    setMobileOpen(true);
                                } else {
                                    setCollapsed((value) => !value);
                                }
                            }}
                            aria-label={t('admin.toggleSidebar', 'فتح القائمة')}
                            sx={{ width: 48, height: 48, borderRadius: '16px 16px 16px 6px', color: ADMIN_BROWN, bgcolor: alpha(ADMIN_GOLD, 0.12) }}
                        >
                            <MenuIcon />
                        </IconButton>

                        <Box
                            sx={{
                                flex: 1,
                                minWidth: 0,
                            }}
                        >
                            <Typography variant='h6' fontWeight={900} noWrap sx={{ letterSpacing: '-0.02em' }}>
                                {t('admin.title', 'مركز إدارة صفقة')}
                            </Typography>

                            <Typography
                                variant='caption'
                                color='text.secondary'
                                noWrap
                            >
                                {t(
                                    'admin.subtitle',
                                    'إدارة المستخدمين والإعلانات والأمان والإشعارات',
                                )}
                            </Typography>
                        </Box>

                        <Tooltip title={t('admin.backToHome', 'العودة للموقع')}>
                            <IconButton
                                onClick={() => handleNavigate(path.Home)}
                                sx={{ width: 48, height: 48, borderRadius: '16px 16px 16px 6px', color: '#fff', background: ADMIN_GRADIENT, boxShadow: `0 14px 28px -16px ${alpha(ADMIN_GOLD, 0.95)}`, '&:hover': { background: ADMIN_GRADIENT, filter: 'brightness(1.07)' } }}
                            >
                                <Home />
                            </IconButton>
                        </Tooltip>
                    </Toolbar>
                </AppBar>

                {/* ==================================================
                    Breadcrumbs
                ================================================== */}

                <Box
                    sx={{
                        px: {
                            xs: 2,
                            sm: 3,
                            md: 4,
                        },
                        pt: 2,
                    }}
                >
                    <Breadcrumbs
                        separator={
                            <NavigateNext
                                fontSize='small'
                                sx={
                                    isRTL
                                        ? {
                                              transform: 'rotate(180deg)',
                                          }
                                        : undefined
                                }
                            />
                        }
                        aria-label='breadcrumb'
                    >
                        {breadcrumbs.map((breadcrumb, index) => {
                            const last = index === breadcrumbs.length - 1;

                            return (
                                <ButtonBase
                                    key={`${breadcrumb.label}-${index}`}
                                    disabled={last || !breadcrumb.path}
                                    onClick={() =>
                                        breadcrumb.path &&
                                        navigate(breadcrumb.path)
                                    }
                                    sx={{
                                        borderRadius: 1,
                                        px: 0.5,
                                        py: 0.25,
                                    }}
                                >
                                    <Typography
                                        variant='body2'
                                        color={
                                            last
                                                ? 'text.primary'
                                                : 'text.secondary'
                                        }
                                        fontWeight={last ? 700 : 400}
                                    >
                                        {breadcrumb.label}
                                    </Typography>
                                </ButtonBase>
                            );
                        })}
                    </Breadcrumbs>
                </Box>

                {/* ==================================================
                    Page Content
                ================================================== */}

                <Box
                    sx={{
                        flex: 1,
                        width: '100%',
                        px: {
                            xs: 2,
                            sm: 3,
                            md: 4,
                        },
                        py: {
                            xs: 2,
                            sm: 3,
                            md: 4,
                        },
                        overflow: 'visible',
                        '& .MuiPaper-root, & .MuiCard-root': {
                            borderRadius: '26px 26px 26px 10px',
                        },
                        '& .MuiTableContainer-root': {
                            borderRadius: '24px 24px 24px 10px',
                            border: `1px solid ${alpha(ADMIN_GOLD, 0.18)}`,
                            boxShadow: '0 24px 54px -40px rgba(60,58,56,.62)',
                        },
                        '& .MuiTableHead-root .MuiTableCell-root': {
                            background: `linear-gradient(135deg, ${alpha(ADMIN_GOLD, 0.16)}, ${alpha(ADMIN_BROWN, 0.08)})`,
                            color: theme.palette.text.primary,
                            fontWeight: 900,
                            borderBottom: `1px solid ${alpha(ADMIN_GOLD, 0.24)}`,
                        },
                        '& .MuiTableBody-root .MuiTableRow-root': {
                            transition: 'background-color .18s ease',
                            '&:hover': { backgroundColor: alpha(ADMIN_GOLD, 0.055) },
                        },
                        '& .MuiOutlinedInput-root': {
                            borderRadius: '16px 16px 16px 7px',
                            backgroundColor: alpha(theme.palette.background.paper, 0.82),
                        },
                        '& .MuiButton-root': { borderRadius: 999, fontWeight: 800 },
                        '& .MuiChip-root': { fontWeight: 800 },
                        '@media (prefers-reduced-motion: reduce)': {
                            '& *': { transition: 'none !important' },
                        },
                    }}
                >
                    <AnimatePresence mode='wait'>
                        <motion.div
                            key={location.pathname}
                            variants={pageVariants}
                            initial='initial'
                            animate='animate'
                            exit='exit'
                            transition={{
                                duration: 0.22,
                                ease: 'easeOut',
                            }}
                            style={{
                                width: '100%',
                            }}
                        >
                            {/* IMPORTANT:
                                Admin routes render here.
                            */}
                            <Outlet />
                        </motion.div>
                    </AnimatePresence>
                </Box>
            </Box>
        </Box>
    );
};

export default AdminLayout;
