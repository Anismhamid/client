import type { TFunction } from 'i18next';
import type { PresenceInfo } from '../../../socket/chatSync';
import { presenceFromUser } from '../../../socket/chatSync';
import type { BaseUser } from '../../../interfaces/chat/chatUser';

/**
 * Resolve the live presence for a user: the socket-driven presence map wins,
 * the (possibly stale) fields on the user object are the fallback.
 */
export const resolvePresence = (
    presence: Record<string, PresenceInfo>,
    user?: BaseUser | null,
): PresenceInfo | null => {
    if (user?._id && presence[user._id]) return presence[user._id];
    return presenceFromUser(user);
};

const relativeTime = (iso: string, language: string): string | null => {
    const then = new Date(iso).getTime();
    if (!Number.isFinite(then)) return null;
    const diffSec = Math.round((then - Date.now()) / 1000);
    const abs = Math.abs(diffSec);
    try {
        const rtf = new Intl.RelativeTimeFormat(language, {
            numeric: 'auto',
        });
        if (abs < 60) return rtf.format(diffSec, 'second');
        if (abs < 3600) return rtf.format(Math.round(diffSec / 60), 'minute');
        if (abs < 86400) return rtf.format(Math.round(diffSec / 3600), 'hour');
        if (abs < 86400 * 7)
            return rtf.format(Math.round(diffSec / 86400), 'day');
    } catch {
        /* fall through to absolute date */
    }
    return new Date(then).toLocaleDateString(language, {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
    });
};

/** «متصل» / «آخر ظهور قبل ساعة» / «غير متصل» */
export const presenceLabel = (
    t: TFunction,
    language: string,
    info: PresenceInfo | null,
): string => {
    if (!info) return t('offline');
    if (info.online) return t('online');
    if (info.lastSeen) {
        const when = relativeTime(info.lastSeen, language);
        if (when) return t('messages.lastSeen', { time: when });
    }
    return t('offline');
};
