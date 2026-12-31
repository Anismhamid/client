import { Posts } from '../../../interfaces/Posts';
import { User } from '../../../interfaces/chat/usersMessages';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface PostWithUser extends Posts {
    userData?: User;
}

export interface CategoryStats {
    category: string;
    count: number;
    percentage: number;
    totalValue: number;
}

export interface TopCategory {
    category: string;
    count: number;
    likes: number;
}

export interface MostPopularProduct {
    id: string;
    name: string;
    image?: string;
    likes: number;
    views: number;
    price: number;
    status: string;
    seller: { name: string; slug: string; user: string; link: string };
    category: string;
    createdAt: string;
}

export interface TopSeller {
    _id: string;
    name: string;
    avatar?: string;
    productsCount: number;
    totalLikes: number;
    totalViews: number;
    totalValue: number;
    role: string;
}

export interface ProductByDate {
    date: string;
    count: number;
}

export interface Statistics {
    totalProducts: number;
    acceptedProducts: number;
    activeProducts: number;
    soldPosts: number;
    totalPendingPosts: number;
    rejectedPosts: number;
    openReports: number;
    totalReports: number;
    newProductsToday: number;
    newProductsMonth: number;
    onlineUsers: number;
    totalUsers: number;
    newUsersToday: number;
    newUsersMonth: number;
    activeSellers: number;
    totalAdmins: number;
    totalModerators: number;
    totalClients: number;
    totalLikes: number;
    totalViews: number;
    averageLikesPerProduct: number;
    averageViewsPerProduct: number;
    totalProductValue: number;
    averageProductPrice: number;
    highestPricedProduct: number;
    lowestPricedProduct: number;
    totalDiscountValue: number;
    productsByCategory: CategoryStats[];
    topCategories: TopCategory[];
    mostPopularProducts: MostPopularProduct[];
    topSellers: TopSeller[];
    productsByDate: ProductByDate[];
}

export interface AuthValues {
    role: string;
    name?: { first: string; last: string };
    status?: boolean;
    createdAt?: string;
    _id?: string;
    image?: { url?: string };
}

interface SellerData {
    productsCount: number;
    totalLikes: number;
    totalViews: number;
    totalValue: number;
    user: User;
}

interface CategoryData {
    count: number;
    likes: number;
    totalValue: number;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

export const getViewsAsNumber = (views: unknown): number => {
    if (typeof views === 'number') return views;
    if (typeof views === 'string') return parseInt(views, 10) || 0;
    if (Array.isArray(views)) return views.length;
    return 0;
};

export const getCreatedAtAsString = (createdAt: unknown): string => {
    if (typeof createdAt === 'string') return createdAt;
    if (createdAt instanceof Date) return createdAt.toISOString();
    return new Date().toISOString();
};

export const CATEGORY_NAMES: Record<string, string> = {
    House: 'بيت',
    Garden: 'حديقة',
    Cars: 'سيارات',
    Bikes: 'دراجات',
    Trucks: 'شاحنات',
    ElectricVehicles: 'مركبات كهربائية',
    MenClothes: 'ملابس رجالية',
    WomenClothes: 'ملابس نسائية',
    Baby: 'أطفال',
    Kids: 'ألعاب أطفال',
    Health: 'صحة',
    Beauty: 'جمال',
    Watches: 'ساعات',
    Cleaning: 'تنظيف',
    Art: 'فن',
    Gaming: 'ألعاب فيديو',
    RealEstate: 'عقارات',
    Pets: 'حيوانات أليفة',
    Furniture: 'أثاث',
    Motorcycles: 'دراجات نارية',
};

export const getCategoryName = (category: string): string =>
    CATEGORY_NAMES[category] ?? category;

// بعض البيانات القادمة من السيرفر بترجع الاسم كـ string وبعضها كـ {first, last}
// (متل AuthValues.name) — هالدالة بتطبّعهم لسترينغ واحد آمن للعرض
export const toDisplayName = (
    value: string | { first?: string; last?: string } | null | undefined,
): string => {
    if (!value) return '';
    if (typeof value === 'string') return value;
    return `${value.first ?? ''} ${value.last ?? ''}`.trim();
};

export const CHART_COLORS = [
    '#6366F1',
    '#10B981',
    '#F59E0B',
    '#EF4444',
    '#8B5CF6',
    '#EC4899',
    '#06B6D4',
    '#84CC16',
];

// ─── Filter posts by timeframe ────────────────────────────────────────────────

export const filterPostsByTimeFrame = (
    posts: PostWithUser[],
    timeFrame:
        | 'today'
        | '7days'
        | 'month'
        | '30days'
        | '90days'
        | 'year'
        | 'all',
): PostWithUser[] => {
    if (timeFrame === 'all') {
        return posts;
    }

    const now = new Date();

    const start = new Date(now);

    switch (timeFrame) {
        case 'today':
            start.setHours(0, 0, 0, 0);
            break;

        case '7days':
            start.setDate(start.getDate() - 6);
            start.setHours(0, 0, 0, 0);
            break;

        case 'month':
            start.setDate(1);
            start.setHours(0, 0, 0, 0);
            break;

        case '30days':
            start.setDate(start.getDate() - 29);
            start.setHours(0, 0, 0, 0);
            break;

        case '90days':
            start.setDate(start.getDate() - 89);
            start.setHours(0, 0, 0, 0);
            break;

        case 'year':
            start.setMonth(0, 1);
            start.setHours(0, 0, 0, 0);
            break;
    }

    return posts.filter((post) => {
        if (!post.createdAt) {
            return false;
        }

        const createdAt = new Date(
            getCreatedAtAsString(post.createdAt),
        );

        return createdAt >= start && createdAt <= now;
    });
};

// ─── Main calculation (pure function, outside component) ──────────────────────

export const calculateStatistics = (
    users: AuthValues[],
    posts: PostWithUser[],
): Statistics => {
    const now = new Date();
    const todayStart = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate(),
    );
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    // Users
    const newUsersToday = users.filter((u) =>
        u.createdAt ? new Date(u.createdAt) >= todayStart : false,
    ).length;

    const newUsersMonth = users.filter((u) =>
        u.createdAt ? new Date(u.createdAt) >= monthStart : false,
    ).length;

    const totalAdmins = users.filter((u) => u.role === 'Admin').length;
    const totalModerators = users.filter((u) => u.role === 'Moderator').length;
    const totalClients = users.filter((u) => u.role === 'Client').length;
    const onlineUsers = users.filter((u) => u.status === true).length;

    // Posts timing
    const newPostsToday = posts.filter((p) =>
        p.createdAt
            ? new Date(getCreatedAtAsString(p.createdAt)) >= todayStart
            : false,
    ).length;

    const newPostsMonth = posts.filter((p) =>
        p.createdAt
            ? new Date(getCreatedAtAsString(p.createdAt)) >= monthStart
            : false,
    ).length;

    const activePosts = posts.filter((p) => p.in_stock === true).length;
    const soldPosts = posts.filter((p) => p.in_stock === false).length;
    const totalPendingPosts = posts.filter(
        (p) => p.status === 'pending',
    ).length;
    const acceptedPosts = posts.filter(
        (p) => p.status === 'accepted',
    ).length;
    const rejectedPosts = posts.filter(
        (p) => p.status === 'rejected',
    ).length;

    // Sellers map
    const sellersMap = new Map<string, SellerData>();
    posts.forEach((post) => {
        const sellerId = post.seller?._id;
        if (!sellerId || !post.userData) return;

        const existing = sellersMap.get(sellerId);
        sellersMap.set(sellerId, {
            productsCount: (existing?.productsCount ?? 0) + 1,
            totalLikes: (existing?.totalLikes ?? 0) + (post.likes?.length ?? 0),
            totalViews:
                (existing?.totalViews ?? 0) + getViewsAsNumber(post.views),
            totalValue: (existing?.totalValue ?? 0) + (post.price ?? 0),
            user: post.userData,
        });
    });

    // Engagement
    const totalLikes = posts.reduce((s, p) => s + (p.likes?.length ?? 0), 0);
    const totalViews = posts.reduce((s, p) => s + getViewsAsNumber(p.views), 0);
    const averageLikesPerProduct =
        posts.length > 0
            ? Math.round((totalLikes / posts.length) * 10) / 10
            : 0;
    const averageViewsPerProduct =
        posts.length > 0
            ? Math.round((totalViews / posts.length) * 10) / 10
            : 0;

    // Pricing
    const prices = posts.map((p) => p.price ?? 0);
    const totalProductValue = prices.reduce((s, p) => s + p, 0);
    const averageProductPrice =
        posts.length > 0 ? Math.round(totalProductValue / posts.length) : 0;
    const highestPricedProduct = prices.length > 0 ? Math.max(...prices) : 0;
    const positivePrices = prices.filter((p) => p > 0);
    const lowestPricedProduct = positivePrices.length
        ? Math.min(...positivePrices)
        : 0;

    const totalDiscountValue = posts.reduce((s, p) => {
        if (p.sale && p.discount && p.price)
            return s + (p.price * p.discount) / 100;
        return s;
    }, 0);

    // Categories
    const categoryMap = new Map<string, CategoryData>();
    posts.forEach((post) => {
        if (!post.category) return;
        const existing = categoryMap.get(post.category);
        categoryMap.set(post.category, {
            count: (existing?.count ?? 0) + 1,
            likes: (existing?.likes ?? 0) + (post.likes?.length ?? 0),
            totalValue: (existing?.totalValue ?? 0) + (post.price ?? 0),
        });
    });

    const total = posts.length || 1;
    const productsByCategory: CategoryStats[] = Array.from(
        categoryMap.entries(),
    )
        .map(([category, data]) => ({
            category,
            count: data.count,
            percentage: (data.count / total) * 100,
            totalValue: data.totalValue,
        }))
        .sort((a, b) => b.count - a.count);

    const topCategories: TopCategory[] = Array.from(categoryMap.entries())
        .map(([category, data]) => ({
            category,
            count: data.count,
            likes: data.likes,
        }))
        .sort((a, b) => b.likes - a.likes)
        .slice(0, 5);

    // Popular products
    const mostPopularProducts: MostPopularProduct[] = [...posts]
        .map((post) => ({
            id: post._id ?? '',
            name: post.product_name ?? 'منتج بدون اسم',
            image: post.image?.url,
            likes: post.likes?.length ?? 0,
            views: getViewsAsNumber(post.views),
            price: post.price ?? 0,
            status: post.in_stock ? 'active' : 'sold',
            seller: {
                name:
                    toDisplayName(post.seller?.name) ||
                    toDisplayName(post.userData?.name) ||
                    'بائع غير معروف',
                link: `/customer-profile/${post.seller?.slug ?? ''}`,
                slug: post.seller?.slug ?? '',
                user: post.seller?._id ?? '',
            },
            category: post.category ?? 'غير مصنف',
            createdAt: getCreatedAtAsString(post.createdAt),
        }))
        .sort((a, b) => b.likes * 2 + b.views - (a.likes * 2 + a.views))
        .slice(0, 10);

    // Top sellers
    const topSellers: TopSeller[] = Array.from(sellersMap.entries())
        .map(([userId, data]) => ({
            _id: userId,
            name: `${data.user.name?.first ?? 'مستخدم'} ${data.user.name?.last ?? ''}`.trim(),
            avatar: data.user.image?.url,
            productsCount: data.productsCount,
            totalLikes: data.totalLikes,
            totalViews: data.totalViews,
            totalValue: data.totalValue,
            role: data.user.role ?? 'Client',
        }))
        .sort((a, b) =>
            b.productsCount !== a.productsCount
                ? b.productsCount - a.productsCount
                : b.totalLikes + b.totalViews - (a.totalLikes + a.totalViews),
        )
        .slice(0, 10);

    // Products by date (last 7 days) — بالتوقيت المحلي مش UTC
    const toLocalDay = (d: Date) =>
        `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

    const last7Days = Array.from({ length: 7 }, (_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - i);
        return toLocalDay(d);
    }).reverse();

    const productsByDate: ProductByDate[] = last7Days.map((date) => ({
        date,
        count: posts.filter((post) => {
            if (!post.createdAt) return false;
            return (
                toLocalDay(new Date(getCreatedAtAsString(post.createdAt))) ===
                date
            );
        }).length,
    }));

    return {
        totalProducts: posts.length,
        acceptedProducts: acceptedPosts,
        activeProducts: activePosts,
        soldPosts,
        totalPendingPosts,
        rejectedPosts,
        // البلاغات ما بتنحسب من قائمة إعلانات — بتجي من /admin/stats
        openReports: 0,
        totalReports: 0,
        newProductsToday: newPostsToday,
        newProductsMonth: newPostsMonth,
        onlineUsers,
        totalUsers: users.length,
        newUsersToday,
        newUsersMonth,
        activeSellers: sellersMap.size,
        totalAdmins,
        totalModerators,
        totalClients,
        totalLikes,
        totalViews,
        averageLikesPerProduct,
        averageViewsPerProduct,
        totalProductValue,
        averageProductPrice,
        highestPricedProduct,
        lowestPricedProduct,
        totalDiscountValue,
        productsByCategory,
        topCategories,
        mostPopularProducts,
        topSellers,
        productsByDate,
    };
};