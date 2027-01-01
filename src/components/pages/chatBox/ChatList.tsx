import {
    useCallback,
    useEffect,
    useState,
    useRef,
    FunctionComponent,
    useMemo,
    memo,
} from 'react';
import {
    Box,
    Typography,
    List,
    TextField,
    InputAdornment,
    CircularProgress,
    Tab,
    Tabs,
    ListItemButton,
    Badge,
    alpha,
    useTheme,
    Avatar,
    IconButton,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import CloseIcon from '@mui/icons-material/Close';
import { m, AnimatePresence } from 'framer-motion';
import { UserMessage } from '../../../interfaces/chat/usersMessages';
import { LocalMessage } from '../../../interfaces/chat/localMessage';
import { useChat } from '../../../hooks/useChat';
import { useTranslation } from 'react-i18next';
import { formatTime, getUserName } from './helpers/functions';
import api from '../../../services/api';
import socket from '../../../socket/globalSocket';
import { parsePresence, presenceFromUser } from '../../../socket/chatSync';
import type { PresenceInfo } from '../../../socket/chatSync';
import { presenceLabel } from './presence';

interface ChatListProps {
    currentUser: {
        _id: string;
        name: { first: string; last: string };
        email: string;
        role: string;
    };
    onSelectChat: (user: UserMessage) => void;
    selectedUserId?: string;
}

interface Conversation {
    user: UserMessage;
    lastMessage: {
        message: string;
        createdAt: string;
        postCard?: { title?: string };
    };
    unreadCount?: number;
}

interface ConversationItemProps {
    conv: Conversation;
    isSelected: boolean;
    unreadCount: number;
    presence: PresenceInfo | null;
    onOpen: (user: UserMessage) => void;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const normalizeConversations = (raw: any[]): Conversation[] =>
    raw.map((conv) => ({
        ...conv,
        user: {
            ...conv.user,
            slug: conv.user.slug || conv.user._id,
            name: {
                first: conv.user.name?.first || '',
                last: conv.user.name?.last || '',
            },
            status: conv.user.status ?? conv.user.online ?? false,
            online: conv.user.online ?? conv.user.status ?? false,
            lastSeen: conv.user.lastSeen ?? null,
        },
    }));

// ============================================
// ConversationItem (خارج ChatList حتى ما ينعمله remount كل render)
// ============================================

const ConversationItem = memo(
    ({
        conv,
        isSelected,
        unreadCount,
        presence,
        onOpen,
    }: ConversationItemProps) => {
        const theme = useTheme();
        const { t, i18n } = useTranslation();
        const userName = getUserName(conv.user);
        const isOnline = Boolean(presence?.online);

        return (
            <m.li
                style={{ listStyle: 'none' }}
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                transition={{ duration: 0.18, ease: 'easeOut' }}
            >
                <ListItemButton
                    selected={isSelected}
                    onClick={() => onOpen(conv.user)}
                    sx={{
                        py: 1.75,
                        px: 2.5,
                        gap: 1.75,
                        borderRadius: '18px',
                        minHeight: 76,
                        mx: 1,
                        mb: 0.5,
                        transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                        position: 'relative',
                        '&::before': {
                            content: '""',
                            position: 'absolute',
                            left: 0,
                            top: '50%',
                            transform: 'translateY(-50%) scaleY(0)',
                            width: 3,
                            height: '60%',
                            bgcolor: theme.palette.primary.main,
                            borderRadius: '0 3px 3px 0',
                            transition: 'transform 0.2s ease',
                        },
                        '&:hover': {
                            bgcolor: alpha(theme.palette.primary.main, 0.06),
                            '&::before': {
                                transform: 'translateY(-50%) scaleY(0.5)',
                            },
                        },
                        '&.Mui-selected': {
                            bgcolor: alpha(theme.palette.primary.main, 0.1),
                            '&::before': {
                                transform: 'translateY(-50%) scaleY(1)',
                            },
                            '&:hover': {
                                bgcolor: alpha(
                                    theme.palette.primary.main,
                                    0.14,
                                ),
                            },
                        },
                    }}
                >
                    <Badge
                        color='primary'
                        badgeContent={unreadCount}
                        invisible={unreadCount === 0}
                        overlap='circular'
                        anchorOrigin={{
                            vertical: 'bottom',
                            horizontal: 'right',
                        }}
                        sx={{
                            '& .MuiBadge-badge': {
                                fontSize: '0.65rem',
                                fontWeight: 700,
                                minWidth: 18,
                                height: 18,
                                border: `2px solid ${theme.palette.background.paper}`,
                            },
                        }}
                    >
                        <Box sx={{ position: 'relative' }}>
                            <Avatar
                                src={conv.user?.image?.url || undefined}
                                alt={userName}
                                sx={{ width: 48, height: 48, fontWeight: 700 }}
                            >
                                {userName?.charAt(0).toUpperCase()}
                            </Avatar>
                            <Box
                                sx={{
                                    position: 'absolute',
                                    bottom: 0,
                                    insetInlineStart: 0,
                                    width: 12,
                                    height: 12,
                                    borderRadius: '50%',
                                    bgcolor: isOnline
                                        ? 'success.main'
                                        : 'grey.500',
                                    border: '2px solid',
                                    borderColor: 'background.paper',
                                }}
                            />
                        </Box>
                    </Badge>

                    <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Box
                            sx={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'baseline',
                                mb: 0.4,
                                gap: 1,
                            }}
                        >
                            <Typography
                                variant='subtitle1'
                                component='span'
                                noWrap
                                sx={{
                                    fontWeight: unreadCount > 0 ? 700 : 600,
                                    fontSize: '0.9rem',
                                    lineHeight: 1.3,
                                    color: isSelected
                                        ? theme.palette.primary.main
                                        : theme.palette.text.primary,
                                    transition: 'color 0.15s ease',
                                }}
                            >
                                {userName}
                            </Typography>
                            <Typography
                                variant='caption'
                                sx={{
                                    color:
                                        unreadCount > 0
                                            ? theme.palette.primary.main
                                            : theme.palette.text.secondary,
                                    fontSize: '0.68rem',
                                    fontWeight: unreadCount > 0 ? 600 : 400,
                                    flexShrink: 0,
                                    letterSpacing: '0.01em',
                                }}
                            >
                                {formatTime(conv.lastMessage.createdAt)}
                            </Typography>
                        </Box>

                        <Typography
                            variant='caption'
                            noWrap
                            sx={{
                                display: 'block',
                                color: isOnline
                                    ? 'success.main'
                                    : 'text.secondary',
                                fontSize: '0.68rem',
                                lineHeight: 1.3,
                            }}
                        >
                            {presenceLabel(t, i18n.language, presence)}
                        </Typography>

                        <Typography
                            variant='body2'
                            sx={{
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                                fontWeight: unreadCount > 0 ? 500 : 400,
                                color: theme.palette.text.secondary,
                                fontSize: '0.78rem',
                                lineHeight: 1.4,
                                letterSpacing: '0.01em',
                            }}
                        >
                            {(() => {
                                // Interest messages preview as their
                                // first line / listing title, never
                                // the raw product URL.
                                const preview =
                                    conv.lastMessage.postCard?.title ??
                                    conv.lastMessage.message.split('\n')[0];
                                return preview.length > 50
                                    ? preview.substring(0, 50) + '...'
                                    : preview;
                            })()}
                        </Typography>
                    </Box>
                </ListItemButton>
            </m.li>
        );
    },
);

// ============================================
// ChatList
// ============================================

const ChatList: FunctionComponent<ChatListProps> = ({
    currentUser,
    onSelectChat,
    selectedUserId,
}) => {
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filter, setFilter] = useState<'all' | 'unread'>('all');
    const { unreadCounts, replaceUnreadCounts, presence, seedPresence } =
        useChat();
    const { t } = useTranslation();
    const theme = useTheme();

    const syncConversations = useCallback(
        (raw: Conversation[], fetchStartedAt = 0) => {
            const normalized = normalizeConversations(raw);
            const counts = normalized.reduce<Record<string, number>>(
                (result, conversation) => {
                    const userId = conversation.user._id;

                    if (userId) {
                        result[userId] = conversation.unreadCount ?? 0;
                    }

                    return result;
                },
                {},
            );

            setConversations(normalized);
            replaceUnreadCounts(counts, fetchStartedAt);
            seedPresence(
                normalized.map((c) => ({ user: c.user })),
                fetchStartedAt,
            );
        },
        [replaceUnreadCounts, seedPresence],
    );

    // IDs of conversations already in the list (read inside socket handlers)
    const knownIdsRef = useRef<Set<string>>(new Set());

    useEffect(() => {
        knownIdsRef.current = new Set(
            conversations.map((c) => String(c.user._id)),
        );
    }, [conversations]);

    // ======================================================
    // INITIAL LOAD
    // ======================================================

    useEffect(() => {
        let cancelled = false;

        const fetchStartedAt = Date.now();
        api.get<{ conversations: Conversation[] }>('/messages/conversations')
            .then((res) => {
                if (cancelled) return;

                syncConversations(
                    res.data.conversations ?? [],
                    fetchStartedAt,
                );
            })
            .catch((err) => {
                console.error('Failed to load conversations:', err);
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, [currentUser._id, syncConversations]);

    // ======================================================
    // LIVE UPDATES: last message preview + online status
    // ======================================================

    useEffect(() => {
        const refetch = () => {
            const fetchStartedAt = Date.now();
            api.get<{ conversations: Conversation[] }>(
                '/messages/conversations',
            )
                .then((res) =>
                    syncConversations(
                        res.data.conversations ?? [],
                        fetchStartedAt,
                    ),
                )
                .catch((err) =>
                    console.error('Failed to refresh conversations:', err),
                );
        };

        const applyMessage = (message: LocalMessage, otherId?: string) => {
            if (!otherId) return;

            // New conversation that isn't in the list yet → fetch it
            if (!knownIdsRef.current.has(String(otherId))) {
                refetch();
                return;
            }

            const lastMessage = {
                message:
                    message.message ??
                    message.text ??
                    (message.fileUrl ? '📎' : ''),
                createdAt: new Date(
                    message.createdAt ?? Date.now(),
                ).toISOString(),
            };

            setConversations((prev) =>
                prev.map((conv) =>
                    String(conv.user._id) === String(otherId)
                        ? { ...conv, lastMessage }
                        : conv,
                ),
            );
        };

        const onReceived = (msg: LocalMessage) =>
            applyMessage(msg, msg?.from?._id);

        const onSent = (msg: LocalMessage) => applyMessage(msg, msg?.to?._id);

        // Flexible payload: { userId, online | status, lastSeen }
        const onStatus = (payload: unknown) => {
            const parsed = parsePresence(payload);
            if (!parsed) return;
            setConversations((prev) =>
                prev.map((conv) =>
                    conv.user._id === parsed.userId
                        ? {
                              ...conv,
                              user: {
                                  ...conv.user,
                                  status: parsed.presence.online,
                                  online: parsed.presence.online,
                                  lastSeen: parsed.presence.lastSeen,
                              },
                          }
                        : conv,
                ),
            );
        };

        socket.on('message:received', onReceived);
        socket.on('message:sent', onSent);
        socket.on('user:statusChanged', onStatus);
        window.addEventListener('safqa:chat-resync', refetch);

        return () => {
            socket.off('message:received', onReceived);
            socket.off('message:sent', onSent);
            socket.off('user:statusChanged', onStatus);
            window.removeEventListener('safqa:chat-resync', refetch);
        };
    }, [syncConversations]);

    const filteredConversations = useMemo(() => {
        return conversations
            .filter((conv) => {
                const nameStr = getUserName(conv.user);
                const searchMatch = nameStr
                    .toLowerCase()
                    .includes(searchTerm.toLowerCase());
                const unreadCount = unreadCounts[conv.user._id as string] || 0;
                const unreadMatch =
                    filter === 'all' ||
                    (filter === 'unread' && unreadCount > 0);
                return searchMatch && unreadMatch;
            })
            .sort(
                (a, b) =>
                    new Date(b.lastMessage.createdAt).getTime() -
                    new Date(a.lastMessage.createdAt).getTime(),
            );
    }, [conversations, searchTerm, filter, unreadCounts]);

    const handleOpenChat = (user: UserMessage) => {
        onSelectChat(user);
    };

    return (
        <Box
            sx={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                bgcolor: 'background.paper',
                borderRight: `1px solid ${alpha(theme.palette.divider, 0.06)}`,
            }}
        >
            {/* Header */}
            <Box
                sx={{
                    px: 2.5,
                    pt: 3,
                    pb: 2,
                    background: `linear-gradient(180deg, ${alpha(theme.palette.primary.main, 0.04)} 0%, transparent 100%)`,
                    borderBottom: `1px solid ${alpha(theme.palette.divider, 0.06)}`,
                }}
            >
                <Typography
                    variant='h5'
                    sx={{
                        fontWeight: 800,
                        mb: 0.25,
                        fontSize: '1.35rem',
                        letterSpacing: '-0.5px',
                        background: `linear-gradient(135deg, ${theme.palette.primary.main} 30%, ${theme.palette.secondary.main})`,
                        backgroundClip: 'text',
                        WebkitBackgroundClip: 'text',
                        color: 'transparent',
                    }}
                >
                    {t('messages.main') || 'Messages'}
                </Typography>
                <Typography
                    variant='body2'
                    sx={{
                        color: alpha(theme.palette.text.secondary, 0.7),
                        fontSize: '0.78rem',
                        letterSpacing: '0.01em',
                    }}
                >
                    {t('messages.subtitle') || 'Your conversations'}
                </Typography>
            </Box>

            {/* Search Bar */}
            <Box sx={{ px: 2, pt: 2, pb: 1 }}>
                <TextField
                    fullWidth
                    size='small'
                    placeholder={t('messages.search') || 'Search chats...'}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position='start'>
                                <SearchIcon
                                    fontSize='small'
                                    sx={{
                                        color: alpha(
                                            theme.palette.text.secondary,
                                            0.5,
                                        ),
                                        fontSize: '1.1rem',
                                    }}
                                />
                            </InputAdornment>
                        ),
                        endAdornment: searchTerm ? (
                            <InputAdornment position='end'>
                                <IconButton
                                    aria-label={
                                        t('common.clear') || 'Clear search'
                                    }
                                    size='small'
                                    onClick={() => setSearchTerm('')}
                                >
                                    <CloseIcon fontSize='small' />
                                </IconButton>
                            </InputAdornment>
                        ) : undefined,
                        sx: {
                            borderRadius: '20px',
                            bgcolor: alpha(theme.palette.action.hover, 0.06),
                            border: `1px solid ${alpha(theme.palette.divider, 0.08)}`,
                            fontSize: '0.85rem',
                            transition: 'all 0.2s ease',
                            '&:hover': {
                                bgcolor: alpha(theme.palette.action.hover, 0.1),
                                border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`,
                            },
                            '&.Mui-focused': {
                                bgcolor: alpha(
                                    theme.palette.primary.main,
                                    0.04,
                                ),
                                border: `1px solid ${alpha(theme.palette.primary.main, 0.35)}`,
                                boxShadow: `0 0 0 3px ${alpha(theme.palette.primary.main, 0.08)}`,
                            },
                            '& fieldset': { border: 'none' },
                        },
                    }}
                />
            </Box>

            {/* Filter Tabs */}
            <Box sx={{ px: 2, pb: 1.5 }}>
                <Tabs
                    value={filter}
                    onChange={(_, val) => setFilter(val)}
                    variant='fullWidth'
                    sx={{
                        minHeight: 36,
                        bgcolor: alpha(theme.palette.action.hover, 0.06),
                        borderRadius: '10px',
                        p: 0.4,
                        '& .MuiTabs-flexContainer': {
                            gap: 0.5,
                        },
                        '& .MuiTab-root': {
                            fontSize: '0.78rem',
                            fontWeight: 600,
                            minHeight: 30,
                            textTransform: 'none',
                            borderRadius: '7px',
                            color: alpha(theme.palette.text.secondary, 0.7),
                            letterSpacing: '0.01em',
                            transition: 'all 0.18s ease',
                            '&:hover': {
                                color: theme.palette.text.primary,
                                bgcolor: alpha(
                                    theme.palette.primary.main,
                                    0.06,
                                ),
                            },
                        },
                        '& .Mui-selected': {
                            color: `${theme.palette.primary.main} !important`,
                            bgcolor: theme.palette.background.paper,
                            boxShadow: `0 1px 4px ${alpha(theme.palette.common.black, 0.1)}`,
                        },
                        '& .MuiTabs-indicator': {
                            display: 'none',
                        },
                    }}
                >
                    <Tab label={t('messages.all') || 'All'} value='all' />
                    <Tab
                        label={t('messages.unread') || 'Unread'}
                        value='unread'
                    />
                </Tabs>
            </Box>

            {/* Conversation List */}
            <Box sx={{ flexGrow: 1, overflowY: 'auto', pb: 1 }}>
                {loading ? (
                    <Box
                        sx={{
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                            height: '200px',
                        }}
                    >
                        <CircularProgress
                            aria-label={t('common.loading', 'جاري التحميل')}
                            size={28}
                            thickness={5}
                            sx={{
                                color: alpha(theme.palette.primary.main, 0.6),
                            }}
                        />
                    </Box>
                ) : filteredConversations.length === 0 ? (
                    <Box
                        sx={{
                            textAlign: 'center',
                            py: 6,
                            px: 3,
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            gap: 0.75,
                        }}
                    >
                        <Box
                            sx={{
                                width: 56,
                                height: 56,
                                borderRadius: '20px',
                                bgcolor: alpha(
                                    theme.palette.primary.main,
                                    0.08,
                                ),
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: 26,
                                mb: 0.5,
                            }}
                        >
                            💬
                        </Box>
                        <Typography
                            variant='body1'
                            sx={{
                                fontWeight: 600,
                                fontSize: '0.9rem',
                                color: theme.palette.text.primary,
                            }}
                        >
                            {searchTerm
                                ? t('messages.noResults') || 'No results found'
                                : t('messages.noConversations') ||
                                  'No conversations yet'}
                        </Typography>
                        <Typography
                            variant='body2'
                            sx={{
                                color: alpha(theme.palette.text.secondary, 0.7),
                                fontSize: '0.78rem',
                            }}
                        >
                            {searchTerm
                                ? t('messages.tryDifferent') ||
                                  'Try a different search term'
                                : t('messages.startConversation') ||
                                  'Start a conversation with someone'}
                        </Typography>
                    </Box>
                ) : (
                    <List sx={{ p: 0.5 }}>
                        <AnimatePresence initial={false}>
                            {filteredConversations.map((conv) => (
                                <ConversationItem
                                    key={conv.user._id}
                                    conv={conv}
                                    isSelected={
                                        selectedUserId === conv.user._id
                                    }
                                    unreadCount={
                                        unreadCounts[conv.user._id as string] ||
                                        0
                                    }
                                    presence={
                                        (conv.user._id &&
                                            presence[conv.user._id]) ||
                                        presenceFromUser(conv.user)
                                    }
                                    onOpen={handleOpenChat}
                                />
                            ))}
                        </AnimatePresence>
                    </List>
                )}
            </Box>
        </Box>
    );
};

export default ChatList;