import { useState, useCallback, useEffect, useRef } from 'react';
import { getAdminStatistics } from '../services/adminStatsService';
import type { Statistics } from '../components/admin/statisticspanel/statisticsUtils';

export type TimeFrame =
    | 'today'
    | '7days'
    | 'month'
    | '30days'
    | '90days'
    | 'year'
    | 'all';

const INITIAL_STATISTICS: Statistics = {
    totalProducts: 0,
    acceptedProducts: 0,
    activeProducts: 0,
    soldPosts: 0,
    totalPendingPosts: 0,
    rejectedPosts: 0,
    openReports: 0,
    totalReports: 0,
    newProductsToday: 0,
    newProductsMonth: 0,
    onlineUsers: 0,
    totalUsers: 0,
    newUsersToday: 0,
    newUsersMonth: 0,
    activeSellers: 0,
    totalAdmins: 0,
    totalModerators: 0,
    totalClients: 0,
    totalLikes: 0,
    totalViews: 0,
    averageLikesPerProduct: 0,
    averageViewsPerProduct: 0,
    totalProductValue: 0,
    averageProductPrice: 0,
    highestPricedProduct: 0,
    lowestPricedProduct: 0,
    totalDiscountValue: 0,
    productsByCategory: [],
    topCategories: [],
    mostPopularProducts: [],
    topSellers: [],
    productsByDate: [],
};

// Auto-refresh every 5 minutes
const AUTO_REFRESH_MS = 5 * 60 * 1000;

export const useAdminDashboard = (role: string) => {
    const [timeFrame, setTimeFrame] = useState<TimeFrame>('all');
    const [statistics, setStatistics] =
        useState<Statistics>(INITIAL_STATISTICS);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

    const isStaff = role === 'Admin' || role === 'Moderator';

    // آخر طلب — عشان رد قديم ما يدعس رد أحدث
    const requestRef = useRef(0);

    const fetchData = useCallback(
        async (frame: TimeFrame, isRefresh = false): Promise<void> => {
            const requestId = ++requestRef.current;
            if (isRefresh) setRefreshing(true);
            else setLoading(true);
            setError(null);

            try {
                // عدّادات حقيقية من السيرفر (كل الإعلانات بكل حالاتها،
                // المستخدمين، والبلاغات المفتوحة) — مش أول 20 مقبول.
                const data = await getAdminStatistics(frame);
                if (requestRef.current !== requestId) return;
                setStatistics({ ...INITIAL_STATISTICS, ...data });
                setLastUpdated(new Date());
            } catch (err) {
                if (requestRef.current !== requestId) return;
                console.error('Error fetching dashboard data:', err);
                setError('فشل تحميل البيانات. يرجى المحاولة مرة أخرى');
            } finally {
                if (requestRef.current === requestId) {
                    setLoading(false);
                    setRefreshing(false);
                }
            }
        },
        [],
    );

    // Initial load + reload when the time frame changes
    useEffect(() => {
        if (!isStaff) return;
        void Promise.resolve().then(() => fetchData(timeFrame));
    }, [isStaff, timeFrame, fetchData]);

    // Auto-refresh
    useEffect(() => {
        if (!isStaff) return;
        const interval = setInterval(
            () => fetchData(timeFrame, true),
            AUTO_REFRESH_MS,
        );
        return () => clearInterval(interval);
    }, [isStaff, timeFrame, fetchData]);

    const handleRefresh = () => fetchData(timeFrame, true);
    const handleTimeFrameChange = (frame: TimeFrame) => setTimeFrame(frame);

    return {
        timeFrame,
        statistics,
        loading,
        refreshing,
        error,
        lastUpdated,
        handleRefresh,
        handleTimeFrameChange,
    };
};
