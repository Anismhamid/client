// src/components/notifications/NotificationListener.tsx
import { useEffect } from 'react';
import { Capacitor } from '@capacitor/core';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';

const NotificationListener = () => {
    const navigate = useNavigate();

    const resolveScreen = (screen?: string, userId?: string) => {
        if (screen === 'guide') return '/guide';
        if (screen === 'chat' || screen === 'messages' || screen === '/chat') {
            return userId
                ? `/chat/${encodeURIComponent(userId)}`
                : '/messages/chat';
        }
        return screen;
    };

    const chatUserId = (data: Record<string, unknown> | undefined) =>
        (data?.userId ?? data?.senderId ?? data?.fromUserId ?? data?.from) as
            | string
            | undefined;

    useEffect(() => {
        if (!Capacitor.isNativePlatform()) return;

        // ✅ مستمع للإشعارات الواردة
        const handleNotification = (event: CustomEvent) => {
            const notification = event.detail;
            console.log('📨 In-app notification received:', notification);

            // عرض الإشعار داخل التطبيق باستخدام react-toastify
            toast.info(notification.title || '📬 إشعار جديد', {
                position: 'top-right',
                autoClose: 5000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: true,
                draggable: true,
                onClick: () => {
                    // التنقل عند الضغط على الإشعار
                    if (notification.data?.screen) {
                        navigate(
                            resolveScreen(
                                notification.data.screen,
                                chatUserId(notification.data),
                            ) as string,
                        );
                    } else if (
                        (notification.data?.type === 'chat' ||
                            notification.data?.type === 'message') &&
                        chatUserId(notification.data)
                    ) {
                        navigate(
                            `/chat/${encodeURIComponent(chatUserId(notification.data) as string)}`,
                        );
                    } else if (
                        notification.data?.type === 'order' &&
                        notification.data?.orderId
                    ) {
                        navigate('/my-ads-dashboard');
                    } else if (
                        notification.data?.type === 'product' &&
                        notification.data?.productId
                    ) {
                        navigate(`/posts/${notification.data.productId}`);
                    } else if (
                        notification.data?.type === 'profile' &&
                        notification.data?.userId
                    ) {
                        navigate(`/profile/${notification.data.userId}`);
                    }
                },
            });
        };

        // ✅ مستمع عند الضغط على الإشعار
        const handleNotificationClick = (event: CustomEvent) => {
            const data = event.detail;
            console.log('👆 Notification clicked:', data);

            // التنقل حسب نوع الإشعار
            if (data?.screen) {
                navigate(
                    resolveScreen(data.screen, chatUserId(data)) as string,
                );
            } else if (
                (data?.type === 'chat' || data?.type === 'message') &&
                chatUserId(data)
            ) {
                navigate(
                    `/chat/${encodeURIComponent(chatUserId(data) as string)}`,
                );
            } else if (data?.type === 'order' && data?.orderId) {
                navigate('/my-ads-dashboard');
            } else if (data?.type === 'product' && data?.productId) {
                navigate(`/posts/${data.productId}`);
            } else if (data?.type === 'profile' && data?.userId) {
                navigate(`/profile/${data.userId}`);
            }
        };

        // إضافة المستمعين
        window.addEventListener(
            'push-notification-received',
            handleNotification as EventListener,
        );
        window.addEventListener(
            'push-notification-clicked',
            handleNotificationClick as EventListener,
        );

        // تنظيف
        return () => {
            window.removeEventListener(
                'push-notification-received',
                handleNotification as EventListener,
            );
            window.removeEventListener(
                'push-notification-clicked',
                handleNotificationClick as EventListener,
            );
        };
    }, [navigate]);

    return null;
};

export default NotificationListener;
