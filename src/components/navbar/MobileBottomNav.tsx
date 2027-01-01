import { FunctionComponent, useState } from 'react';
import { Badge, BottomNavigation, BottomNavigationAction, Box, Paper } from '@mui/material';
import HomeIcon from '@mui/icons-material/Home';
import CategoryOutlinedIcon from '@mui/icons-material/CategoryOutlined';
import AddCircleIcon from '@mui/icons-material/AddCircle';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { path } from '../../routes/routes';
import { useUser } from '../../hooks/useUSer';
import { useChat } from '../../hooks/useChat';
import { openCreatePost } from '../../helpers/openCreatePost';
import CategoriesSheet from './CategoriesSheet';
import handleRTL from '../../locales/handleRTL';

/**
 * Mobile bottom bar: Home | Categories | Post (+) | Messages | Account.
 * Publishing and messages used to hide behind a floating gear and in
 * the drawer; they are now one labelled tap away. The unread badge
 * reads the same counter as the top navbar.
 */
const MobileBottomNav: FunctionComponent = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { pathname } = useLocation();
    const { isLoggedIn } = useUser();
    const { unreadCounts } = useChat();
    const totalUnread = Object.values(unreadCounts).reduce((a, b) => a + b, 0);
    const [categoriesOpen, setCategoriesOpen] = useState(false);
    const dir = handleRTL();

    const value =
        pathname === path.Home
            ? 'home'
            : pathname.startsWith(path.MessagesPage) || pathname.startsWith('/chat')
              ? 'messages'
              : pathname === path.Profile
                ? 'account'
                : pathname.startsWith('/category')
                  ? 'categories'
                  : '';

    const goProtected = (to: string) => {
        if (isLoggedIn) navigate(to);
        else navigate(path.Login, { state: { from: to } });
    };

    return (
        <>
            <Paper
                component='nav'
                aria-label={t('accessibility.primaryNavigation', 'التنقل الرئيسي')}
                dir={dir}
                elevation={8}
                sx={{
                    position: 'fixed',
                    bottom: 0,
                    insetInline: 0,
                    zIndex: 1200,
                    display: { xs: 'block', md: 'none' },
                    pb: 'env(safe-area-inset-bottom)',
                }}
            >
                <BottomNavigation value={value} showLabels sx={{ minHeight: 64 }}>
                    <BottomNavigationAction
                        value='home'
                        label={t('home')}
                        icon={<HomeIcon />}
                        onClick={() => navigate(path.Home)}
                        sx={{ minHeight: 56, minWidth: 56 }}
                    />
                    <BottomNavigationAction
                        value='categories'
                        label={t('categories.title')}
                        icon={<CategoryOutlinedIcon />}
                        onClick={() => setCategoriesOpen(true)}
                        sx={{ minHeight: 56, minWidth: 56 }}
                    />
                    <BottomNavigationAction
                        value='post'
                        label={t('mainNav.publish')}
                        icon={
                            <AddCircleIcon
                                sx={{ fontSize: 36, color: 'primary.main' }}
                            />
                        }
                        onClick={openCreatePost}
                        sx={{ minHeight: 56, minWidth: 56 }}
                    />
                    <BottomNavigationAction
                        value='messages'
                        label={t('accountMenu.messages')}
                        icon={
                            <Badge badgeContent={totalUnread} color='error' max={99}>
                                <ChatBubbleOutlineIcon />
                            </Badge>
                        }
                        onClick={() => goProtected(path.MessagesPage)}
                        sx={{ minHeight: 56, minWidth: 56 }}
                    />
                    <BottomNavigationAction
                        value='account'
                        label={t('mainNav.account')}
                        icon={<PersonOutlineIcon />}
                        onClick={() => goProtected(path.Profile)}
                        sx={{ minHeight: 56, minWidth: 56 }}
                    />
                </BottomNavigation>
            </Paper>
            <Box sx={{ display: { xs: 'block', md: 'none' } }}>
                <CategoriesSheet
                    open={categoriesOpen}
                    onClose={() => setCategoriesOpen(false)}
                />
            </Box>
        </>
    );
};

export default MobileBottomNav;
