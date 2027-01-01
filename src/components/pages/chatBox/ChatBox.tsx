/* eslint-disable react-hooks/exhaustive-deps */

import {
    useEffect,
    useState,
    useRef,
    FunctionComponent,
    useLayoutEffect,
    useCallback,
    useMemo,
    Suspense,
    lazy,
} from 'react';

import {
    Box,
    Typography,
    TextField,
    IconButton,
    Paper,
    CircularProgress,
    InputAdornment,
    Fade,
    Zoom,
    Fab,
    Menu,
    MenuItem,
    Button,
    ListItemIcon,
    ListItemText,
    Tooltip,
} from '@mui/material';

import SendIcon from '@mui/icons-material/Send';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';

import { Navigate } from 'react-router-dom';

import socket from '../../../socket/globalSocket';
import { newClientMessageId } from '../../../socket/chatSync';
import { uploadImage } from '../../../services/uploadImage';
import { useChat } from '../../../hooks/useChat';
import { useUser } from '../../../hooks/useUSer';
import { useChatWindow } from '../../../context/ChatWindowContext';

import {
    BaseUser,
    MessagePostCard,
} from '../../../interfaces/chat/chatUser';
import { LocalMessage } from '../../../interfaces/chat/localMessage';

import Linkify from './Linkify';
import PostMessageCard, {
    parseLegacyInterestMessage,
} from './PostMessageCard';
import handleRTL from '../../../locales/handleRTL';

import {
    formatMessageTime,
    getStatusIcon,
    reconcileMessage,
    scrollToBottom,
    sendMessage,
} from './helpers/functions';

import { path } from '../../../routes/routes';

import { deleteMessage, editMessage } from '../../../services/messages';

import { showSuccess, showError } from '../../../atoms/toasts/ReactToast';

import { useTranslation } from 'react-i18next';
const AlertDialogs = lazy(() => import('../../../atoms/toasts/Sweetalert'));
import api from '../../../services/api';
import Loader from '../../../atoms/loader/Loader';

interface ChatBoxProps {
    currentUser: BaseUser;
    otherUser: BaseUser;
    initialMessage?: string;
    initialMessageId?: string;
    initialPostCard?: MessagePostCard;
}

const ChatBoxInner: FunctionComponent<ChatBoxProps> = ({
    currentUser,
    otherUser,
    initialMessage,
    initialMessageId,
    initialPostCard,
}) => {
    // ======================================================
    // CHAT CONTEXT
    // ======================================================

    const {
        messages,
        addMessageForUser,
        setMessagesForUser,
        setUnreadForUser,
        updateMessage,
        registerActiveChat,
        unregisterActiveChat,
        markChatRead,
        socketConnected,
    } = useChat();

    const { minimizeChat, claimInitialMessage } = useChatWindow();

    // ======================================================
    // TRANSLATION / AUTH / RTL
    // ======================================================

    const { t, i18n } = useTranslation();

    const dir = handleRTL();

    const { auth } = useUser();

    // ======================================================
    // BASIC STATE
    // ======================================================

    const [input, setInput] = useState('');

    const [typing, setTyping] = useState(false);

    const [isLoading, setIsLoading] = useState(true);

    const [hasMore, setHasMore] = useState(true);

    const [isFetchingMore, setIsFetchingMore] = useState(false);

    // ======================================================
    // MESSAGE MENU
    // ======================================================

    const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);

    const [selectedMessageId, setSelectedMessageId] = useState<string | null>(
        null,
    );

    const [showDeleteMessageModal, setShowDeleteMessageModal] = useState(false);

    const [messageToDelete, setMessageToDelete] = useState<string | null>(null);

    const menuOpen = Boolean(anchorEl);

    // ======================================================
    // EDIT STATE
    // ======================================================

    const [editingMessageId, setEditingMessageId] = useState<string | null>(
        null,
    );

    const [editingText, setEditingText] = useState('');

    const [isEditing, setIsEditing] = useState(false);

    // ======================================================
    // DELETE STATE
    // ======================================================

    const [deletingMessageId, setDeletingMessageId] = useState<string | null>(
        null,
    );

    // ======================================================
    // REFS
    // ======================================================

    const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const isTypingRef = useRef(false);

    const fileInputRef = useRef<HTMLInputElement>(null);

    const chatContainerRef = useRef<HTMLDivElement | null>(null);

    // scrollHeight before prepending older messages (pagination)
    const pendingRestoreRef = useRef<number | null>(null);

    // last message id that was marked as seen
    const lastSeenRef = useRef<string | null>(null);

    const initialScrollDone = useRef(false);

    // Receiver-side typing indicator expiry (in case stopTyping is lost)
    const typingReceiveTimeoutRef = useRef<ReturnType<
        typeof setTimeout
    > | null>(null);

    // ======================================================
    // SCROLL BUTTON
    // ======================================================

    const [showScrollBtn, setShowScrollBtn] = useState(false);

    // ======================================================
    // CURRENT USER MESSAGES
    // ======================================================

    const userMessages = useMemo(() => {
        return messages[otherUser._id ?? ''] || [];
    }, [messages, otherUser._id]);

    // ======================================================
    // ACTIVE CHAT: this conversation is being read while mounted.
    // Minimizing unmounts ChatBox, closing unregisters too, and a hidden
    // tab stops counting as reading (handled in ChatProvider). This is
    // what suppresses sound/toast/unread for this conversation and what
    // is reported to the server as activeChat.
    // ======================================================

    useEffect(() => {
        const otherUserId = otherUser._id;
        if (!otherUserId) return;
        registerActiveChat(otherUserId);
        return () => unregisterActiveChat(otherUserId);
    }, [otherUser._id, registerActiveChat, unregisterActiveChat]);

    // ======================================================
    // SELECTED MESSAGE
    // ======================================================

    const selectedMessage = useMemo(() => {
        if (!selectedMessageId) {
            return null;
        }

        return (
            userMessages.find((message) => message._id === selectedMessageId) ??
            null
        );
    }, [userMessages, selectedMessageId]);

    // ======================================================
    // MESSAGE MENU OPEN
    // ======================================================

    const handleMessageMenuOpen = (
        event: React.MouseEvent<HTMLElement>,
        message: LocalMessage,
    ) => {
        event.preventDefault();
        event.stopPropagation();

        // Only allow menu for own messages
        if (message.from?._id !== currentUser._id) {
            return;
        }

        setSelectedMessageId(message._id);

        setAnchorEl(event.currentTarget);
    };

    // ======================================================
    // CLOSE MESSAGE MENU
    //
    // selectedMessageId is cleared in the Menu's onExited,
    // so the items don't disappear during the fade-out.
    // ======================================================

    const handleMenuClose = () => {
        setAnchorEl(null);
    };

    // ======================================================
    // START EDIT
    // ======================================================

    const handleEditClick = (message: LocalMessage) => {
        // Files cannot be edited
        if (message.fileUrl) {
            handleMenuClose();
            return;
        }

        // Only own messages can be edited
        if (message.from?._id !== currentUser._id) {
            handleMenuClose();
            return;
        }

        handleMenuClose();

        setEditingMessageId(message._id);

        setEditingText(message.message ?? message.text ?? '');
    };

    // ======================================================
    // CANCEL EDIT
    // ======================================================

    const handleCancelEdit = () => {
        if (isEditing) {
            return;
        }

        setEditingMessageId(null);

        setEditingText('');
    };

    // ======================================================
    // UPDATE MESSAGE
    // ======================================================

    const handleUpdateMessage = async () => {
        const messageId = editingMessageId;

        const text = editingText.trim();

        if (!messageId || !text || isEditing) {
            return;
        }

        setIsEditing(true);

        try {
            const updatedMessage = await editMessage(messageId, text);

            /*
             * Update through ChatContext.
             *
             * Do not spread the backend message object here.
             * This prevents status type conflicts.
             */
            updateMessage(otherUser._id as string, messageId, {
                message: updatedMessage.message ?? text,

                text: updatedMessage.message ?? text,

                edited: true,

                // ISO string, same format as the socket handler in useChat
                editedAt: updatedMessage.editedAt
                    ? new Date(updatedMessage.editedAt).toISOString()
                    : new Date().toISOString(),
            });

            setEditingMessageId(null);

            setEditingText('');

            showSuccess(
                t('messages.editSuccess') || 'Message edited successfully',
            );
        } catch (error) {
            console.error('Failed to edit message:', error);

            showError(t('messages.editFailed') || 'Failed to edit message');
        } finally {
            setIsEditing(false);
        }
    };

    // ======================================================
    // DELETE MESSAGE
    // ======================================================

    const handleDeleteClick = (messageId: string) => {
        handleMenuClose();

        if (deletingMessageId) {
            return;
        }

        setMessageToDelete(messageId);
        setShowDeleteMessageModal(true);
    };

    const handleConfirmDeleteMessage = async () => {
        if (!messageToDelete || deletingMessageId) {
            return;
        }

        setDeletingMessageId(messageToDelete);

        try {
            const success = await deleteMessage(messageToDelete);

            if (!success) {
                throw new Error('Failed to delete message');
            }

            const deletedMessage = userMessages.find(
                (message) => message._id === messageToDelete,
            );

            setMessagesForUser(
                otherUser._id as string,
                (prev: LocalMessage[]) =>
                    prev.filter((message) => message._id !== messageToDelete),
            );

            if (
                deletedMessage &&
                deletedMessage.from?._id !== currentUser._id &&
                deletedMessage.status !== 'seen'
            ) {
                setUnreadForUser(otherUser._id as string, (prev) =>
                    Math.max(0, prev - 1),
                );
            }

            setMessageToDelete(null);
            setShowDeleteMessageModal(false);
        } catch (error) {
            console.error('Failed to delete message:', error);

            throw error;
        } finally {
            setDeletingMessageId(null);
        }
    };

    // ======================================================
    // SEND MESSAGE
    // ======================================================

    const handleSend = () => {
        if (!input.trim()) {
            return;
        }

        if (typingTimeoutRef.current) {
            clearTimeout(typingTimeoutRef.current);
            typingTimeoutRef.current = null;
        }
        isTypingRef.current = false;

        sendMessage(
            input,
            currentUser,
            otherUser,
            setInput,
            chatContainerRef,
            addMessageForUser,
            setMessagesForUser,
        );
    };

    // ======================================================
    // INITIAL MESSAGE («مهتم بإعلانك…»)
    //
    // Claimed exactly once in ChatWindowProvider, so minimizing and
    // reopening (which unmounts/remounts this component) never resends
    // it. It starts as `pending`; only a server success marks it sent,
    // a failure marks it `error` — never shown as sent.
    // ======================================================

    useEffect(() => {
        if (!initialMessage || isLoading || !otherUser._id) {
            return;
        }

        if (!claimInitialMessage(otherUser._id, initialMessageId)) {
            return;
        }

        const text = initialMessage;
        const clientMessageId = newClientMessageId();

        const pendingMessage: LocalMessage = {
            _id: clientMessageId,
            tempId: clientMessageId,
            clientMessageId,
            text,
            message: text,
            from: currentUser,
            to: otherUser,
            status: 'pending',
            isInitial: true,
            ...(initialPostCard ? { postCard: initialPostCard } : {}),
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        };

        addMessageForUser(otherUser._id, pendingMessage);

        api.post(`/messages`, {
            toUserId: otherUser._id,
            message: text,
            tempId: clientMessageId,
            clientMessageId,
            ...(initialPostCard?.postId
                ? { postId: initialPostCard.postId }
                : {}),
        })
            .then((res) => {
                const savedMessage = res.data?.message ?? res.data;

                setMessagesForUser(
                    otherUser._id as string,
                    (prev: LocalMessage[]) =>
                        prev.map((message) =>
                            message.clientMessageId === clientMessageId ||
                            message._id === clientMessageId
                                ? {
                                      ...message,
                                      ...(savedMessage?._id
                                          ? savedMessage
                                          : {}),
                                      status:
                                          message.status === 'seen' ||
                                          message.status === 'delivered'
                                              ? message.status
                                              : ('sent' as const),
                                      tempId: clientMessageId,
                                      clientMessageId,
                                  }
                                : message,
                        ),
                );
            })
            .catch((err) => {
                console.error('Failed to send initial message:', err);

                setMessagesForUser(
                    otherUser._id as string,
                    (prev: LocalMessage[]) =>
                        prev.map((message) =>
                            message.clientMessageId === clientMessageId ||
                            message._id === clientMessageId
                                ? { ...message, status: 'error' as const }
                                : message,
                        ),
                );

                showError(
                    t('messages.sendFailed') || 'Failed to send message',
                );
            });

        requestAnimationFrame(() => {
            scrollToBottom('smooth', chatContainerRef);
        });
    }, [initialMessage, initialMessageId, initialPostCard, isLoading]);

    // ======================================================
    // INITIAL SCROLL
    // ======================================================

    useLayoutEffect(() => {
        if (isLoading) {
            return;
        }

        if (initialScrollDone.current) {
            return;
        }

        requestAnimationFrame(() => {
            scrollToBottom('auto', chatContainerRef);

            initialScrollDone.current = true;
        });
    }, [isLoading, userMessages.length]);

    // ======================================================
    // MARK AS SEEN
    // ======================================================

    const markAsSeen = useCallback(
        (lastMessageId?: string) => {
            if (!otherUser?._id || !socket) {
                return;
            }

            // Don't mark as seen while the tab/app is in the background
            if (document.visibilityState !== 'visible') {
                return;
            }

            api.patch(`/messages/mark-as-seen/${otherUser._id}`, {})
                .then(() => {
                    setMessagesForUser(
                        otherUser._id as string,
                        (prev: LocalMessage[]): LocalMessage[] => {
                            return prev.map((message): LocalMessage => {
                                if (
                                    message?.from?._id === otherUser._id &&
                                    message.status !== 'seen'
                                ) {
                                    return {
                                        ...message,
                                        status: 'seen',
                                    };
                                }

                                return message;
                            });
                        },
                    );

                    markChatRead(otherUser._id as string);

                    if (lastMessageId) {
                        lastSeenRef.current = lastMessageId;
                    }

                    const roomId = [otherUser._id, currentUser._id]
                        .sort()
                        .join('_');

                    socket.emit('message:seen', {
                        from: currentUser._id,
                        to: otherUser._id,
                        roomId,
                    });
                })
                .catch((err) => {
                    console.error('Failed to mark as seen:', err);
                });
        },
        [otherUser._id, currentUser._id, setMessagesForUser, markChatRead],
    );

    // ======================================================
    // INPUT / TYPING
    // ======================================================

    const handleInputChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    ) => {
        const value = e.target.value;

        setInput(value);

        if (!socket) return;

        if (!value.trim()) {
            if (typingTimeoutRef.current) {
                clearTimeout(typingTimeoutRef.current);
                typingTimeoutRef.current = null;
            }
            socket.emit('user:stopTyping', {
                to: otherUser._id,
                from: currentUser._id,
            });

            isTypingRef.current = false;
            return;
        }

        if (!isTypingRef.current) {
            socket.emit('user:typing', {
                to: otherUser._id,
                from: currentUser._id,
            });

            isTypingRef.current = true;
        }

        if (typingTimeoutRef.current) {
            clearTimeout(typingTimeoutRef.current);
        }

        typingTimeoutRef.current = setTimeout(() => {
            socket.emit('user:stopTyping', {
                to: otherUser._id,
                from: currentUser._id,
            });

            isTypingRef.current = false;
        }, 1500);
    };

    // ======================================================
    // LOAD CONVERSATION
    // ======================================================

    // Older messages (scroll to top)
    const loadOlder = async () => {
        setIsFetchingMore(true);

        // Remember the height before older messages are prepended
        if (chatContainerRef.current) {
            pendingRestoreRef.current = chatContainerRef.current.scrollHeight;
        }

        try {
            const res = await api.get(
                `/messages/conversation/${otherUser._id}?limit=20&skip=${userMessages.length}`,
            );

            const fetchedMessages = res.data.messages || [];

            if (fetchedMessages.length === 0) {
                // Nothing prepended, so nothing to restore
                pendingRestoreRef.current = null;
            } else {
                setMessagesForUser(
                    otherUser._id as string,
                    (prev: LocalMessage[]) => [...fetchedMessages, ...prev],
                );
            }

            setHasMore(Boolean(res.data.hasMore));
        } catch (err) {
            console.error('Pagination error:', err);

            pendingRestoreRef.current = null;
        } finally {
            setIsFetchingMore(false);
        }
    };

    // ======================================================
    // RESTORE SCROLL AFTER PAGINATION
    //
    // Runs when the message count changes, i.e. right after
    // older messages were prepended and before the browser paints.
    // ======================================================

    useLayoutEffect(() => {
        const container = chatContainerRef.current;

        if (!container || pendingRestoreRef.current === null) {
            return;
        }

        container.scrollTop =
            container.scrollHeight - pendingRestoreRef.current;

        pendingRestoreRef.current = null;
    }, [userMessages.length]);

    // ======================================================
    // NEAR BOTTOM
    // ======================================================

    const isNearBottom = useCallback(() => {
        if (!chatContainerRef.current) {
            return false;
        }

        const { scrollTop, scrollHeight, clientHeight } =
            chatContainerRef.current;

        return scrollHeight - scrollTop - clientHeight < 200;
    }, []);

    // ======================================================
    // AUTO MARK SEEN
    // ======================================================

    useEffect(() => {
        if (userMessages.length === 0 || !otherUser?._id) {
            return;
        }

        const lastMessage = userMessages[userMessages.length - 1];

        if (
            lastMessage?.from?._id === otherUser._id &&
            lastMessage.status !== 'seen'
        ) {
            if (isNearBottom()) {
                markAsSeen(lastMessage._id);
            }
        }
    }, [userMessages, otherUser._id, isNearBottom, markAsSeen]);

    // ======================================================
    // MARK SEEN ON OPEN
    // ======================================================

    useEffect(() => {
        if (!otherUser?._id || isLoading) {
            return;
        }

        const timeoutId = setTimeout(() => {
            const unseenMessages = userMessages.filter(
                (message) =>
                    message?.from?._id === otherUser._id &&
                    message.status !== 'seen',
            );

            if (unseenMessages.length > 0 && isNearBottom()) {
                markAsSeen(unseenMessages[unseenMessages.length - 1]._id);
            }
        }, 500);

        return () => clearTimeout(timeoutId);
    }, [otherUser._id, isLoading, markAsSeen]);

    // ======================================================
    // MARK SEEN WHEN TAB/APP BECOMES VISIBLE
    // ======================================================

    useEffect(() => {
        const handleVisibility = () => {
            if (document.visibilityState !== 'visible' || isLoading) {
                return;
            }

            const unseenMessages = userMessages.filter(
                (message) =>
                    message?.from?._id === otherUser._id &&
                    message.status !== 'seen',
            );

            if (unseenMessages.length > 0 && isNearBottom()) {
                markAsSeen(unseenMessages[unseenMessages.length - 1]._id);
            }
        };

        document.addEventListener('visibilitychange', handleVisibility);

        return () => {
            document.removeEventListener('visibilitychange', handleVisibility);
        };
    }, [userMessages, otherUser._id, isLoading, isNearBottom, markAsSeen]);

    // ======================================================
    // SOCKET EVENTS
    //
    // message:edited / message:deleted
    // are handled centrally in ChatContext.
    // ======================================================

    useEffect(() => {
        if (!socket.connected) {
            socket.connect();
        }

        // Initial load. isLoading already starts as true (the component
        // remounts per user via key). setState only runs inside callbacks.
        let cancelled = false;

        // Keep local pending/error messages (e.g. a failed initial
        // message) that the server does not know about yet.
        const preserveLocal = (fetched: LocalMessage[]) => (
            prev: LocalMessage[],
        ) => {
            const fetchedIds = new Set(
                fetched.flatMap((m) => [m._id, m.clientMessageId, m.tempId]),
            );
            const localOnly = prev.filter(
                (m) =>
                    (m.status === 'pending' || m.status === 'error') &&
                    !fetchedIds.has(m._id) &&
                    !fetchedIds.has(m.clientMessageId ?? '') &&
                    !fetchedIds.has(m.tempId ?? ''),
            );
            return [...fetched, ...localOnly];
        };

        api.get(`/messages/conversation/${otherUser._id}?limit=20&skip=0`)
            .then((res) => {
                if (cancelled) return;

                setMessagesForUser(
                    otherUser._id as string,
                    preserveLocal(res.data.messages || []),
                );

                setHasMore(Boolean(res.data.hasMore));

                requestAnimationFrame(() => {
                    scrollToBottom('smooth', chatContainerRef);
                });
            })
            .catch((err) => {
                console.error('Failed to load conversation:', err);
            })
            .finally(() => {
                if (!cancelled) setIsLoading(false);
            });

        // ================================================
        // RECEIVED MESSAGE
        // ================================================

        const handleReceivedMessage = (message: LocalMessage) => {
            if (message?.from?._id !== otherUser?._id) {
                return;
            }

            const shouldScroll = isNearBottom();

            // A real message ends the typing indicator.
            if (typingReceiveTimeoutRef.current) {
                clearTimeout(typingReceiveTimeoutRef.current);
                typingReceiveTimeoutRef.current = null;
            }
            setTyping(false);

            addMessageForUser(otherUser._id as string, message);

            if (shouldScroll) {
                requestAnimationFrame(() => {
                    scrollToBottom('smooth', chatContainerRef);
                });
            }
        };

        // ================================================
        // SENT MESSAGE
        // ================================================

        const handleSentMessage = (message: LocalMessage) => {
            if (message?.to?._id !== otherUser?._id) {
                return;
            }

            setMessagesForUser(
                otherUser._id as string,
                (prev: LocalMessage[]) => reconcileMessage(prev, message),
            );
        };

        // ================================================
        // TYPING
        // ================================================

        const clearTypingIndicator = () => {
            if (typingReceiveTimeoutRef.current) {
                clearTimeout(typingReceiveTimeoutRef.current);
                typingReceiveTimeoutRef.current = null;
            }
            setTyping(false);
        };

        const handleTyping = (payload: { from?: string; userId?: string }) => {
            const from = payload?.from ?? payload?.userId;
            if (from !== otherUser._id) return;
            setTyping(true);
            // Expire on its own if stopTyping never arrives (peer closed
            // the chat, lost connection, ...). Refreshed by each event.
            if (typingReceiveTimeoutRef.current) {
                clearTimeout(typingReceiveTimeoutRef.current);
            }
            typingReceiveTimeoutRef.current = setTimeout(
                clearTypingIndicator,
                4000,
            );
        };

        const handleStopTyping = (payload: {
            from?: string;
            userId?: string;
        }) => {
            const from = payload?.from ?? payload?.userId;
            if (from === otherUser._id) {
                clearTypingIndicator();
            }
        };

        const handleDisconnect = () => clearTypingIndicator();

        // ================================================
        // DELIVERED
        // ================================================

        const handleDelivered = (message: LocalMessage) => {
            if (message?.to?._id !== otherUser?._id) {
                return;
            }

            setMessagesForUser(
                otherUser._id as string,
                (prev: LocalMessage[]) => reconcileMessage(prev, message),
            );
        };

        // ================================================
        // SEEN
        // ================================================

        const handleSeen = ({ from, to }: { from: string; to: string }) => {
            if (!from || !to) {
                return;
            }

            // Other user read my messages
            if (from === otherUser._id && to === currentUser._id) {
                setMessagesForUser(otherUser._id, (prev: LocalMessage[]) =>
                    prev.map((message) => {
                        if (
                            message?.from?._id === currentUser._id &&
                            message.status !== 'seen'
                        ) {
                            return {
                                ...message,
                                status: 'seen',
                            };
                        }

                        return message;
                    }),
                );
            }

            // Echo of my own seen event
            if (from === currentUser._id && to === otherUser._id) {
                setMessagesForUser(otherUser._id, (prev: LocalMessage[]) =>
                    prev.map((message) => {
                        if (
                            message?.from?._id === otherUser._id &&
                            message.status !== 'seen'
                        ) {
                            return {
                                ...message,
                                status: 'seen',
                            };
                        }

                        return message;
                    }),
                );
            }
        };

        socket.on('message:received', handleReceivedMessage);

        socket.on('message:sent', handleSentMessage);

        socket.on('user:typing', handleTyping);

        socket.on('user:stopTyping', handleStopTyping);

        socket.on('message:delivered', handleDelivered);

        socket.on('message:seen', handleSeen);

        socket.on('disconnect', handleDisconnect);

        // After a reconnect, refetch this conversation and merge, so
        // messages received while offline appear without losing local
        // pending/error ones.
        const handleResync = () => {
            api.get(
                `/messages/conversation/${otherUser._id}?limit=20&skip=0`,
            )
                .then((res) => {
                    if (cancelled) return;
                    const fetched: LocalMessage[] = res.data.messages || [];
                    setMessagesForUser(
                        otherUser._id as string,
                        (prev: LocalMessage[]) => {
                            const fetchedKeys = new Set(
                                fetched.flatMap((m) => [
                                    m._id,
                                    m.clientMessageId,
                                    m.tempId,
                                ]),
                            );
                            const kept = prev.filter(
                                (m) =>
                                    !fetchedKeys.has(m._id) &&
                                    !fetchedKeys.has(
                                        m.clientMessageId ?? '',
                                    ) &&
                                    !fetchedKeys.has(m.tempId ?? ''),
                            );
                            return [...kept, ...fetched].sort(
                                (a, b) =>
                                    new Date(a.createdAt).getTime() -
                                    new Date(b.createdAt).getTime(),
                            );
                        },
                    );
                    setHasMore(Boolean(res.data.hasMore));
                })
                .catch((err) =>
                    console.error('Failed to resync conversation:', err),
                );
        };

        window.addEventListener('safqa:chat-resync', handleResync);

        return () => {
            cancelled = true;

            window.removeEventListener('safqa:chat-resync', handleResync);

            if (typingReceiveTimeoutRef.current) {
                clearTimeout(typingReceiveTimeoutRef.current);
                typingReceiveTimeoutRef.current = null;
            }

            socket.off('message:received', handleReceivedMessage);

            socket.off('message:sent', handleSentMessage);

            socket.off('user:typing', handleTyping);

            socket.off('user:stopTyping', handleStopTyping);

            socket.off('message:delivered', handleDelivered);

            socket.off('message:seen', handleSeen);

            socket.off('disconnect', handleDisconnect);
        };
    }, [otherUser._id]);

    // ======================================================
    // FILE UPLOAD
    // ======================================================

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];

        if (!file) {
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            showError(t('messages.fileTooLarge'));

            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }

            return;
        }

        if (!file.type.startsWith('image/')) {
            showError(
                t('messages.onlyImages', {
                    defaultValue: 'المرفقات المدعومة حالياً هي الصور فقط',
                }),
            );
            if (fileInputRef.current) fileInputRef.current.value = '';
            return;
        }

        const clientMessageId = newClientMessageId();
        try {
            // Signed direct-to-Cloudinary upload, then send the
            // message with the attachment URL.
            const uploaded = await uploadImage(file, { type: 'message' });

            addMessageForUser(otherUser._id as string, {
                _id: clientMessageId,
                tempId: clientMessageId,
                clientMessageId,
                from: currentUser,
                to: otherUser,
                message: '',
                text: '',
                fileUrl: uploaded.url,
                fileType: file.type,
                status: 'pending',
                createdAt: new Date().toISOString(),
            });

            const res = await api.post(`/messages`, {
                toUserId: otherUser?._id ?? '',
                message: '',
                fileUrl: uploaded.url,
                fileType: file.type,
                tempId: clientMessageId,
                clientMessageId,
            });

            const savedMessage = res.data?.message ?? res.data;
            setMessagesForUser(
                otherUser._id as string,
                (prev: LocalMessage[]) =>
                    prev.map((message) =>
                        message.clientMessageId === clientMessageId
                            ? {
                                  ...message,
                                  ...(savedMessage?._id ? savedMessage : {}),
                                  status:
                                      message.status === 'seen' ||
                                      message.status === 'delivered'
                                          ? message.status
                                          : ('sent' as const),
                                  tempId: clientMessageId,
                                  clientMessageId,
                              }
                            : message,
                    ),
            );

            requestAnimationFrame(() => {
                scrollToBottom('smooth', chatContainerRef);
            });
        } catch (err) {
            console.error('Failed to upload file:', err);

            setMessagesForUser(
                otherUser._id as string,
                (prev: LocalMessage[]) =>
                    prev.map((message) =>
                        message.clientMessageId === clientMessageId
                            ? { ...message, status: 'error' as const }
                            : message,
                    ),
            );

            showError(t('messages.uploadFailed'));
        } finally {
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        }
    };

    // ======================================================
    // CLEANUP TYPING
    // ======================================================

    useEffect(() => {
        return () => {
            if (typingTimeoutRef.current) {
                clearTimeout(typingTimeoutRef.current);
            }
            if (typingReceiveTimeoutRef.current) {
                clearTimeout(typingReceiveTimeoutRef.current);
            }
            // Closing/minimizing while typing must not leave a stuck
            // "typing…" on the other side.
            if (isTypingRef.current) {
                socket.emit('user:stopTyping', {
                    to: otherUser._id,
                    from: currentUser._id,
                });
                isTypingRef.current = false;
            }
        };
    }, []);

    // ======================================================
    // AUTH
    // ======================================================

    if (!auth?._id) {
        return <Navigate to={path.Login} replace />;
    }

    // ======================================================
    // ALIGNMENT (RTL / LTR aware)
    // ======================================================

    const mineAlign = dir === 'rtl' ? 'flex-start' : 'flex-end';

    const theirsAlign = dir === 'rtl' ? 'flex-end' : 'flex-start';

    // ======================================================
    // RENDER
    // ======================================================

    return (
        <Box
            sx={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                bgcolor: 'background.paper',
                position: 'relative',
                overflow: 'hidden',
            }}
        >
            {/* ================================================= */}
            {/* MESSAGE MENU */}
            {/* ================================================= */}

            <Menu
                id='message-menu'
                anchorEl={anchorEl}
                open={menuOpen}
                onClose={handleMenuClose}
                keepMounted
                disablePortal={false}
                anchorOrigin={{
                    vertical: 'bottom',
                    horizontal: dir === 'rtl' ? 'left' : 'right',
                }}
                transformOrigin={{
                    vertical: 'top',
                    horizontal: dir === 'rtl' ? 'left' : 'right',
                }}
                TransitionComponent={Fade}
                transitionDuration={150}
                slotProps={{
                    root: {
                        sx: {
                            zIndex: 999999,
                        },
                    },

                    transition: {
                        onExited: () => setSelectedMessageId(null),
                    },

                    paper: {
                        sx: {
                            minWidth: 160,

                            mt: 0.5,

                            borderRadius: 2.5,

                            boxShadow: 6,

                            overflow: 'hidden',

                            zIndex: 999999,

                            '& .MuiMenuItem-root': {
                                fontSize: '0.875rem',
                                py: 1,
                                gap: 1,
                            },
                        },
                    },
                }}
            >
                {/* EDIT */}

                {selectedMessage &&
                    !selectedMessage.fileUrl &&
                    selectedMessage.from?._id === currentUser._id && (
                        <MenuItem
                            onClick={() => handleEditClick(selectedMessage)}
                            disabled={isEditing}
                        >
                            <ListItemIcon>
                                <EditIcon fontSize='small' />
                            </ListItemIcon>

                            <ListItemText
                                primary={t('messages.edit') || 'Edit'}
                            />
                        </MenuItem>
                    )}

                {/* DELETE */}

                {selectedMessage &&
                    selectedMessage.from?._id === currentUser._id && (
                        <MenuItem
                            onClick={() => {
                                if (selectedMessageId) {
                                    void handleDeleteClick(selectedMessageId);
                                }
                            }}
                            disabled={deletingMessageId === selectedMessageId}
                            sx={{
                                color: 'error.main',
                            }}
                        >
                            <ListItemIcon
                                sx={{
                                    color: 'error.main',
                                }}
                            >
                                <DeleteIcon fontSize='small' />
                            </ListItemIcon>

                            <ListItemText
                                primary={t('messages.delete') || 'Delete'}
                            />
                        </MenuItem>
                    )}
            </Menu>

            {/* ================================================= */}
            {/* DISCONNECTED INDICATOR */}
            {/* ================================================= */}

            {!socketConnected && (
                <Box
                    role='status'
                    sx={{
                        px: 2,
                        py: 0.75,
                        textAlign: 'center',
                        bgcolor: 'warning.main',
                        color: 'warning.contrastText',
                        flexShrink: 0,
                    }}
                >
                    <Typography variant='caption' fontWeight={700}>
                        {t('messages.disconnected')}
                    </Typography>
                </Box>
            )}

            {/* ================================================= */}
            {/* MESSAGES */}
            {/* ================================================= */}

            <Box
                ref={chatContainerRef}
                onScroll={(e) => {
                    const { scrollTop } = e.currentTarget;

                    const nearBottom = isNearBottom();

                    setShowScrollBtn(!nearBottom);

                    if (nearBottom && !isLoading && userMessages.length > 0) {
                        const lastMessage =
                            userMessages[userMessages.length - 1];

                        if (
                            lastMessage?.from?._id === otherUser._id &&
                            lastMessage.status !== 'seen'
                        ) {
                            if (lastSeenRef.current !== lastMessage._id) {
                                markAsSeen(lastMessage._id);
                            }
                        }
                    }

                    if (scrollTop === 0 && hasMore && !isFetchingMore) {
                        void loadOlder();
                    }
                }}
                sx={{
                    flexGrow: 1,

                    overflowY: 'auto',

                    p: { xs: 1.5, sm: 2.5 },

                    pb: 3,

                    display: 'flex',

                    flexDirection: 'column',

                    gap: 1,

                    overflowAnchor: 'auto',

                    overscrollBehaviorY: 'contain',

                    background: (theme) =>
                        theme.palette.mode === 'dark'
                            ? `radial-gradient(circle at 20% 20%, ${theme.palette.primary.dark}1A, transparent 45%),
                               radial-gradient(circle at 80% 80%, ${theme.palette.secondary.dark}1A, transparent 45%),
                               ${theme.palette.background.default}`
                            : `radial-gradient(circle at 20% 20%, ${theme.palette.primary.light}25, transparent 45%),
                               radial-gradient(circle at 80% 80%, ${theme.palette.secondary.light}25, transparent 45%),
                               ${theme.palette.background.default}`,

                    '&::-webkit-scrollbar': { width: 6 },

                    '&::-webkit-scrollbar-track': { bgcolor: 'transparent' },

                    '&::-webkit-scrollbar-thumb': {
                        bgcolor: 'divider',
                        borderRadius: 3,
                        '&:hover': { bgcolor: 'text.disabled' },
                    },

                    '@media (hover: hover)': {
                        '& .message-row:not(:hover) .message-menu-button': {
                            opacity: 0,
                            transform: 'scale(0.85)',
                        },
                    },
                }}
            >
                {/* PAGINATION LOADER */}

                {isFetchingMore && (
                    <Box
                        sx={{
                            display: 'flex',
                            justifyContent: 'center',
                            py: 1,
                        }}
                    >
                        <CircularProgress
                            aria-label={t('common.loading', 'جاري التحميل')}
                            size={20}
                        />
                    </Box>
                )}

                {/* LOADING */}

                {isLoading && !isFetchingMore ? (
                    <Box
                        sx={{
                            display: 'flex',
                            justifyContent: 'center',
                            mt: 4,
                        }}
                    >
                        <CircularProgress
                            aria-label={t('common.loading', 'جاري التحميل')}
                            size={24}
                        />
                    </Box>
                ) : (
                    userMessages.map((msg) => {
                        const isMe = msg?.from?._id === currentUser._id;

                        const isFile = Boolean(msg.fileUrl);

                        // Structured listing card, or a legacy
                        // interest message recognised from its raw
                        // product link (rendered as a card too).
                        const rawText = msg?.message ?? msg?.text ?? '';
                        const legacyCard = msg.postCard
                            ? null
                            : parseLegacyInterestMessage(rawText);
                        const postCard = msg.postCard ?? legacyCard?.card;
                        const displayText = legacyCard
                            ? legacyCard.rest
                            : rawText;

                        const isEditingThis = editingMessageId === msg._id;

                        return (
                            <Box
                                key={msg._id}
                                data-message-id={msg._id}
                                className='message-row'
                                sx={{
                                    alignSelf: isMe ? mineAlign : theirsAlign,

                                    position: 'relative',

                                    maxWidth: { xs: '88%', sm: '75%' },
                                }}
                            >
                                <Paper
                                    elevation={0}
                                    sx={{
                                        p: { xs: '11px 14px', sm: '12px 16px' },

                                        minWidth: '80px',

                                        maxWidth: '100%',

                                        display: 'flex',

                                        flexDirection: 'column',

                                        gap: 0.5,

                                        position: 'relative',

                                        wordBreak: 'break-word',

                                        borderRadius: isMe
                                            ? '22px 22px 6px 22px'
                                            : '22px 22px 22px 6px',

                                        background: isMe
                                            ? (theme) =>
                                                  theme.palette.mode === 'dark'
                                                      ? `linear-gradient(135deg, ${theme.palette.primary.dark}, ${theme.palette.primary.main})`
                                                      : `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.light})`
                                            : (theme) =>
                                                  theme.palette.mode === 'dark'
                                                      ? theme.palette.grey[800]
                                                      : theme.palette.background
                                                            .paper,

                                        color: isMe
                                            ? 'primary.contrastText'
                                            : 'text.primary',

                                        boxShadow: isMe
                                            ? (theme) =>
                                                  `0 2px 8px ${theme.palette.primary.main}30`
                                            : (theme) =>
                                                  `0 1px 3px ${theme.palette.common.black}0F`,

                                        border: !isMe ? '1px solid' : 'none',

                                        borderColor: 'divider',

                                        transition:
                                            'box-shadow 0.2s ease, transform 0.15s ease',

                                        '&:hover': {
                                            boxShadow: isMe
                                                ? (theme) =>
                                                      `0 4px 14px ${theme.palette.primary.main}45`
                                                : (theme) =>
                                                      `0 3px 10px ${theme.palette.common.black}18`,
                                        },
                                    }}
                                >
                                    {/* ================================= */}
                                    {/* THREE DOTS */}
                                    {/* ================================= */}

                                    {isMe && (
                                        <IconButton
                                            className='message-menu-button'
                                            size='small'
                                            aria-label={
                                                t('messages.options') ||
                                                'Message options'
                                            }
                                            aria-haspopup='true'
                                            aria-controls={
                                                menuOpen
                                                    ? 'message-menu'
                                                    : undefined
                                            }
                                            aria-expanded={
                                                menuOpen ? 'true' : undefined
                                            }
                                            onMouseDown={(e) => {
                                                e.stopPropagation();
                                            }}
                                            onClick={(e) =>
                                                handleMessageMenuOpen(e, msg)
                                            }
                                            sx={{
                                                position: 'absolute',

                                                top: -20,

                                                [dir === 'rtl'
                                                    ? 'left'
                                                    : 'right']: '90%',

                                                width: 28,

                                                height: 28,

                                                bgcolor: 'background.paper',

                                                border: '1px solid',

                                                borderColor: 'divider',

                                                boxShadow: 2,

                                                zIndex: 100,

                                                opacity: 1,

                                                transform: 'scale(1)',

                                                transition:
                                                    'opacity 0.18s ease, transform 0.18s ease, box-shadow 0.18s ease',

                                                '&:hover': {
                                                    bgcolor: 'action.hover',
                                                    boxShadow: 3,
                                                    transform: 'scale(1.08)',
                                                },

                                                '& .MuiSvgIcon-root': {
                                                    fontSize: 16,
                                                    color: 'text.secondary',
                                                },
                                            }}
                                        >
                                            <MoreVertIcon fontSize='small' />
                                        </IconButton>
                                    )}

                                    {/* ================================= */}
                                    {/* EDITING */}
                                    {/* ================================= */}

                                    {isEditingThis && !isFile ? (
                                        <Box
                                            sx={{
                                                minWidth: {
                                                    xs: 200,
                                                    sm: 260,
                                                },

                                                maxWidth: '100%',
                                            }}
                                        >
                                            <TextField
                                                autoFocus
                                                fullWidth
                                                multiline
                                                minRows={1}
                                                maxRows={5}
                                                size='small'
                                                label={t(
                                                    'messages.editMessage',
                                                    'تعديل الرسالة',
                                                )}
                                                aria-label={t(
                                                    'messages.editMessage',
                                                    'تعديل الرسالة',
                                                )}
                                                title={t(
                                                    'messages.editMessage',
                                                    'تعديل الرسالة',
                                                )}
                                                value={editingText}
                                                onChange={(e) =>
                                                    setEditingText(
                                                        e.target.value,
                                                    )
                                                }
                                                onKeyDown={(e) => {
                                                    if (e.key === 'Escape') {
                                                        handleCancelEdit();
                                                    }

                                                    if (
                                                        (e.ctrlKey ||
                                                            e.metaKey) &&
                                                        e.key === 'Enter'
                                                    ) {
                                                        e.preventDefault();

                                                        void handleUpdateMessage();
                                                    }
                                                }}
                                                sx={{
                                                    '& .MuiInputBase-root': {
                                                        bgcolor:
                                                            'background.paper',
                                                    },
                                                }}
                                            />

                                            <Box
                                                sx={{
                                                    display: 'flex',

                                                    justifyContent: 'flex-end',

                                                    gap: 0.5,

                                                    mt: 1,
                                                }}
                                            >
                                                <Button
                                                    size='small'
                                                    onClick={handleCancelEdit}
                                                    disabled={isEditing}
                                                >
                                                    {t('common.cancel') ||
                                                        t(
                                                            'messages.cancelEdit',
                                                        ) ||
                                                        'Cancel'}
                                                </Button>

                                                <Button
                                                    size='small'
                                                    variant='contained'
                                                    onClick={() =>
                                                        void handleUpdateMessage()
                                                    }
                                                    disabled={
                                                        !editingText.trim() ||
                                                        isEditing
                                                    }
                                                >
                                                    {isEditing ? (
                                                        <CircularProgress
                                                            aria-label={t(
                                                                'common.loading',
                                                                'جاري التحميل',
                                                            )}
                                                            size={16}
                                                        />
                                                    ) : (
                                                        t(
                                                            'messages.saveEdit',
                                                        ) || 'Save'
                                                    )}
                                                </Button>
                                            </Box>
                                        </Box>
                                    ) : isFile ? (
                                        /* ================================= */
                                        /* FILE */
                                        /* ================================= */

                                        <Box
                                            sx={{
                                                display: 'flex',

                                                flexDirection: 'column',

                                                gap: 1,
                                            }}
                                        >
                                            {msg.fileType?.includes('image') ? (
                                                <img
                                                    src={msg.fileUrl}
                                                    alt={t(
                                                        'messages.sentImage',
                                                        'صورة مرفقة في المحادثة',
                                                    )}
                                                    style={{
                                                        maxWidth: '100%',
                                                        maxHeight: 260,
                                                        borderRadius: 10,
                                                        cursor: 'pointer',
                                                        objectFit: 'cover',
                                                    }}
                                                    onClick={() =>
                                                        window.open(
                                                            msg.fileUrl,
                                                            '_blank',
                                                            'noopener,noreferrer',
                                                        )
                                                    }
                                                />
                                            ) : (
                                                <Box
                                                    sx={{
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: 1,
                                                        p: 1,
                                                        bgcolor: 'action.hover',
                                                        borderRadius: 1.5,
                                                    }}
                                                >
                                                    <InsertDriveFileIcon aria-hidden='true' />

                                                    <Button
                                                        variant='text'
                                                        size='small'
                                                        onClick={() =>
                                                            window.open(
                                                                msg.fileUrl,
                                                                '_blank',
                                                                'noopener,noreferrer',
                                                            )
                                                        }
                                                        aria-label={t(
                                                            'messages.viewFile',
                                                            'عرض الملف المرفق',
                                                        )}
                                                    >
                                                        {t(
                                                            'messages.viewFile',
                                                            'عرض الملف',
                                                        )}
                                                    </Button>
                                                </Box>
                                            )}
                                        </Box>
                                    ) : (
                                        /* ================================= */
                                        /* TEXT */
                                        /* ================================= */

                                        <Box
                                            sx={{
                                                minWidth: 0,
                                            }}
                                        >
                                            {postCard && (
                                                <PostMessageCard
                                                    card={postCard}
                                                    isMe={isMe}
                                                    onNavigate={() => {
                                                        if (
                                                            window.matchMedia(
                                                                '(max-width: 899px)',
                                                            ).matches
                                                        ) {
                                                            minimizeChat(
                                                                otherUser._id as string,
                                                            );
                                                        }
                                                    }}
                                                />
                                            )}

                                            {displayText ? (
                                            <Typography
                                                variant='body2'
                                                sx={{
                                                    wordBreak: 'break-word',

                                                    lineHeight: 1.5,

                                                    whiteSpace: 'pre-wrap',

                                                    fontSize: '0.9rem',
                                                }}
                                            >
                                                <Linkify
                                                    text={displayText}
                                                    isMe={isMe}
                                                    onInternalNavigate={() => {
                                                        // Mobile: the floating chat is fullscreen,
                                                        // so minimize it to reveal the page.
                                                        if (
                                                            window.matchMedia(
                                                                '(max-width: 899px)',
                                                            ).matches
                                                        ) {
                                                            minimizeChat(
                                                                otherUser._id as string,
                                                            );
                                                        }
                                                    }}
                                                />
                                            </Typography>
                                            ) : null}

                                            {/* EDITED */}

                                            {msg.edited && (
                                                <Typography
                                                    component='span'
                                                    variant='caption'
                                                    sx={{
                                                        display: 'inline-block',

                                                        mt: 0.25,

                                                        opacity: 0.7,

                                                        fontSize: '0.68rem',

                                                        fontStyle: 'italic',
                                                    }}
                                                >
                                                    {t('messages.edited') ||
                                                        'edited'}
                                                </Typography>
                                            )}
                                        </Box>
                                    )}

                                    {/* ================================= */}
                                    {/* STATUS + TIME */}
                                    {/* ================================= */}

                                    {!isEditingThis && (
                                        <Box
                                            sx={{
                                                display: 'flex',

                                                alignItems: 'center',

                                                justifyContent: 'flex-end',

                                                gap: 0.5,

                                                mt: 0.25,

                                                minHeight: 14,
                                            }}
                                        >
                                            <Typography
                                                component='span'
                                                sx={{
                                                    fontSize: '0.65rem',

                                                    opacity: isMe ? 0.8 : 0.65,

                                                    color: isMe
                                                        ? 'inherit'
                                                        : 'text.secondary',

                                                    whiteSpace: 'nowrap',
                                                }}
                                            >
                                                {String(
                                                    formatMessageTime(
                                                        msg?.createdAt
                                                            ? new Date(
                                                                  msg.createdAt,
                                                              )
                                                            : new Date(),
                                                    ),
                                                )}
                                            </Typography>

                                            {isMe && (
                                                <Box
                                                    sx={{
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        '& svg': {
                                                            fontSize: 14,
                                                        },
                                                    }}
                                                >
                                                    {getStatusIcon(msg.status)}
                                                </Box>
                                            )}
                                        </Box>
                                    )}
                                </Paper>
                            </Box>
                        );
                    })
                )}

                {/* ============================================= */}
                {/* TYPING */}
                {/* ============================================= */}

                {typing && (
                    <Fade in={typing}>
                        <Box
                            sx={{
                                alignSelf: theirsAlign,

                                bgcolor: 'background.paper',

                                border: '1px solid',

                                borderColor: 'divider',

                                px: 1.5,

                                py: 0.75,

                                borderRadius: '22px 22px 22px 6px',

                                maxWidth: 'fit-content',

                                boxShadow: 1,

                                display: 'flex',

                                alignItems: 'center',

                                gap: 0.75,
                            }}
                        >
                            <Box
                                sx={{
                                    display: 'flex',
                                    gap: 0.3,
                                }}
                            >
                                {[0, 1, 2].map((i) => (
                                    <Box
                                        key={i}
                                        sx={{
                                            width: 6,
                                            height: 6,
                                            borderRadius: '50%',
                                            bgcolor: 'primary.main',
                                            animation:
                                                'typingBounce 1.2s infinite',
                                            animationDelay: `${i * 0.15}s`,
                                            '@keyframes typingBounce': {
                                                '0%, 60%, 100%': {
                                                    transform: 'translateY(0)',
                                                    opacity: 0.4,
                                                },
                                                '30%': {
                                                    transform:
                                                        'translateY(-4px)',
                                                    opacity: 1,
                                                },
                                            },
                                        }}
                                    />
                                ))}
                            </Box>

                            <Typography
                                variant='caption'
                                sx={{
                                    fontStyle: 'italic',

                                    color: 'text.secondary',
                                }}
                            >
                                {otherUser.name?.first} {t('common.typing')}
                                ...
                            </Typography>
                        </Box>
                    </Fade>
                )}

                {/* ============================================= */}
                {/* SCROLL TO BOTTOM */}
                {/* ============================================= */}

                <Zoom in={showScrollBtn}>
                    <Fab
                        aria-label={
                            t('messages.scrollToLatest') ||
                            'Scroll to latest messages'
                        }
                        color='primary'
                        size='small'
                        onClick={() =>
                            scrollToBottom('smooth', chatContainerRef)
                        }
                        sx={{
                            position: 'sticky',

                            bottom: 8,

                            alignSelf:
                                dir === 'rtl' ? 'flex-start' : 'flex-end',

                            ml: dir === 'rtl' ? 1 : 'auto',

                            mr: dir === 'rtl' ? 'auto' : 1,

                            zIndex: 10,

                            boxShadow: 4,

                            width: 44,

                            height: 44,

                            transition: 'transform 0.15s',

                            '&:hover': {
                                transform: 'translateY(-2px)',
                            },
                        }}
                    >
                        <ArrowDownwardIcon fontSize='small' />
                    </Fab>
                </Zoom>
            </Box>

            {/* ================================================= */}
            {/* INPUT */}
            {/* ================================================= */}

            <Box
                sx={{
                    p: { xs: 1, sm: 1.5 },
                    pb: { xs: 'max(8px, env(safe-area-inset-bottom))', sm: 1.5 },
                    bgcolor: 'background.paper',

                    borderTop: '1px solid',

                    borderColor: 'divider',

                    backdropFilter: 'blur(8px)',
                }}
            >
                <input
                    type='file'
                    hidden
                    aria-label={t('messages.attachFile') || 'Attach a file'}
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    accept='image/*'
                />

                <Box
                    sx={{
                        display: 'flex',

                        alignItems: 'flex-end',

                        gap: 1,

                        p: 0.75,

                        borderRadius: '26px',

                        bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(245,212,138,0.07)' : '#FFF9EF',
                        boxShadow: '0 14px 34px -26px rgba(92,58,18,0.55)',

                        border: '1px solid',

                        borderColor: 'divider',

                        transition: 'border-color 0.2s, box-shadow 0.2s',

                        '&:focus-within': {
                            borderColor: 'primary.main',

                            boxShadow: (theme) =>
                                `0 0 0 3px ${theme.palette.primary.main}20`,
                        },
                    }}
                >
                    {/* ATTACH */}

                    <Tooltip
                        title={
                            t('messages.attachmentHint') ||
                            'Attachments: images, PDF, or Word documents'
                        }
                        arrow
                    >
                        <IconButton
                            color='primary'
                            size='small'
                            aria-label={
                                t('messages.attachFile') || 'Attach a file'
                            }
                            onClick={() => fileInputRef.current?.click()}
                            sx={{ alignSelf: 'flex-end', mb: 0.25 }}
                        >
                            <AttachFileIcon fontSize='small' />
                        </IconButton>
                    </Tooltip>

                    {/* INPUT */}

                    <TextField
                        fullWidth
                        size='small'
                        multiline
                        maxRows={4}
                        value={input}
                        onChange={handleInputChange}
                        onKeyDown={(e) => {
                            // Desktop: Enter sends, Shift+Enter = new line.
                            // Touch devices (mobile / Capacitor): Enter = new line.
                            const isDesktop =
                                window.matchMedia('(pointer: fine)').matches;

                            if (
                                isDesktop &&
                                e.key === 'Enter' &&
                                !e.shiftKey &&
                                !e.nativeEvent.isComposing
                            ) {
                                e.preventDefault();

                                handleSend();
                            }
                        }}
                        key={`composer-${i18n.language}`}
                        title={t('messages.typeMessage')}
                        aria-label={t('messages.typeMessage')}
                        placeholder={t('messages.typeMessage')}
                        variant='standard'
                        InputProps={{
                            disableUnderline: true,

                            sx: { px: 0.5, py: 0.25 },

                            'aria-label': t(
                                'messages.typeMessage',
                                'اكتب رسالة',
                            ),

                            endAdornment: (
                                <InputAdornment position='end'>
                                    <IconButton
                                        color='primary'
                                        size='small'
                                        aria-label={t(
                                            'messages.send',
                                            'إرسال',
                                        )}
                                        onClick={handleSend}
                                        disabled={!input.trim()}
                                        sx={{
                                            bgcolor: 'primary.main',

                                            color: 'primary.contrastText',

                                            width: 44,

                                            height: 44,
                                            minWidth: 44,
                                            minHeight: 44,
                                            borderRadius: '50%',
                                            background: 'linear-gradient(135deg, #B8860B 0%, #8B4513 100%)',
                                            boxShadow: '0 12px 26px -14px rgba(139,69,19,0.8)',

                                            ml: 0.5,

                                            transition:
                                                'transform 0.15s, opacity 0.15s, background-color 0.15s',

                                            '&:hover': {
                                                background: 'linear-gradient(135deg, #C89412 0%, #9A4F16 100%)',
                                            },

                                            '&.Mui-disabled': {
                                                bgcolor:
                                                    'action.disabledBackground',

                                                color: 'action.disabled',
                                            },

                                            '&:active': {
                                                transform: 'scale(0.92)',
                                            },
                                        }}
                                    >
                                        <SendIcon
                                            aria-hidden={true}
                                            sx={{
                                                fontSize: 18,

                                                transform:
                                                    dir === 'rtl'
                                                        ? 'rotate(180deg)'
                                                        : 'none',
                                            }}
                                        />
                                    </IconButton>
                                </InputAdornment>
                            ),
                        }}
                    />
                </Box>
            </Box>

            <Suspense fallback={<Loader />}>
                <AlertDialogs
                    onConfirm={() => handleConfirmDeleteMessage()}
                    onHide={() => {
                        if (deletingMessageId) {
                            return;
                        }

                        setMessageToDelete(null);
                        setShowDeleteMessageModal(false);
                    }}
                    show={showDeleteMessageModal}
                    title={t('messages.delete') || 'Delete message'}
                    description={t('messages.deleteConfirm')}
                    confirmText={
                        t('modals.report.actions.delete_message') || 'Yes'
                    }
                    cancelText={t('common.cancel') || 'Cancel'}
                    successText={
                        t('messages.deleteSuccess') ||
                        'Message deleted successfully'
                    }
                    errorText={
                        t('messages.deleteFailed') || 'Failed to delete message'
                    }
                />
            </Suspense>
        </Box>
    );
};

// key remounts the chat when the other user changes,
// so all state/refs start fresh without resetting them in an effect.
const ChatBox: FunctionComponent<ChatBoxProps> = (props) => (
    <ChatBoxInner key={props.otherUser._id} {...props} />
);

export default ChatBox;