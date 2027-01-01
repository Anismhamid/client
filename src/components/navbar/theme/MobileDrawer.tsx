import { APP_VERSION } from '../../../version';
import { FunctionComponent, ReactNode, SyntheticEvent } from 'react';
import {
    Box,
    Button,
    Typography,
    IconButton,
    List,
    ListItem,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Divider,
    PaletteMode,
    useTheme,
    Grid,
    Tooltip,
    alpha,
} from '@mui/material';
import { generatePath, NavLink } from 'react-router-dom';
import {
    Brightness4,
    Brightness7,
    Close as CloseIcon,
    Favorite as FavoriteIcon,
    Info as InfoIcon,
    ContactMail as ContactIcon,
    Help as HelpIcon,
    Delete,
    Login as LoginIcon,
    PersonAddAlt as RegisterIcon,
    Settings as SettingsIcon,
    Logout as LogoutIcon,
    Block as BlockIcon,
    NotificationsActive as NotificationsActiveIcon,
    WorkOutline as WorkOutlineIcon,
    Place as PlaceIcon,
    Campaign as CampaignIcon,
    MenuBook as MenuBookIcon,
    List as ListIconMui,
    SavedSearch as SavedSearchIcon,
    LocalOffer as LocalOfferIcon,
} from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import { Capacitor } from '@capacitor/core';

import LanguageSwitcher from '../../../locales/languageSwich';
import handleRTL from '../../../locales/handleRTL';
import { path } from '../../../routes/routes';
import { GradientSwitch } from './GradientSwitch';
import { AuthValues } from '../../../interfaces/authValues';
import { AppSettings } from '../../settings/appSettings';

const openAppSettings = async () => {
    if (!Capacitor.isNativePlatform()) return;
    await AppSettings.open();
};

interface MobileDrawerProps {
    mode: PaletteMode;
    setMobileOpen: (value: boolean) => void;
    expandedMobileMenu: string | false;
    setExpandedMobileMenu: (value: string | false) => void;
    isLoggedIn: boolean;
    handleDrawerToggle: () => void;
    auth: AuthValues;
    isAdmin: boolean;
    handleThemeChange: (
        event: SyntheticEvent<Element, Event>,
        checked: boolean,
    ) => void;
    logout: () => void;
}

/**
 * Secondary drawer only. Primary destinations (home, categories,
 * publish, messages, account) live in the bottom bar, so they are
 * not repeated here. Guests get login/register; signed-in users get
 * account shortcuts and logout; account deletion sits alone in a
 * danger zone at the very bottom.
 */
const MobileDrawer: FunctionComponent<MobileDrawerProps> = ({
    mode,
    setMobileOpen,
    setExpandedMobileMenu,
    isLoggedIn,
    handleDrawerToggle,
    auth,
    handleThemeChange,
    logout,
}) => {
    const { t } = useTranslation();
    const theme = useTheme();
    const dir = handleRTL();

    const handleNavLinkClick = () => {
        setMobileOpen(false);
        setExpandedMobileMenu(false);
    };

    const itemSx = (isDestructive = false) => ({
        borderRadius: '14px',
        minHeight: 50,
        mb: 0.5,
        color: isDestructive
            ? 'error.main'
            : mode === 'dark'
              ? '#FFF8EA'
              : '#3C3A38',
        '& .MuiListItemIcon-root': { color: 'inherit', minWidth: 36 },
        '&.active': {
            backgroundColor: alpha('#B8860B', 0.15),
            color: mode === 'dark' ? '#ffffff' : '#2E2A26',
            fontWeight: 700,
        },
        '&:hover': {
            backgroundColor: isDestructive
                ? alpha(theme.palette.error.main, 0.1)
                : alpha(theme.palette.text.primary, 0.05),
        },
    });

    const sectionTitle = (label: string) => (
        <Typography
            variant='caption'
            sx={{
                display: 'block',
                px: 1,
                pt: 1.5,
                pb: 0.5,
                fontWeight: 800,
                letterSpacing: 0.4,
                color: 'text.secondary',
                textTransform: 'uppercase',
            }}
        >
            {label}
        </Typography>
    );

    const linkItem = (to: string, icon: ReactNode, label: string, destructive = false) => (
        <ListItem disablePadding key={to + label}>
            <ListItemButton
                component={NavLink}
                to={to}
                onClick={handleNavLinkClick}
                sx={itemSx(destructive)}
            >
                <ListItemIcon>{icon}</ListItemIcon>
                <ListItemText
                    primary={label}
                    primaryTypographyProps={{ sx: { fontWeight: 500 } }}
                />
            </ListItemButton>
        </ListItem>
    );

    return (
        <Box
            dir={dir}
            sx={{
                width: { xs: '100%', sm: 320 },
                height: '100%',
                background: theme.palette.background.paper,
                display: 'flex',
                flexDirection: 'column',
            }}
        >
            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    p: 2,
                    borderBottom: `1px solid ${theme.palette.divider}`,
                }}
            >
                <Typography id='mobile-navigation-title' variant='h6' sx={{ fontWeight: 700 }}>
                    {t('navigationMenu') || 'قائمة التنقل'}
                </Typography>
                <IconButton
                    onClick={handleDrawerToggle}
                    aria-label={t('accessibility.closeNavigation')}
                    sx={{ color: 'text.primary', minWidth: 44, minHeight: 44 }}
                >
                    <CloseIcon />
                </IconButton>
            </Box>

            <Box sx={{ flexGrow: 1, overflowY: 'auto', p: 2 }}>
                {/* Guest: login / register first */}
                {!isLoggedIn && (
                    <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
                        <Button
                            component={NavLink}
                            to={path.Login}
                            onClick={handleNavLinkClick}
                            variant='contained'
                            startIcon={<LoginIcon />}
                            sx={{ flex: 1, minHeight: 48 }}
                        >
                            {t('links.login')}
                        </Button>
                        <Button
                            component={NavLink}
                            to={path.Register}
                            onClick={handleNavLinkClick}
                            variant='outlined'
                            startIcon={<RegisterIcon />}
                            sx={{ flex: 1, minHeight: 48 }}
                        >
                            {t('mainNav.register')}
                        </Button>
                    </Box>
                )}

                <List component='nav' aria-label={t('accessibility.primaryNavigation')} sx={{ pt: 0 }}>
                    {isLoggedIn && (
                        <>
                            {sectionTitle(t('mainNav.account'))}
                            {auth.slug &&
                                linkItem(
                                    generatePath(path.CustomerProfile, {
                                        slug: encodeURIComponent(auth.slug),
                                    }),
                                    <ListIconMui />,
                                    t('footer.myListings'),
                                )}
                            {linkItem(path.Favorite, <FavoriteIcon />, t('favorites'))}
                            {linkItem(path.smartSearch, <SavedSearchIcon />, t('smartSearch', 'البحث الذكي'))}
                            {linkItem(path.BlockedUsers, <BlockIcon />, t('accountMenu.blockedUsers'))}
                            {Capacitor.isNativePlatform() && (
                                <ListItem disablePadding>
                                    <ListItemButton onClick={openAppSettings} sx={itemSx()}>
                                        <ListItemIcon>
                                            <NotificationsActiveIcon />
                                        </ListItemIcon>
                                        <ListItemText
                                            primary={t('notificationSettings') || 'إعدادات الإشعارات'}
                                            primaryTypographyProps={{ sx: { fontWeight: 500 } }}
                                        />
                                    </ListItemButton>
                                </ListItem>
                            )}
                            {linkItem(path.Profile, <SettingsIcon />, t('account-management'))}
                        </>
                    )}

                    {sectionTitle(t('categories.title'))}
                    {linkItem(path.jobs, <WorkOutlineIcon />, t('links.jobs'))}
                    {linkItem(path.Nearby, <PlaceIcon />, t('ideas.nav.nearby'))}
                    {linkItem(path.Wanted, <CampaignIcon />, t('ideas.nav.wanted'))}
                    {linkItem(path.DiscountsAndOffers, <LocalOfferIcon />, t('mainNav.discounts'))}
                    {linkItem(path.Guide, <MenuBookIcon />, t('guide.nav'))}

                    <Divider sx={{ my: 1.5 }} />
                    {linkItem(path.About, <InfoIcon />, t('links.about'))}
                    {linkItem(path.Contact, <ContactIcon />, t('links.contact'))}
                    {linkItem(path.SellingHelp, <HelpIcon />, t('help'))}

                    {isLoggedIn && (
                        <>
                            <Divider sx={{ my: 1.5 }} />
                            <ListItem disablePadding>
                                <ListItemButton
                                    onClick={() => {
                                        handleNavLinkClick();
                                        logout();
                                    }}
                                    sx={itemSx()}
                                >
                                    <ListItemIcon>
                                        <LogoutIcon />
                                    </ListItemIcon>
                                    <ListItemText
                                        primary={t('accountMenu.logout')}
                                        primaryTypographyProps={{ sx: { fontWeight: 600 } }}
                                    />
                                </ListItemButton>
                            </ListItem>

                            {/* Danger zone: deletion is isolated from
                                everyday actions. */}
                            <Box
                                sx={{
                                    mt: 3,
                                    p: 1,
                                    borderRadius: 2,
                                    border: '1px solid',
                                    borderColor: 'error.light',
                                }}
                            >
                                <Typography
                                    variant='caption'
                                    sx={{ display: 'block', px: 1, pb: 0.5, fontWeight: 800, color: 'error.main', textTransform: 'uppercase' }}
                                >
                                    {t('mainNav.dangerZone')}
                                </Typography>
                                {linkItem(path.DeleteAccount, <Delete color='error' />, t('pages.deleteAccount.title'), true)}
                            </Box>
                        </>
                    )}
                </List>
            </Box>

            <Box
                sx={{
                    borderTop: `1px solid ${theme.palette.divider}`,
                    backgroundColor: mode === 'dark' ? 'rgba(0,0,0,0.2)' : 'rgba(0,0,0,0.02)',
                    p: 2,
                    pb: 1,
                }}
            >
                <Grid container spacing={2} alignItems='center'>
                    <Grid size={{ xs: 6 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
                            {mode === 'dark' ? (
                                <Brightness4 sx={{ color: 'text.primary' }} />
                            ) : (
                                <Brightness7 sx={{ color: '#B8860B' }} />
                            )}
                            <GradientSwitch
                                checked={mode === 'dark'}
                                onChange={handleThemeChange}
                                slotProps={{ input: { 'aria-label': t('accessibility.toggleTheme') } }}
                                sx={{ m: 0 }}
                            />
                        </Box>
                    </Grid>
                    <Grid size={{ xs: 6 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Tooltip children={<LanguageSwitcher />} title={t('language')} />
                        </Box>
                    </Grid>
                    <Grid size={{ xs: 12 }}>
                        <Box textAlign='center' pt={1} borderTop={`1px dashed ${theme.palette.divider}`}>
                            <Typography variant='caption' color='text.secondary'>
                                © {new Date().getFullYear()} {t('footer.siteName')} - {t('allRightsReserved')}
                            </Typography>
                            <Typography variant='caption' color='text.disabled' display='block'>
                                {t('footer.version', { version: APP_VERSION })}
                            </Typography>
                        </Box>
                    </Grid>
                </Grid>
            </Box>
        </Box>
    );
};

export default MobileDrawer;
