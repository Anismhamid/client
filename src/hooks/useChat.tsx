/* eslint-disable @typescript-eslint/no-explicit-any */
import {
    createContext,
    useContext,
    useState,
    ReactNode,
    useEffect,
    useCallback,
    useRef,
} from 'react';

import { LocalMessage } from '../interfaces/chat/localMessage';

import socket from '../socket/globalSocket';
import {
    PresenceInfo,
    emitActiveChat,
    parsePresence,
    presenceFromUser,
    publishChatSync,
    subscribeChatSync,
} from '../socket/chatSync';
import api from '../services/api';
import type { ConversationItem } from '../services/messages';

/**
 * Central chat state: messages, the single unread counter, presence,
 * which conversation is actually being read (currentChatId/activeChatIds)
 * and socket connectivity.
 *
 * Unread rules (one source of truth, no double counting):
 * - A locally received message increments once (de-duplicated by id /
 *   clientMessageId), only when it is incoming, unseen and its
 *   conversation is not the one being read.
 * - A server `message:unreadCount` absolute value overrides the local
 *   estimate; a message arriving right after such an event is assumed to
 *   already be included in it, so it is not counted twice.
 * - REST resyncs (initial load, ChatList, reconnect) merge with a
 *   fetch-start timestamp guard so a stale response cannot overwrite a
 *   newer local increment/read.
 * - Deleting an unread incoming message decrements; reading a
 *   conversation zeroes it and syncs other tabs (BroadcastChannel /
 *   storage event).
 */

interface ChatContextType {
    authId: string;

    messages: Record<string, LocalMessage[]>;

    setMessagesForUser: (
        userId: string,
        msgs: LocalMessage[] | ((prev: LocalMessage[]) => LocalMessage[]),
    ) => void;

    addMessageForUser: (userId: string, msg: LocalMessage) => void;

    updateMessage: (
        userId: string,
        messageId: string,
        data: Partial<LocalMessage>,
    ) => void;

    removeMessage: (userId: string, messageId: string) => void;

    /** Most recently opened conversation that is actually being read. */
    currentChatId: string | null;

    setCurrentChatId: (id: string | null) => void;

    /** All conversations currently open AND visible (being read). */
    activeChatIds: string[];

    registerActiveChat: (userId: string) => void;

    unregisterActiveChat: (userId: string) => void;

    isChatActive: (userId?: string | null) => boolean;

    unreadCounts: Record<string, number>;

    totalUnread: number;

    setUnreadForUser: (
        userId: string,
        count: number | ((prev: number) => number),
    ) => void;

    replaceUnreadCounts: (
        counts: Record<string, number>,
        fetchStartedAt?: number,
    ) => void;

    /** Zero the counter for a conversation and sync other tabs. */
    markChatRead: (userId: string) => void;

    presence: Record<string, PresenceInfo>;

    seedPresence: (
        entries: Array<{ userId?: string; user?: any }>,
        fetchStartedAt?: number,
    ) => void;

    socketConnected: boolean;

    updateMessageStatus: (
        userId: string,
        messageId: string,
        status: 'sent' | 'delivered' | 'seen',
    ) => void;
}

const ChatContext = createContext<ChatContextType | null>(null);

const STATUS_RANK: Record<string, number> = {
    error: 0,
    pending: 1,
    sent: 2,
    delivered: 3,
    seen: 4,
};

const normalizeMessage = (msg: LocalMessage): LocalMessage => {
    const raw = msg as any;
    const status =
        raw.status ??
        (raw.messageStatus === 'read' ? 'seen' : raw.messageStatus) ??
        'sent';
    return {
        ...msg,
        status,
        text: msg.text ?? msg.message,
        clientMessageId: raw.clientMessageId ?? raw.tempId,
        tempId: raw.tempId ?? raw.clientMessageId,
    };
};

const sameMessage = (a: LocalMessage, b: LocalMessage): boolean =>
    Boolean(
        (a._id && b._id && a._id === b._id) ||
            (a.clientMessageId &&
                b.clientMessageId &&
                a.clientMessageId === b.clientMessageId) ||
            (a.tempId && b.tempId && a.tempId === b.tempId) ||
            (a.tempId && b.clientMessageId && a.tempId === b.clientMessageId) ||
            (a.clientMessageId && b.tempId && a.clientMessageId === b.tempId),
    );

const mergeMessage = (
    existing: LocalMessage,
    incoming: LocalMessage,
): LocalMessage => {
    const keepStatus =
        (STATUS_RANK[existing.status] ?? 0) >
        (STATUS_RANK[incoming.status] ?? 0)
            ? existing.status
            : incoming.status;
    return {
        ...existing,
        ...incoming,
        // a locally failed/pending copy keeps its identity until the
        // server copy (real _id) replaces it
        status: existing.status === 'error' && incoming._id === existing._id
            ? 'error'
            : keepStatus,
        tempId: incoming.tempId ?? existing.tempId,
        clientMessageId:
            incoming.clientMessageId ?? existing.clientMessageId,
    };
};

const dedupeMessages = (list: LocalMessage[]): LocalMessage[] => {
    const result: LocalMessage[] = [];
    for (const raw of list) {
        const message = normalizeMessage(raw);
        const index = result.findIndex((m) => sameMessage(m, message));
        if (index === -1) result.push(message);
        else result[index] = mergeMessage(result[index], message);
    }
    return result;
};

const clampCount = (value: number): number =>
    Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;

export const ChatProvider = ({
    children,
    authId,
}: {
    children: ReactNode;
    authId: string;
}) => {
    const [messages, setMessages] = useState<Record<string, LocalMessage[]>>(
        {},
    );
    const [unreadCounts, setUnreadCounts] = useState<Record<string, number>>(
        {},
    );
    const [presence, setPresence] = useState<Record<string, PresenceInfo>>(
        {},
    );
    const [socketConnected, setSocketConnected] = useState(socket.connected);
    const [activeChatIds, setActiveChatIds] = useState<string[]>([]);

    const messagesRef = useRef(messages);
    const unreadRef = useRef(unreadCounts);
    const authIdRef = useRef(authId);
    useEffect(() => {
        messagesRef.current = messages;
    }, [messages]);
    useEffect(() => {
        unreadRef.current = unreadCounts;
    }, [unreadCounts]);
    useEffect(() => {
        authIdRef.current = authId;
    }, [authId]);

    // Conversations mounted (open, not minimized) vs actually being read
    // (mounted + tab visible). Only the latter suppress sound/toast/unread
    // and is reported to the server as activeChat.
    const mountedChatsRef = useRef<string[]>([]);
    const activeChatsRef = useRef<string[]>([]);

    // Unread bookkeeping
    const countedMessageIdsRef = useRef<Set<string>>(new Set());
    const lastLocalUnreadChangeRef = useRef<Map<string, number>>(new Map());
    const lastServerUnreadAtRef = useRef<Map<string, number>>(new Map());
    const presenceLiveAtRef = useRef<Map<string, number>>(new Map());

    // ======================================================
    // MESSAGES
    // ======================================================

    const setMessagesForUser = useCallback(
        (
            userId: string,
            msgs: LocalMessage[] | ((prev: LocalMessage[]) => LocalMessage[]),
        ) => {
            setMessages((prev) => {
                const next =
                    typeof msgs === 'function'
                        ? msgs(prev[userId] || [])
                        : msgs;
                return { ...prev, [userId]: dedupeMessages(next) };
            });
        },
        [],
    );

    const addMessageForUser = useCallback(
        (userId: string, msg: LocalMessage) => {
            const message = normalizeMessage(msg);
            setMessages((prev) => {
                const existing = prev[userId] || [];
                const index = existing.findIndex((m) =>
                    sameMessage(m, message),
                );
                if (index !== -1) {
                    const merged = [...existing];
                    merged[index] = mergeMessage(existing[index], message);
                    return { ...prev, [userId]: merged };
                }
                return { ...prev, [userId]: [...existing, message] };
            });
        },
        [],
    );

    const updateMessage = useCallback(
        (userId: string, messageId: string, data: Partial<LocalMessage>) => {
            setMessages((prev) => ({
                ...prev,
                [userId]: (prev[userId] || []).map((message) =>
                    message._id === messageId
                        ? { ...message, ...data }
                        : message,
                ),
            }));
        },
        [],
    );

    const removeMessage = useCallback((userId: string, messageId: string) => {
        setMessages((prev) => ({
            ...prev,
            [userId]: (prev[userId] || []).filter(
                (message) => message._id !== messageId,
            ),
        }));
    }, []);

    const updateMessageStatus = useCallback(
        (
            userId: string,
            messageId: string,
            status: 'sent' | 'delivered' | 'seen',
        ) => {
            setMessages((prev) => ({
                ...prev,
                [userId]: (prev[userId] || []).map((message) =>
                    message._id === messageId &&
                    (STATUS_RANK[status] ?? 0) >=
                        (STATUS_RANK[message.status] ?? 0)
                        ? { ...message, status }
                        : message,
                ),
            }));
        },
        [],
    );

    // ======================================================
    // UNREAD (single source of truth)
    // ======================================================

    const applyUnread = useCallback(
        (
            userId: string,
            count: number | ((prev: number) => number),
            broadcast: boolean,
        ) => {
            if (!userId) return;
            const prevCount = unreadRef.current[userId] || 0;
            const next = clampCount(
                typeof count === 'function' ? count(prevCount) : count,
            );
            lastLocalUnreadChangeRef.current.set(userId, Date.now());
            if (next === prevCount && unreadRef.current[userId] !== undefined) {
                // still broadcast reads so other tabs converge
                if (broadcast) {
                    publishChatSync({ type: 'unread', userId, count: next });
                }
                return;
            }
            unreadRef.current = { ...unreadRef.current, [userId]: next };
            setUnreadCounts(unreadRef.current);
            if (broadcast) {
                publishChatSync({ type: 'unread', userId, count: next });
            }
        },
        [],
    );

    const setUnreadForUser = useCallback(
        (userId: string, count: number | ((prev: number) => number)) => {
            applyUnread(userId, count, true);
        },
        [applyUnread],
    );

    const markChatRead = useCallback(
        (userId: string) => {
            if (!userId) return;
            applyUnread(userId, 0, false);
            publishChatSync({ type: 'read', userId });
        },
        [applyUnread],
    );

    const replaceUnreadCounts = useCallback(
        (counts: Record<string, number>, fetchStartedAt?: number) => {
            const startedAt = fetchStartedAt ?? 0;
            const next = { ...unreadRef.current };
            for (const [userId, count] of Object.entries(counts)) {
                // A local change newer than the fetch wins over the
                // (possibly stale) server snapshot.
                const lastLocal =
                    lastLocalUnreadChangeRef.current.get(userId) ?? 0;
                if (lastLocal > startedAt) continue;
                next[userId] = activeChatsRef.current.includes(userId)
                    ? 0
                    : clampCount(count);
            }
            unreadRef.current = next;
            setUnreadCounts(next);
        },
        [],
    );

    // ======================================================
    // PRESENCE
    // ======================================================

    const seedPresence = useCallback(
        (
            entries: Array<{ userId?: string; user?: any }>,
            fetchStartedAt = 0,
        ) => {
            setPresence((prev) => {
                let next = prev;
                for (const entry of entries) {
                    const userId = entry.userId ?? entry.user?._id;
                    const info = presenceFromUser(entry.user);
                    if (!userId || !info) continue;
                    // Live socket presence newer than this fetch wins.
                    if (
                        (presenceLiveAtRef.current.get(userId) ?? 0) >
                        fetchStartedAt
                    ) {
                        continue;
                    }
                    const existing = next[userId];
                    // Do not let a stale REST seed overwrite live socket
                    // presence with an older lastSeen.
                    if (
                        existing &&
                        existing.online === info.online &&
                        existing.lastSeen === info.lastSeen
                    ) {
                        continue;
                    }
                    if (next === prev) next = { ...prev };
                    next[userId] = info;
                }
                return next;
            });
        },
        [],
    );

    // ======================================================
    // ACTIVE CHAT (being read right now)
    // ======================================================

    const recomputeActiveChats = useCallback(() => {
        const visible =
            typeof document === 'undefined' ||
            document.visibilityState === 'visible';
        const next = visible ? [...mountedChatsRef.current] : [];
        const previous = activeChatsRef.current;
        const newlyActive = next.filter((id) => !previous.includes(id));
        activeChatsRef.current = next;
        setActiveChatIds((prev) =>
            prev.length === next.length &&
            prev.every((id, i) => id === next[i])
                ? prev
                : next,
        );
        // Reading a conversation clears its counter everywhere.
        newlyActive.forEach((userId) => markChatRead(userId));
        if (authIdRef.current) emitActiveChat(next);
    }, [markChatRead]);

    const registerActiveChat = useCallback(
        (userId: string) => {
            if (!userId) return;
            mountedChatsRef.current = [
                ...mountedChatsRef.current.filter((id) => id !== userId),
                userId,
            ];
            recomputeActiveChats();
        },
        [recomputeActiveChats],
    );

    const unregisterActiveChat = useCallback(
        (userId: string) => {
            mountedChatsRef.current = mountedChatsRef.current.filter(
                (id) => id !== userId,
            );
            recomputeActiveChats();
        },
        [recomputeActiveChats],
    );

    const isChatActive = useCallback(
        (userId?: string | null) =>
            Boolean(userId && activeChatsRef.current.includes(userId)),
        [],
    );

    const setCurrentChatId = useCallback(
        (id: string | null) => {
            if (id) registerActiveChat(id);
            else {
                mountedChatsRef.current = [];
                recomputeActiveChats();
            }
        },
        [registerActiveChat, recomputeActiveChats],
    );

    useEffect(() => {
        const onVisibility = () => recomputeActiveChats();
        document.addEventListener('visibilitychange', onVisibility);
        return () =>
            document.removeEventListener('visibilitychange', onVisibility);
    }, [recomputeActiveChats]);

    // ======================================================
    // REST RESYNC (unread + presence)
    // ======================================================

    const resyncFromServer = useCallback(() => {
        if (!authIdRef.current) return;
        const fetchStartedAt = Date.now();
        void api
            .get<{ conversations: ConversationItem[] }>(
                '/messages/conversations',
            )
            .then(({ data }) => {
                const conversations = data.conversations ?? [];
                const counts: Record<string, number> = {};
                for (const conversation of conversations) {
                    const userId = conversation.user?._id;
                    if (userId) counts[userId] = conversation.unreadCount;
                }
                replaceUnreadCounts(counts, fetchStartedAt);
                seedPresence(
                    conversations.map((c) => ({ user: c.user })),
                    fetchStartedAt,
                );
            })
            .catch((error: unknown) => {
                console.error('Failed to resync chat state:', error);
            });
    }, [replaceUnreadCounts, seedPresence]);

    useEffect(() => {
        if (authId) resyncFromServer();
    }, [authId, resyncFromServer]);

    // ======================================================
    // CROSS-TAB SYNC
    // ======================================================

    useEffect(() => {
        return subscribeChatSync((event) => {
            if (event.type === 'read') {
                applyUnread(event.userId, 0, false);
            } else if (event.type === 'unread') {
                if (!activeChatsRef.current.includes(event.userId)) {
                    applyUnread(event.userId, event.count, false);
                }
            }
        });
    }, [applyUnread]);

    // ======================================================
    // SOCKET: connection, presence, messages, unread
    // ======================================================

    useEffect(() => {
        if (!authId) return;

        const onConnect = () => {
            setSocketConnected(true);
            // Re-report the open conversation and resync everything that
            // may have changed while disconnected.
            emitActiveChat(activeChatsRef.current);
            resyncFromServer();
            window.dispatchEvent(new CustomEvent('safqa:chat-resync'));
        };
        const onDisconnect = () => setSocketConnected(false);

        const onPresence = (payload: any) => {
            const parsed = parsePresence(payload);
            if (!parsed) return;
            presenceLiveAtRef.current.set(parsed.userId, Date.now());
            setPresence((prev) => ({
                ...prev,
                [parsed.userId]: parsed.presence,
            }));
        };

        const onUnreadCount = (payload: any) => {
            const userId =
                payload?.userId ?? payload?.from ?? payload?.chatId;
            const count = payload?.count ?? payload?.unreadCount;
            if (!userId || typeof count !== 'number') return;
            lastServerUnreadAtRef.current.set(userId, Date.now());
            // If the server names the message it counted, never count it
            // again locally.
            const countedId =
                payload?.messageId ?? payload?.lastMessageId;
            if (countedId) countedMessageIdsRef.current.add(countedId);
            if (activeChatsRef.current.includes(userId)) {
                markChatRead(userId);
            } else {
                applyUnread(userId, count, true);
            }
        };

        const onIncomingMessage = (raw: LocalMessage) => {
            const msg = normalizeMessage(raw);
            const fromId = msg?.from?._id;
            const toId = msg?.to?._id;
            if (!fromId || !toId) return;
            const otherUserId = fromId === authId ? toId : fromId;
            if (!otherUserId || otherUserId === 'unknown') return;

            addMessageForUser(otherUserId, msg);

            // Own messages (echo from another device/tab) never count.
            if (fromId === authId) return;
            if (msg.status === 'seen') return;

            const dedupeKey = msg._id || msg.clientMessageId;
            if (dedupeKey && countedMessageIdsRef.current.has(dedupeKey)) {
                return;
            }
            if (dedupeKey) {
                countedMessageIdsRef.current.add(dedupeKey);
                if (countedMessageIdsRef.current.size > 1000) {
                    const first =
                        countedMessageIdsRef.current.values().next().value;
                    if (first) countedMessageIdsRef.current.delete(first);
                }
            }

            if (activeChatsRef.current.includes(otherUserId)) {
                markChatRead(otherUserId);
                return;
            }

            // A server unreadCount that just arrived already includes
            // this message; its absolute value wins, do not add again.
            const serverAt =
                lastServerUnreadAtRef.current.get(otherUserId) ?? 0;
            if (Date.now() - serverAt < 2000) return;

            applyUnread(otherUserId, (prev) => prev + 1, true);
        };

        const onMessageEdited = (payload: any) => {
            if (!payload?.messageId) return;
            const messageData = payload.message;
            if (messageData && typeof messageData === 'object') {
                const fromId = messageData.from?._id ?? payload.from;
                const toId = messageData.to?._id ?? payload.to;
                if (!fromId || !toId) return;
                const otherUserId = fromId === authId ? toId : fromId;
                updateMessage(otherUserId, payload.messageId, {
                    ...messageData,
                    message: messageData.message ?? messageData.text,
                    text: messageData.message ?? messageData.text,
                    edited: true,
                    editedAt:
                        messageData.editedAt ?? new Date().toISOString(),
                });
            } else if (
                typeof messageData === 'string' &&
                payload.from &&
                payload.to
            ) {
                const otherUserId =
                    payload.from === authId ? payload.to : payload.from;
                updateMessage(otherUserId, payload.messageId, {
                    message: messageData,
                    text: messageData,
                    edited: true,
                });
            }
        };

        const onMessageDeleted = (payload: any) => {
            const messageId = payload?.messageId ?? payload?._id;
            if (!messageId) return;
            const fromId = payload.from?._id ?? payload.from;
            const toId = payload.to?._id ?? payload.to;

            // Find the conversation + whether the deleted message was an
            // unread incoming one, before removing it.
            let otherUserId: string | undefined =
                fromId && toId
                    ? fromId === authId
                        ? toId
                        : fromId
                    : undefined;
            let wasUnreadIncoming = Boolean(
                payload.wasUnread ?? payload.unread,
            );
            for (const [userId, list] of Object.entries(
                messagesRef.current,
            )) {
                const found = list.find((m) => m._id === messageId);
                if (found) {
                    otherUserId = otherUserId ?? userId;
                    wasUnreadIncoming =
                        wasUnreadIncoming ||
                        (found.from?._id !== authId &&
                            found.status !== 'seen');
                    break;
                }
            }
            if (!otherUserId) return;

            removeMessage(otherUserId, messageId);

            if (typeof payload.unreadCount === 'number') {
                applyUnread(otherUserId, payload.unreadCount, true);
            } else if (wasUnreadIncoming) {
                applyUnread(otherUserId, (prev) => prev - 1, true);
            }
        };

        const onMessageSeen = (payload: any) => {
            const fromId = payload?.from?._id ?? payload?.from;
            const toId = payload?.to?._id ?? payload?.to;
            if (!fromId || !toId) return;
            if (fromId === authId) {
                // I read it (possibly in another tab/device).
                markChatRead(toId);
            } else if (toId === authId) {
                setMessages((prev) => ({
                    ...prev,
                    [fromId]: (prev[fromId] || []).map((m) =>
                        m.from?._id === authId && m.status !== 'seen'
                            ? { ...m, status: 'seen' as const }
                            : m,
                    ),
                }));
            }
        };

        const onConversationDeleted = (payload: any) => {
            const userId =
                payload?.userId ?? payload?.otherUserId ?? payload?.chatId;
            if (!userId) return;
            setMessagesForUser(userId, []);
            applyUnread(userId, 0, true);
        };

        socket.on('connect', onConnect);
        socket.on('disconnect', onDisconnect);
        socket.on('user:statusChanged', onPresence);
        socket.on('user:online', onPresence);
        socket.on('user:offline', onPresence);
        socket.on('message:unreadCount', onUnreadCount);
        socket.on('message:received', onIncomingMessage);
        socket.on('message:edited', onMessageEdited);
        socket.on('message:deleted', onMessageDeleted);
        socket.on('message:seen', onMessageSeen);
        socket.on('conversation:deleted', onConversationDeleted);
        socket.on('message:conversationDeleted', onConversationDeleted);

        queueMicrotask(() => setSocketConnected(socket.connected));
        if (socket.connected) emitActiveChat(activeChatsRef.current);

        return () => {
            socket.off('connect', onConnect);
            socket.off('disconnect', onDisconnect);
            socket.off('user:statusChanged', onPresence);
            socket.off('user:online', onPresence);
            socket.off('user:offline', onPresence);
            socket.off('message:unreadCount', onUnreadCount);
            socket.off('message:received', onIncomingMessage);
            socket.off('message:edited', onMessageEdited);
            socket.off('message:deleted', onMessageDeleted);
            socket.off('message:seen', onMessageSeen);
            socket.off('conversation:deleted', onConversationDeleted);
            socket.off('message:conversationDeleted', onConversationDeleted);
        };
    }, [
        authId,
        addMessageForUser,
        applyUnread,
        markChatRead,
        removeMessage,
        resyncFromServer,
        setMessagesForUser,
        updateMessage,
    ]);

    const currentChatId = activeChatIds.length
        ? activeChatIds[activeChatIds.length - 1]
        : null;
    const totalUnread = Object.values(unreadCounts).reduce(
        (sum, count) => sum + clampCount(count),
        0,
    );

    return (
        <ChatContext.Provider
            value={{
                authId,
                messages,
                setMessagesForUser,
                addMessageForUser,
                updateMessage,
                removeMessage,
                currentChatId,
                setCurrentChatId,
                activeChatIds,
                registerActiveChat,
                unregisterActiveChat,
                isChatActive,
                unreadCounts,
                totalUnread,
                setUnreadForUser,
                replaceUnreadCounts,
                markChatRead,
                presence,
                seedPresence,
                socketConnected,
                updateMessageStatus,
            }}
        >
            {children}
        </ChatContext.Provider>
    );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useChat = () => {
    const ctx = useContext(ChatContext);
    if (!ctx) {
        throw new Error('useChat must be used inside ChatProvider');
    }
    return ctx;
};
