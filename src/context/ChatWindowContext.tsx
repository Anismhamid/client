import {
    createContext,
    useContext,
    useState,
    useEffect,
    ReactNode,
    useCallback,
    useRef,
} from 'react';

import { BaseUser, MessagePostCard } from '../interfaces/chat/chatUser';
import api from '../services/api';

interface ChatWindow {
    user: BaseUser;
    minimized: boolean;
    initialMessage?: string;
    initialPostCard?: MessagePostCard;
    /** Unique per openChat(..., initialMessage) call; claimed exactly once. */
    initialMessageId?: string;
}

interface ChatWindowContextType {
    chats: ChatWindow[];
    openChat: (
        user: BaseUser,
        initialMessage?: string,
        initialPostCard?: MessagePostCard,
    ) => void;
    minimizeChat: (id: string) => void;
    closeChat: (id: string) => void;
    getInitialMessage: (userId: string) => string | undefined;
    clearInitialMessage: (userId: string) => void;
    /**
     * Atomically claim the pending initial message for a chat window.
     * Returns true exactly once per initialMessageId, even though the
     * ChatBox unmounts on minimize and remounts on reopen.
     */
    claimInitialMessage: (userId: string, initialMessageId?: string) => boolean;
    clearChats: () => void;
}

interface ConversationResponse {
    user?: BaseUser;
}

const ChatWindowContext = createContext<ChatWindowContextType | null>(null);

export const ChatWindowProvider = ({
    children,
}: {
    children: ReactNode;
}) => {
    const [chats, setChats] = useState<ChatWindow[]>([]);

    // Initial messages already claimed (sent or failed). Lives in the
    // provider, so minimize/reopen remounts cannot resend them.
    const claimedInitialMessagesRef = useRef<Set<string>>(new Set());

    // ======================================================
    // OPEN CHAT
    // ======================================================

    const openChat = useCallback(
        (user: BaseUser, initialMessage?: string, initialPostCard?: MessagePostCard) => {
            const userId = user?._id;

            if (!userId) {
                console.warn('Cannot open chat: user ID is missing');
                return;
            }

            // A fresh initial message (e.g. tapping "contact seller" on a
            // post) gets a fresh id and is sent once; reopening/minimizing
            // without one keeps the old id, which is already claimed.
            const initialMessageId = initialMessage
                ? `initial-${Date.now()}-${Math.random()
                      .toString(36)
                      .slice(2, 10)}`
                : undefined;

            setChats((prev) => {
                const existingChat = prev.find(
                    (chat) => chat.user._id === userId,
                );

                if (existingChat) {
                    return prev.map((chat) =>
                        chat.user._id === userId
                            ? {
                                  ...chat,
                                  user: {
                                      ...chat.user,
                                      ...user,
                                  },
                                  minimized: false,
                                  initialMessage:
                                      initialMessage ?? chat.initialMessage,
                                  initialPostCard:
                                      initialPostCard ?? chat.initialPostCard,
                                  initialMessageId:
                                      initialMessageId ??
                                      chat.initialMessageId,
                              }
                            : chat,
                    );
                }

                return [
                    ...prev,
                    {
                        user,
                        minimized: false,
                        initialMessage,
                        initialPostCard,
                        initialMessageId,
                    },
                ];
            });
        },
        [],
    );

    // ======================================================
    // OPEN CHAT FROM NOTIFICATION
    // ======================================================

    useEffect(() => {
        const handleOpenFloatingChat = async (event: Event) => {
            const customEvent = event as CustomEvent<{
                userId?: string;
                senderId?: string;
                fromUserId?: string;
                from?: string;
            }>;

            const userId =
                customEvent.detail?.userId ??
                customEvent.detail?.senderId ??
                customEvent.detail?.fromUserId ??
                customEvent.detail?.from;

            if (!userId || typeof userId !== 'string') {
                console.warn(
                    'Cannot open notification chat: invalid user ID',
                );
                return;
            }

            try {
                // Get conversations accessible to the current user.
                // Do not use GET /users/:userId here because that route
                // intentionally restricts access to other user profiles.

                const { data } = await api.get('/messages/conversations');

                const conversations: ConversationResponse[] =
                    Array.isArray(data?.conversations)
                        ? data.conversations
                        : [];

                const conversation = conversations.find(
                    (item) => item.user?._id === userId,
                );

                if (!conversation?.user?._id) {
                    console.warn(
                        'Notification chat not found in conversations:',
                        userId,
                    );
                    return;
                }

                openChat(conversation.user);
            } catch (error) {
                console.error(
                    'Failed to open chat from notification:',
                    error,
                );
            }
        };

        window.addEventListener(
            'open-floating-chat',
            handleOpenFloatingChat,
        );

        return () => {
            window.removeEventListener(
                'open-floating-chat',
                handleOpenFloatingChat,
            );
        };
    }, [openChat]);

    // ======================================================
    // CLEAR CHATS
    // ======================================================

    const clearChats = useCallback(() => {
        setChats([]);
    }, []);

    // ======================================================
    // MINIMIZE CHAT
    // ======================================================

    const minimizeChat = useCallback((id: string) => {
        setChats((prev) =>
            prev.map((chat) =>
                chat.user._id === id
                    ? { ...chat, minimized: true }
                    : chat,
            ),
        );
    }, []);

    // ======================================================
    // CLOSE CHAT
    // ======================================================

    const closeChat = useCallback((id: string) => {
        setChats((prev) =>
            prev.filter((chat) => chat.user._id !== id),
        );
    }, []);

    // ======================================================
    // GET INITIAL MESSAGE
    // ======================================================

    const getInitialMessage = useCallback(
        (userId: string) => {
            const chat = chats.find(
                (chat) => chat.user._id === userId,
            );

            return chat?.initialMessage;
        },
        [chats],
    );

    // ======================================================
    // CLEAR INITIAL MESSAGE
    // ======================================================

    const clearInitialMessage = useCallback((userId: string) => {
        setChats((prev) =>
            prev.map((chat) =>
                chat.user._id === userId
                    ? {
                          ...chat,
                          initialMessage: undefined,
                          initialPostCard: undefined,
                          initialMessageId: undefined,
                      }
                    : chat,
            ),
        );
    }, []);

    const claimInitialMessage = useCallback(
        (userId: string, initialMessageId?: string) => {
            if (!initialMessageId) return false;
            const key = `${userId}:${initialMessageId}`;
            if (claimedInitialMessagesRef.current.has(key)) return false;
            claimedInitialMessagesRef.current.add(key);
            // Drop it from state so a remount does not even see it again.
            setChats((prev) =>
                prev.map((chat) =>
                    chat.user._id === userId &&
                    chat.initialMessageId === initialMessageId
                        ? {
                              ...chat,
                              initialMessage: undefined,
                              initialPostCard: undefined,
                              initialMessageId: undefined,
                          }
                        : chat,
                ),
            );
            return true;
        },
        [],
    );

    // ======================================================
    // PROVIDER
    // ======================================================

    return (
        <ChatWindowContext.Provider
            value={{
                chats,
                openChat,
                minimizeChat,
                closeChat,
                getInitialMessage,
                clearInitialMessage,
                claimInitialMessage,
                clearChats,
            }}
        >
            {children}
        </ChatWindowContext.Provider>
    );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useChatWindow = () => {
    const ctx = useContext(ChatWindowContext);

    if (!ctx) {
        throw new Error('useChatWindow must be inside provider');
    }

    return ctx;
};