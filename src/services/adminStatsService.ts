import api from './api';
import type { Statistics } from '../components/admin/statisticspanel/statisticsUtils';
import type { TimeFrame } from '../hooks/useAdminDashboard';

/**
 * عدّادات لوحة الإدارة الحقيقية من السيرفر
 * (GET /api/admin/stats — Admin/Moderator بس).
 * قبل هيك اللوحة كانت تحسب من أول 20 إعلان مقبول،
 * فـ«قيد المراجعة» كان دايماً صفر والمجاميع ناقصة.
 */
export const getAdminStatistics = async (
    timeFrame: TimeFrame = 'all',
): Promise<Statistics> => {
    const response = await api.get('/admin/stats', {
        params: { timeFrame },
    });
    return response.data.statistics as Statistics;
};
