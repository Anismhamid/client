/* eslint-disable @typescript-eslint/no-explicit-any */

import { useEffect } from 'react';

import { useNavigate } from 'react-router-dom';

import { showNewPostToast } from '../../atoms/bootStrapToast/SocketToast';

import {
    showError,
    showInfo,
    showSuccess,
} from '../../atoms/toasts/ReactToast';

import { useUser } from '../useUSer';

import RoleType from '../../interfaces/UserType';

import socket from '../../socket/globalSocket';
import { claimAlert } from '../../socket/chatSync';
import { useRef } from 'react';

import useNotificationSound from './useNotificationSound';

import { Posts } from '../../interfaces/Posts';

import { path, productsPathes } from '../../routes/routes';

import { useChat } from '../useChat';

import { LocalMessage } from '../../interfaces/chat/localMessage';

import { User } from '../../interfaces/User';

// ============================================================================
// SERVER NOTIFICATION
// ============================================================================

export interface ServerNotification {
    _id: string;

    user?: string;

    type: string;

    title: string;

    body?: string;

    data?: {
        postId?: string;
        screen?: string;
        url?: string;
    };

    readAt: string | null;

    createdAt: string;

    updatedAt: string;
}

// ============================================================================
// PREVENT DUPLICATE SOCKET NOTIFICATIONS
// ============================================================================
//
// هذا فقط لمنع نفس Socket event من الظهور مرتين.
// لا تعتمد عليه لمعرفة unread notifications.
//
// ============================================================================

const seenNotificationIds = new Set<string>();

// ============================================================================
// HOOK
// ============================================================================

const useSocketEvents = () => {
    const { auth, isLoggedIn, isAuthLoading } = useUser();

    const userId = auth?._id;

    const userRole = auth?.role;

    const navigate = useNavigate();

    const { playNotificationSound, showNotification } = useNotificationSound();

    const { currentChatId, isChatActive, updateMessageStatus, messages } =
        useChat();

    const seenEmittedRef = useRef<Set<string>>(new Set());

    // =========================================================================
    // MARK MESSAGES AS SEEN
    // =========================================================================

    useEffect(() => {
        if (
            !isLoggedIn ||
            isAuthLoading ||
            !currentChatId ||
            !userId ||
            !messages
        ) {
            return;
        }

        const userMessages = messages[currentChatId] || [];

        userMessages.forEach((msg) => {
            if (
                msg.from?._id !== userId &&
                msg.status === 'sent' &&
                !seenEmittedRef.current.has(msg._id)
            ) {
                seenEmittedRef.current.add(msg._id);
                updateMessageStatus(currentChatId, msg._id, 'seen');

                socket.emit('message:seen', {
                    messageId: msg._id,
                    from: userId,
                    to: msg.from?._id,
                });
            }
        });
    }, [
        currentChatId,
        messages,
        userId,
        updateMessageStatus,
        isLoggedIn,
        isAuthLoading,
    ]);

    // =========================================================================
    // SOCKET CONNECTION / EVENTS
    // =========================================================================

    useEffect(() => {
        if (!isLoggedIn || isAuthLoading || !userId) {
            return;
        }

        // =====================================================================
        // NEW USER REGISTERED
        // =====================================================================

        const handleUserRegistered = (user: User) => {
            if (userRole !== RoleType.Admin) {
                return;
            }

            playNotificationSound();

            const message = `${user.slug ?? ''} ${user.role} مستخدم جديد تم تسجيله`;

            showInfo(message);

            showNotification(message);
        };

        // =====================================================================
        // USER LOGGED IN
        // =====================================================================

        const handleUserLoggedIn = (user: User) => {
            if (userRole !== RoleType.Admin) {
                return;
            }

            playNotificationSound();

            const message =
                user.role === RoleType.Admin
                    ? `${user.slug ?? ''} مستخدم أدمن سجل الدخول`
                    : user.role === RoleType.Moderator
                      ? `${user.slug ?? ''} مستخدم مشرف سجل الدخول`
                      : `${user.slug ?? ''} مستخدم سجل الدخول`;

            showInfo(message);

            showNotification(message);
        };

        // =====================================================================
        // NEW PRODUCT
        // =====================================================================
        //
        // هذا event عام.
        //
        // Backend:
        //
        // io.emit('product:new', post)
        //
        // يجب أن يحدث فقط بعد قبول الإعلان.
        //
        // =====================================================================

        const handleNewProduct = (newPost: Posts) => {
            playNotificationSound();

            showNewPostToast({
                navigate,

                navigateTo:
                    `${productsPathes.postsDetails}/` +
                    `${newPost.category}/` +
                    `${newPost.brand}/` +
                    `${newPost._id}`,

                post: newPost,
            });

            showNotification(`تم إضافة منشور جديد: ${newPost.product_name}`);
        };

        // =====================================================================
        // USER NOTIFICATION
        // =====================================================================

        const handleNotification = (notification: ServerNotification) => {
            // -----------------------------------------------------------------
            // Prevent duplicate event
            // -----------------------------------------------------------------

            if (seenNotificationIds.has(notification._id)) {
                return;
            }

            seenNotificationIds.add(notification._id);

            // Message notification for the conversation being read right
            // now: no toast, no sound.
            const chatSenderId = ((notification.data as any)?.userId ??
                (notification.data as any)?.senderId ??
                (notification.data as any)?.fromUserId ??
                (notification.data as any)?.from) as string | undefined;
            const isChatNotification =
                notification.type === 'message' ||
                notification.type === 'chat' ||
                notification.type === 'new_message' ||
                notification.data?.screen === 'chat' ||
                notification.data?.screen === '/chat';

            if (isChatNotification && isChatActive(chatSenderId)) {
                window.dispatchEvent(
                    new CustomEvent('app:notification', {
                        detail: notification,
                    }),
                );
                return;
            }

            // Exactly one tab toasts/beeps for this notification.
            if (!claimAlert(`notification:${notification._id}`)) {
                window.dispatchEvent(
                    new CustomEvent('app:notification', {
                        detail: notification,
                    }),
                );
                return;
            }

            // -----------------------------------------------------------------
            // Notification text
            // -----------------------------------------------------------------

            const text = notification.body
                ? `${notification.title} — ${notification.body}`
                : notification.title;

            // -----------------------------------------------------------------
            // Toast by notification type
            // -----------------------------------------------------------------

            switch (notification.type) {
                case 'post_approved':
                    showSuccess(text);
                    break;

                case 'post_rejected':
                    showError(text);
                    break;

                case 'post_pending_review':
                    showInfo(text);
                    break;

                case 'post_liked':
                    showInfo(text);
                    break;

                case 'welcome':
                    showInfo(text, () => navigate(path.Guide));
                    break;

                case 'message':
                case 'chat':
                case 'new_message':
                    showInfo(text, () =>
                        navigate(
                            chatSenderId
                                ? `/chat/${encodeURIComponent(chatSenderId)}`
                                : path.MessagesPage,
                        ),
                    );
                    break;

                default:
                    if (
                        notification.data?.screen === 'guide' ||
                        notification.data?.screen === path.Guide ||
                        notification.data?.url === path.Guide
                    ) {
                        showInfo(text, () => navigate(path.Guide));
                    } else {
                        showInfo(text);
                    }
            }

            // -----------------------------------------------------------------
            // Sound
            // -----------------------------------------------------------------

            playNotificationSound();

            // -----------------------------------------------------------------
            // Native / browser notification
            // -----------------------------------------------------------------

            showNotification(notification.title);

            // -----------------------------------------------------------------
            // Dispatch global application event
            //
            // Pages like My Ads can listen to this and refetch.
            // -----------------------------------------------------------------

            window.dispatchEvent(
                new CustomEvent('app:notification', {
                    detail: notification,
                }),
            );
        };

        // =====================================================================
        // MESSAGE RECEIVED
        // =====================================================================

        const messageReceived = (msg: LocalMessage) => {
            // Ignore own messages
            if (msg.from?._id === userId) {
                return;
            }

            const otherUserId = msg.from?._id;

            if (!otherUserId) {
                return;
            }

            const isCurrentChat = isChatActive(otherUserId);

            if (!isCurrentChat) {
                // One tab only: no chorus of beeps/toasts across tabs.
                if (claimAlert(`message:${msg._id}`)) {
                    playNotificationSound('messageReceived');

                    showNotification(
                        `رسالة من ${msg.from?.name?.first ?? 'مستخدم'}`,
                    );
                }
            } else {
                socket.emit('message:seen', {
                    messageId: msg._id,
                    from: userId,
                    to: otherUserId,
                });
            }
        };

        // =====================================================================
        // MESSAGE SENT
        // =====================================================================

        const messageSent = (msg: any) => {
            if (msg.from?._id === userId) {
                playNotificationSound('messageSent');
            }
        };

        // =====================================================================
        // REGISTER EVENTS
        // =====================================================================

        socket.on('message:sent', messageSent);

        socket.on('message:received', messageReceived);

        socket.on('user:registered', handleUserRegistered);

        socket.on('user:newUserLoggedIn', handleUserLoggedIn);

        socket.on('product:new', handleNewProduct);

        socket.on('notification:new', handleNotification);

        // =====================================================================
        // CONNECT
        // =====================================================================

        if (!socket.connected) {
            socket.connect();
        }

        // =====================================================================
        // CLEANUP
        // =====================================================================

        return () => {
            socket.off('message:sent', messageSent);

            socket.off('message:received', messageReceived);

            socket.off('user:registered', handleUserRegistered);

            socket.off('user:newUserLoggedIn', handleUserLoggedIn);

            socket.off('product:new', handleNewProduct);

            socket.off('notification:new', handleNotification);
        };
    }, [
        userId,
        userRole,
        navigate,
        playNotificationSound,
        showNotification,
        isLoggedIn,
        isAuthLoading,
        isChatActive,
    ]);
};

export default useSocketEvents;
