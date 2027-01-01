import { useCallback, useEffect, useState } from 'react';
import {
    Grid,
    Box,
    Paper,
    Typography,
    useMediaQuery,
    useTheme,
    IconButton,
    Avatar,
    alpha,
    Container,
    Drawer,
    Menu,
    MenuItem,
    Tooltip,
} from '@mui/material';
import ArrowBackIosNewIcon from '@mui/icons-material/ArrowBackIosNew';
import ForumTwoToneIcon from '@mui/icons-material/ForumTwoTone';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import { m, AnimatePresence } from 'framer-motion';
import ChatList from './ChatList';
import handleRTL from '../../../locales/handleRTL';
import { useTranslation } from 'react-i18next';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { path } from '../../../routes/routes';
import { useUser } from '../../../hooks/useUSer';
import api from '../../../services/api';
import { useChat } from '../../../hooks/useChat';
import { presenceLabel, resolvePresence } from './presence';
import BlockButton from '../../reports/BlockButton';
import ReportModal from '../../reports/ReportModal';
import { BaseUser } from '../../../interfaces/chat/chatUser';
import ChatSidePanel from './ChatSidePanel';
import ChatBox from './ChatBox';

const MessagesPage = () => {
    const [selectedUser, setSelectedUser] = useState<BaseUser | null>(null);
    const { t, i18n } = useTranslation();
    const [searchParams, setSearchParams] = useSearchParams();
    const { presence, socketConnected } = useChat();
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('md'));
    const { auth } = useUser();
    const dir = handleRTL();
    const [optionsAnchor, setOptionsAnchor] = useState<null | HTMLElement>(
        null,
    );
    const [reportOpen, setReportOpen] = useState(false);
    const [sellerInfoOpen, setSellerInfoOpen] = useState(false);

    // Deep link from a message notification: /messages/chat?userId=…
    // (also reached via the /chat and /chat/:userId redirects).
    const deepLinkUserId =
        searchParams.get('userId') ?? searchParams.get('chatId');

    useEffect(() => {
        if (!deepLinkUserId) {
            // Browser back from a conversation returns to the list.
            setSelectedUser(null);
            return;
        }
        if (!auth?._id) return;
        let cancelled = false;
        api.get('/messages/conversations')
            .then(({ data }) => {
                if (cancelled) return;
                const conversations = Array.isArray(data?.conversations)
                    ? data.conversations
                    : [];
                const conversation = conversations.find(
                    (item: { user?: BaseUser }) =>
                        item.user?._id === deepLinkUserId,
                );
                if (conversation?.user?._id) {
                    setSelectedUser(conversation.user);
                }
            })
            .catch((error) =>
                console.error('Failed to open deep-linked chat:', error),
            );
        return () => {
            cancelled = true;
        };
    }, [deepLinkUserId, auth?._id]);

    const handleSelectChat = useCallback(
        (user: BaseUser) => {
            setSelectedUser(user);
            // Push the conversation into history so browser/mobile
            // back returns to the conversation list, not off-page.
            setSearchParams({ userId: String(user._id) });
        },
        [setSearchParams],
    );

    const handleBackToList = useCallback(() => {
        setSelectedUser(null);
        setSearchParams({}, { replace: true });
    }, [setSearchParams]);

    if (!auth?._id) return <Navigate to={path.Login} replace />;

    const currentUser = {
        _id: auth._id as string,
        name: { first: auth.name.first, last: auth.name.last },
        email: auth.email as string,
        role: auth.role as string,
        status: auth.status as boolean,
    };

    return (
        <Box
            dir={dir}
            sx={{
                height: {
                    xs: 'calc(100dvh - 60px)',
                    md: 'calc(100dvh - 68px)',
                },
                minHeight: 0,
                width: '100%',
                overflow: 'hidden',
                bgcolor: 'background.default',
            }}
        >
            <Container
                maxWidth={false}
                disableGutters
                sx={{
                    height: '100%',
                    py: { xs: 0, md: 2 },
                    px: { xs: 0, md: 2 },
                }}
            >
                <Paper
                    elevation={isMobile ? 0 : 2}
                    sx={{
                        height: '100%',
                        display: 'flex',
                        borderRadius: isMobile ? 0 : '26px',
                        border: isMobile ? 'none' : '1px solid',
                        borderColor: 'divider',
                        boxShadow: isMobile ? 'none' : '0 24px 60px -34px rgba(92,58,18,0.45)',
                        overflow: 'hidden',
                        bgcolor: 'background.paper',
                        transition: 'all 0.3s ease',
                    }}
                >
                    <Grid container sx={{ height: '100%', width: '100%' }}>
                        {/* Sidebar - Chat List */}
                        <AnimatePresence mode='wait'>
                            {(!isMobile || !selectedUser) && (
                                <Grid
                                    key='chat-list'
                                    size={{
                                        xs: 12,
                                        sm: 12,
                                        md: 4,
                                        lg: 3.5,
                                    }}
                                    sx={{
                                        height: '100%',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        borderRight: {
                                            xs: 0,
                                            md: `1px solid ${alpha(theme.palette.divider, 0.6)}`,
                                        },
                                        bgcolor: 'background.paper',
                                        position: 'relative',
                                    }}
                                >
                                    <ChatList
                                        currentUser={currentUser}
                                        onSelectChat={handleSelectChat}
                                        selectedUserId={selectedUser?._id}
                                    />
                                </Grid>
                            )}
                        </AnimatePresence>

                        {/* Main Area */}
                        <Grid
                            size={{
                                xs: 12,
                                sm: 12,
                                md: 8,
                                lg: 8.5,
                            }}
                            sx={{
                                height: '100%',
                                minHeight: 0,
                                display: 'flex',
                                flexDirection: 'column',
                                bgcolor: alpha(
                                    theme.palette.background.default,
                                    0.4,
                                ),
                                position: 'relative',
                            }}
                        >
                            {selectedUser ? (
                                <AnimatePresence mode='wait'>
                                    <m.div
                                        key='chat-active'
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0 }}
                                        transition={{ duration: 0.2 }}
                                        style={{
                                            height: '100%',
                                            minHeight: 0,
                                            display: 'flex',
                                            flexDirection: 'column',
                                        }}
                                    >
                                        {/* Header */}
                                        <Box
                                            sx={{
                                                p: 2,
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'space-between',
                                                bgcolor: 'background.paper',
                                                borderBottom: `1px solid ${alpha(theme.palette.divider, 0.6)}`,
                                                flexShrink: 0,
                                            }}
                                        >
                                            <Box
                                                sx={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: 1.5,
                                                }}
                                            >
                                                {isMobile && (
                                                    <IconButton
                                                        aria-label={
                                                            t(
                                                                'messages.backToList',
                                                            ) ||
                                                            'Back to conversations'
                                                        }
                                                        onClick={handleBackToList}
                                                        sx={{ minWidth: 44, minHeight: 44 }}
                                                    >
                                                        <ArrowBackIosNewIcon />
                                                    </IconButton>
                                                )}
                                                <Link
                                                    to={
                                                        selectedUser.slug
                                                            ? path.CustomerProfile.replace(
                                                                  ':slug',
                                                                  selectedUser.slug,
                                                              )
                                                            : '#'
                                                    }
                                                >
                                                    <Avatar
                                                        src={
                                                            selectedUser.image
                                                                ?.url ||
                                                            undefined
                                                        }
                                                        alt={`${selectedUser.name?.first ?? ''} ${selectedUser.name?.last ?? ''}`.trim()}
                                                        sx={{
                                                            width: 44,
                                                            height: 44,
                                                            background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                                                            boxShadow: `0 2px 8px ${alpha(theme.palette.primary.main, 0.2)}`,
                                                        }}
                                                    >
                                                        {
                                                            selectedUser.name
                                                                ?.first?.[0]
                                                        }
                                                        {
                                                            selectedUser.name
                                                                ?.last?.[0]
                                                        }
                                                    </Avatar>
                                                </Link>
                                                <Box>
                                                    <Typography
                                                        variant='subtitle1'
                                                        sx={{
                                                            fontWeight: 600,
                                                            lineHeight: 1.2,
                                                        }}
                                                    >
                                                        {
                                                            selectedUser.name
                                                                ?.first
                                                        }{' '}
                                                        {
                                                            selectedUser.name
                                                                ?.last
                                                        }
                                                    </Typography>
                                                    <Box
                                                        sx={{
                                                            display: 'flex',
                                                            alignItems:
                                                                'center',
                                                            gap: 0.5,
                                                            mt: 0.25,
                                                        }}
                                                    >
                                                        {(() => {
                                                            const info =
                                                                resolvePresence(
                                                                    presence,
                                                                    selectedUser,
                                                                );
                                                            return (
                                                                <>
                                                                    <Box
                                                                        sx={{
                                                                            width: 8,
                                                                            height: 8,
                                                                            borderRadius:
                                                                                '50%',
                                                                            bgcolor:
                                                                                info?.online
                                                                                    ? 'success.main'
                                                                                    : 'grey.500',
                                                                        }}
                                                                    />
                                                                    <Typography
                                                                        variant='caption'
                                                                        sx={{
                                                                            color: !socketConnected
                                                                                ? 'warning.main'
                                                                                : info?.online
                                                                                  ? 'success.main'
                                                                                  : 'text.secondary',
                                                                        }}
                                                                    >
                                                                        {!socketConnected
                                                                            ? t(
                                                                                  'messages.disconnected',
                                                                              )
                                                                            : presenceLabel(
                                                                                  t,
                                                                                  i18n.language,
                                                                                  info,
                                                                              )}
                                                                    </Typography>
                                                                </>
                                                            );
                                                        })()}
                                                    </Box>
                                                </Box>
                                            </Box>
                                            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                            <Tooltip title={t('mainNav.sellerInfo')}>
                                                <IconButton
                                                    aria-label={t('mainNav.sellerInfo')}
                                                    aria-expanded={sellerInfoOpen}
                                                    onClick={() =>
                                                        setSellerInfoOpen((v) => !v)
                                                    }
                                                    sx={{ minWidth: 44, minHeight: 44 }}
                                                >
                                                    <InfoOutlinedIcon />
                                                </IconButton>
                                            </Tooltip>
                                            <IconButton
                                                sx={{ display: 'block', minWidth: 44, minHeight: 44 }}
                                                aria-label={
                                                    t('messages.options') ||
                                                    'Conversation options'
                                                }
                                                onClick={(event) =>
                                                    setOptionsAnchor(
                                                        event.currentTarget,
                                                    )
                                                }
                                                size='small'
                                            >
                                                <MoreVertIcon />
                                            </IconButton>
                                            </Box>
                                            <Menu
                                                anchorEl={optionsAnchor}
                                                open={Boolean(optionsAnchor)}
                                                onClose={() =>
                                                    setOptionsAnchor(null)
                                                }
                                            >
                                                <MenuItem
                                                    onClick={() => {
                                                        setOptionsAnchor(null);
                                                        setReportOpen(true);
                                                    }}
                                                >
                                                    {t(
                                                        'modals.report.reportThis',
                                                    ) || 'Report user'}
                                                </MenuItem>
                                                <MenuItem disableRipple>
                                                    <BlockButton
                                                        userId={
                                                            selectedUser._id as string
                                                        }
                                                        variant='text'
                                                    />
                                                </MenuItem>
                                            </Menu>
                                            <ReportModal
                                                open={reportOpen}
                                                onClose={() =>
                                                    setReportOpen(false)
                                                }
                                                targetId={
                                                    selectedUser._id as string
                                                }
                                                type='user'
                                                onSuccess={() =>
                                                    setReportOpen(false)
                                                }
                                            />
                                        </Box>

                                        {/* The conversation itself, embedded
                                            in the page centre. Seller info /
                                            safety tips are a collapsible side
                                            column on desktop and a bottom
                                            drawer on mobile, so they never
                                            cover the messages. */}
                                        <Box
                                            sx={{
                                                flex: 1,
                                                minHeight: 0,
                                                display: 'flex',
                                                alignItems: 'stretch',
                                            }}
                                        >
                                            <Box
                                                sx={{
                                                    flex: 1,
                                                    minWidth: 0,
                                                    minHeight: 0,
                                                }}
                                            >
                                                <ChatBox
                                                    currentUser={currentUser}
                                                    otherUser={selectedUser}
                                                />
                                            </Box>
                                            {sellerInfoOpen && !isMobile && (
                                                <Box
                                                    sx={{
                                                        width: 320,
                                                        flexShrink: 0,
                                                        minHeight: 0,
                                                        display: 'flex',
                                                        borderInlineStart: '1px solid',
                                                        borderColor: 'divider',
                                                    }}
                                                >
                                                    <ChatSidePanel user={selectedUser} />
                                                </Box>
                                            )}
                                        </Box>
                                        <Drawer
                                            anchor='bottom'
                                            open={sellerInfoOpen && isMobile}
                                            onClose={() => setSellerInfoOpen(false)}
                                            slotProps={{
                                                paper: {
                                                    sx: {
                                                        maxHeight: '82dvh',
                                                        borderStartStartRadius: 24,
                                                        borderStartEndRadius: 24,
                                                        pb: 'env(safe-area-inset-bottom)',
                                                    },
                                                },
                                            }}
                                        >
                                            <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: 0 }}>
                                                <ChatSidePanel user={selectedUser} />
                                            </Box>
                                        </Drawer>
                                    </m.div>
                                </AnimatePresence>
                            ) : (
                                <m.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.3 }}
                                    style={{
                                        height: '100%',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                    }}
                                >
                                    <Box
                                        sx={{
                                            textAlign: 'center',
                                            maxWidth: 320,
                                            px: 3,
                                        }}
                                    >
                                        <Box
                                            sx={{
                                                width: 80,
                                                height: 80,
                                                mx: 'auto',
                                                mb: 2,
                                                borderRadius: '50%',
                                                bgcolor: alpha(
                                                    theme.palette.primary.main,
                                                    0.08,
                                                ),
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                            }}
                                        >
                                            <ForumTwoToneIcon
                                                sx={{
                                                    fontSize: 40,
                                                    color: theme.palette.primary
                                                        .main,
                                                    opacity: 0.6,
                                                }}
                                            />
                                        </Box>
                                        <Typography
                                            variant='h6'
                                            sx={{ fontWeight: 600, mb: 1 }}
                                        >
                                            {t('messages.welcome') ||
                                                'مرحباً بك في الرسائل'}
                                        </Typography>
                                        <Typography
                                            variant='body2'
                                            sx={{ color: 'text.secondary' }}
                                        >
                                            {t('messages.chooseChat') ||
                                                'اختر محادثة من القائمة للبدء'}
                                        </Typography>
                                    </Box>
                                </m.div>
                            )}
                        </Grid>
                    </Grid>
                </Paper>
            </Container>
        </Box>
    );
};

export default MessagesPage;