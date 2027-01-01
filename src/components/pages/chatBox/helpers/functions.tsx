import CheckIcon from '@mui/icons-material/Check';
import DoneAllIcon from '@mui/icons-material/DoneAll';
import { Dispatch, RefObject, SetStateAction } from 'react';
import { LocalMessage } from '../../../../interfaces/chat/localMessage';
import { BaseUser } from '../../../../interfaces/chat/chatUser';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import socket from '../../../../socket/globalSocket';
import { UserMessage } from '../../../../interfaces/chat/usersMessages';
import api from '../../../../services/api';
import { ErrorOutline } from '@mui/icons-material';
import { newClientMessageId } from '../../../../socket/chatSync';

// تعريف نوع الحالة
type MessageStatus = 'seen' | 'delivered' | 'sent' | 'pending' | 'error';

export const getStatusIcon = (status: MessageStatus) => {
    switch (status) {
        case 'seen':
            return <DoneAllIcon color='info' fontSize='small' />;

        case 'delivered':
            return <DoneAllIcon fontSize='small' />;

        case 'sent':
            return <CheckIcon fontSize='small' />;

        case 'pending':
            return <AccessTimeIcon fontSize='small' />;

        case 'error':
            return <ErrorOutline color='error' fontSize='small' />;

        default:
            return null;
    }
};

export const scrollToBottom = (
    behavior: ScrollBehavior = 'smooth',
    chatContainerRef: RefObject<HTMLDivElement | null>,
    delay: number = 0,
) => {
    if (!chatContainerRef.current) return;

    const scroll = () => {
        if (!chatContainerRef.current) return;
        chatContainerRef.current.scrollTo({
            top: chatContainerRef.current.scrollHeight,
            behavior,
        });
    };

    if (delay > 0) {
        setTimeout(scroll, delay);
    } else {
        requestAnimationFrame(scroll);
    }
};

/**
 * يوحّد منطق تحديث الرسالة عند وصول أحداث
 * message:sent / message:delivered / message:seen
 * بدلاً من تكرار نفس الـ .map() ثلاث مرات في ChatBox.
 */
export const reconcileMessage = (
    prev: LocalMessage[],
    incoming: LocalMessage,
): LocalMessage[] => {
    // 1) نفس الـ clientMessageId/tempId أو نفس الـ _id الحقيقي
    const incomingClientId = incoming.clientMessageId ?? incoming.tempId;
    let index = prev.findIndex(
        (m) =>
            (incomingClientId &&
                (m.clientMessageId === incomingClientId ||
                    m.tempId === incomingClientId)) ||
            (incoming._id && m._id === incoming._id),
    );

    // 2) حدث socket بدون clientMessageId: طابقه مع رسالتي المؤقتة (pending) بنفس النص
    if (index === -1 && !incomingClientId) {
        const incomingText = incoming.message ?? incoming.text;

        index = prev.findIndex(
            (m) =>
                m.status === 'pending' &&
                Boolean(m.tempId) &&
                m._id === m.tempId &&
                m.from?._id === incoming.from?._id &&
                (m.message ?? m.text) === incomingText,
        );
    }

    if (index === -1) {
        return [...prev, incoming];
    }

    const rank: Record<string, number> = {
        error: 0,
        pending: 1,
        sent: 2,
        delivered: 3,
        seen: 4,
    };
    return prev.map((m, i) =>
        i === index
            ? {
                  ...m,
                  ...incoming,
                  // never downgrade seen -> sent when events arrive late
                  status:
                      (rank[incoming.status] ?? 0) >= (rank[m.status] ?? 0)
                          ? (incoming.status ?? m.status)
                          : m.status,
                  tempId: incoming.tempId ?? m.tempId,
                  clientMessageId:
                      incoming.clientMessageId ?? m.clientMessageId,
              }
            : m,
    );
};

export const sendMessage = async (
    text: string,
    currentUser: BaseUser,
    otherUser: BaseUser,
    setInput: Dispatch<SetStateAction<string>>,
    chatContainerRef: RefObject<HTMLDivElement | null>,
    addMessageForUser: (userId: string, msg: LocalMessage) => void,
    setMessagesForUser?: (
        userId: string,
        updater: (prev: LocalMessage[]) => LocalMessage[],
    ) => void,
) => {
    if (!text.trim()) return;
    const messageText = text.trim();
    // Idempotency key: the server can de-duplicate retries/echoes by it.
    const clientMessageId = newClientMessageId();
    const tempId = clientMessageId;

    const tempMessage: LocalMessage = {
        _id: tempId,
        from: currentUser,
        to: otherUser,
        message: messageText,
        status: 'pending',
        createdAt: new Date(),
        fileType: undefined,
        fileUrl: undefined,
        warning: false,
        tempId,
        clientMessageId,
        isImportant: false,
        text: messageText,
    };

    // إضافة الرسالة محلياً
    addMessageForUser(otherUser?._id ?? '', tempMessage);
    setInput('');

    // إيقاف حالة الكتابة
    if (socket) {
        socket.emit('user:stopTyping', {
            to: otherUser._id,
            from: currentUser._id,
        });
    }

    // التمرير للأسفل
    setTimeout(() => scrollToBottom('smooth', chatContainerRef), 0);

    try {
        const response = await api.post('/messages', {
            toUserId: otherUser._id,
            message: messageText,
            tempId,
            clientMessageId,
        });

        // الباك اند مرة عم يرجع الرسالة مباشرة، ومرة ملفوفة جوا { message }
        const savedMessage = response.data?._id
            ? response.data
            : response.data?.message;

        if (setMessagesForUser) {
            if (savedMessage?._id) {
                setMessagesForUser(
                    otherUser?._id ?? '',
                    (prev: LocalMessage[]): LocalMessage[] => {
                        return prev.map((m): LocalMessage => {
                            if (
                                m.tempId === tempId ||
                                m.clientMessageId === clientMessageId
                            ) {
                                return {
                                    ...m,
                                    ...savedMessage,
                                    status:
                                        m.status === 'seen' ||
                                        m.status === 'delivered'
                                            ? m.status
                                            : ('sent' as const),
                                    tempId,
                                    clientMessageId,
                                };
                            }
                            return m;
                        });
                    },
                );
            } else {
                // الطلب نجح بس بلا _id بالرد - منعلّم كـ sent بدل ما تضل عالقة pending للأبد
                console.warn(
                    'sendMessage: response has no _id, keeping tempId',
                    response.data,
                );
                setMessagesForUser(
                    otherUser?._id ?? '',
                    (prev: LocalMessage[]): LocalMessage[] => {
                        return prev.map((m): LocalMessage => {
                            if (m.tempId === tempId || m.clientMessageId === clientMessageId) {
                                return { ...m, status: 'sent' as const };
                            }
                            return m;
                        });
                    },
                );
            }
        }
    } catch (err) {
        console.error('Failed to send message:', err);
        // نعلّم الرسالة كخطأ بدل ما تضل عالقة على "pending" للأبد
        setMessagesForUser?.(
            otherUser?._id ?? '',
            (prev: LocalMessage[]): LocalMessage[] => {
                return prev.map((m): LocalMessage => {
                    if (m.tempId === tempId || m.clientMessageId === clientMessageId) {
                        return { ...m, status: 'error' as const };
                    }
                    return m;
                });
            },
        );
    }
};

export const formatMessageTime = (dateString: Date) => {
    try {
        return new Date(dateString).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
        });
    } catch (error) {
        return error;
    }
};

export const getUserName = (user: UserMessage) => {
    if (typeof user.name === 'string') return user.name;
    const first = user.name?.first || '';
    const last = user.name?.last || '';
    return `${first} ${last}`.trim() || 'User';
};

export const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    if (date.toDateString() === now.toDateString()) {
        return date.toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
        });
    }
    return date.toLocaleDateString([], {
        day: '2-digit',
        month: '2-digit',
    });
};
