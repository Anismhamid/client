/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Cross-tab chat synchronisation + shared presence helpers.
 *
 * - BroadcastChannel when available, `storage` event as fallback, so read
 *   state / unread counters stay in sync between tabs of the same browser.
 * - claimAlert(): exactly one tab plays the sound / shows the toast for a
 *   given message or notification id.
 * - parsePresence(): accepts the flexible server payload
 *   { userId, online | status, lastSeen } where status may be a boolean or
 *   the strings 'online' / 'offline'.
 * - emitActiveChat(): tells the server which conversation is open
 *   (activeChat) so it can suppress push/unread for it. Several event
 *   aliases are emitted with the same rich payload; unknown events are
 *   ignored by socket.io servers.
 */
import socket from './globalSocket';

export const tabId =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : `tab-${Date.now()}-${Math.random().toString(36).slice(2)}`;

export const newClientMessageId = (): string =>
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : `cm-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;

export interface PresenceInfo {
    online: boolean;
    lastSeen?: string | null;
}

const toOnline = (value: unknown): boolean | undefined => {
    if (typeof value === 'boolean') return value;
    if (typeof value === 'string') {
        const v = value.toLowerCase();
        if (v === 'online' || v === 'true' || v === 'active') return true;
        if (v === 'offline' || v === 'false' || v === 'inactive')
            return false;
    }
    if (typeof value === 'number') return value !== 0;
    return undefined;
};

export const parsePresence = (
    payload: any,
): { userId: string; presence: PresenceInfo } | null => {
    if (!payload || typeof payload !== 'object') return null;

    const userId =
        payload.userId ?? payload._id ?? payload.id ?? payload.user?._id;
    if (!userId) return null;

    const online =
        toOnline(payload.online) ??
        toOnline(payload.isOnline) ??
        toOnline(payload.status) ??
        toOnline(payload.user?.online) ??
        toOnline(payload.user?.status);
    if (online === undefined) return null;

    const lastSeen =
        payload.lastSeen ??
        payload.lastSeenAt ??
        payload.user?.lastSeen ??
        payload.user?.lastSeenAt ??
        null;

    return {
        userId: String(userId),
        presence: {
            online,
            lastSeen: online ? null : lastSeen ? String(lastSeen) : null,
        },
    };
};

/** Presence seed from a user object coming from REST (conversations list). */
export const presenceFromUser = (user: any): PresenceInfo | null => {
    if (!user) return null;
    const online =
        toOnline(user.online) ?? toOnline(user.isOnline) ?? toOnline(user.status);
    if (online === undefined) return null;
    const lastSeen = user.lastSeen ?? user.lastSeenAt ?? null;
    return {
        online,
        lastSeen: online ? null : lastSeen ? String(lastSeen) : null,
    };
};

/**
 * Report the open conversation(s) to the server. `activeChat` is the most
 * recently opened visible conversation, or null when none is being read
 * (closed, minimized, or tab hidden).
 */
export const emitActiveChat = (activeChatIds: string[]) => {
    const activeChat = activeChatIds.length
        ? activeChatIds[activeChatIds.length - 1]
        : null;
    const payload = {
        activeChat,
        activeChats: activeChatIds,
        chatId: activeChat,
        userId: activeChat,
        otherUserId: activeChat,
    };
    socket.emit('chat:activeChat', payload);
    socket.emit('user:activeChat', payload);
    socket.emit('activeChat', payload);
};

// ======================================================
// CROSS-TAB SYNC
// ======================================================

export type ChatSyncEvent =
    | { type: 'read'; userId: string }
    | { type: 'unread'; userId: string; count: number }
    | { type: 'notification-read'; notificationId: string }
    | { type: 'notification-read-all' };

type Envelope = ChatSyncEvent & { tabId: string; ts: number; nonce: string };

const CHANNEL_NAME = 'safqa-chat-sync';
const STORAGE_KEY = 'safqa:chat-sync';

let channel: BroadcastChannel | null = null;
try {
    if (typeof BroadcastChannel !== 'undefined') {
        channel = new BroadcastChannel(CHANNEL_NAME);
    }
} catch {
    channel = null;
}

export const publishChatSync = (event: ChatSyncEvent) => {
    const envelope: Envelope = {
        ...event,
        tabId,
        ts: Date.now(),
        nonce: Math.random().toString(36).slice(2),
    };
    try {
        channel?.postMessage(envelope);
    } catch {
        /* ignore */
    }
    // Storage fallback (also reaches tabs where BroadcastChannel is absent).
    // Tabs with BroadcastChannel may receive both; handlers are idempotent
    // (they set absolute values), so a duplicate delivery is harmless.
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(envelope));
    } catch {
        /* storage unavailable */
    }
};

export const subscribeChatSync = (
    handler: (event: ChatSyncEvent) => void,
): (() => void) => {
    const deliver = (raw: unknown) => {
        if (!raw || typeof raw !== 'object') return;
        const envelope = raw as Envelope;
        if (envelope.tabId === tabId || !envelope.type) return;
        handler(envelope);
    };

    const onMessage = (e: MessageEvent) => deliver(e.data);
    const onStorage = (e: StorageEvent) => {
        if (e.key !== STORAGE_KEY || !e.newValue) return;
        try {
            deliver(JSON.parse(e.newValue));
        } catch {
            /* ignore */
        }
    };

    channel?.addEventListener('message', onMessage);
    window.addEventListener('storage', onStorage);
    return () => {
        channel?.removeEventListener('message', onMessage);
        window.removeEventListener('storage', onStorage);
    };
};

// ======================================================
// ONE-TAB ALERT CLAIM (sound / toast de-duplication)
// ======================================================

const claimedAlerts = new Set<string>();

/**
 * Returns true for exactly one tab per key (within the TTL), so the same
 * incoming message does not beep/toast in every open tab.
 */
export const claimAlert = (key: string, ttlMs = 60_000): boolean => {
    if (!key) return true;
    if (claimedAlerts.has(key)) return false;
    claimedAlerts.add(key);
    if (claimedAlerts.size > 500) {
        // keep the set bounded; oldest entries are dropped first
        const first = claimedAlerts.values().next().value;
        if (first) claimedAlerts.delete(first);
    }

    try {
        const storageKey = `safqa:alert:${key}`;
        const existing = localStorage.getItem(storageKey);
        const now = Date.now();
        if (existing) {
            const claimedAt = Number(existing.split(':')[0]);
            if (Number.isFinite(claimedAt) && now - claimedAt < ttlMs) {
                return false; // another tab already alerted
            }
        }
        localStorage.setItem(storageKey, `${now}:${tabId}`);
        // best-effort cleanup so keys do not accumulate forever
        setTimeout(() => {
            try {
                if (localStorage.getItem(storageKey) === `${now}:${tabId}`) {
                    localStorage.removeItem(storageKey);
                }
            } catch {
                /* ignore */
            }
        }, ttlMs);
    } catch {
        /* storage unavailable: in-memory claim above still applies */
    }
    return true;
};
