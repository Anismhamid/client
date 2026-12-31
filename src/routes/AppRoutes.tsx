import {
    Routes,
    Route,
    Navigate,
    generatePath,
    useLocation,
    useNavigate,
    useNavigationType,
} from 'react-router-dom';

import { lazy, FunctionComponent, useEffect } from 'react';
import { AnimatePresence, m, useReducedMotion } from 'framer-motion';

import { path, productsPathes } from './routes';

import RoleType from '../interfaces/UserType';

import { AuthValues } from '../interfaces/authValues';

import { UserMessage } from '../interfaces/chat/usersMessages';

import { useUser } from '../hooks/useUSer';
import Loader from '../atoms/loader/Loader';

const BlogList = lazy(() => import('../components/blog/BlogList'));
const BlogPostPage = lazy(() => import('../components/pages/BlogPostPage'));
const BlogEditor = lazy(() => import('../components/blog/BlogEditor'));
const BlogManage = lazy(() => import("../components/blog/BlogManage"));

const AdminJobs = lazy(() => import('../components/admin/Jobs/AdminJobs'));

const AdminJobDetails = lazy(
    () => import('../components/admin/Jobs/AdminJobDetails'),
);

/* =========================================================
 * PUBLIC / GENERAL
 * ========================================================= */

const Home = lazy(() => import('../components/pages/home/Home'));

const Login = lazy(() => import('../components/settings/Login'));

const Register = lazy(() => import('../components/settings/register/Register'));

const About = lazy(() => import('../components/pages/About'));

const Contact = lazy(() => import('../components/pages/Contact'));

const PrivacyAdnPolicy = lazy(
    () => import('../components/pages/PrivacyAndPolicy'),
);
const AccessibilityStatement = lazy(
    () => import('../components/pages/AccessibilityStatement'),
);

const TermOfUse = lazy(() => import('../components/pages/TermOfUse'));

const PageNotFound = lazy(() => import('../components/pages/Png'));

const ForgotPassword = lazy(
    () => import('../components/settings/ForgotPassword'),
);

const SavedSearchesPage = lazy(
    () => import('../components/savedSearches/SavedSearchesPage'),
);

const NearbyDealsPage = lazy(
    () => import('../components/pages/market/NearbyDealsPage'),
);

const WantedRequestsPage = lazy(
    () => import('../components/pages/market/WantedRequestsPage'),
);

const UserGuidePage = lazy(
    () => import('../components/pages/guide/UserGuidePage'),
);

const ResetPassword = lazy(
    () => import('../components/settings/ResetPassword'),
);
const VerifyEmail = lazy(
    () => import('../components/settings/VerifyEmail'),
);

const DeleteAccount = lazy(
    () => import('../components/settings/DeleteAccount'),
);

/* =========================================================
 * USER
 * ========================================================= */

const Profile = lazy(() => import('../components/settings/profile/Profile'));

const CustomerProfile = lazy(
    () => import('../components/settings/customerProfile/CustomerProfile'),
);

const Favorite = lazy(
    () => import('../components/pages/products/FavoritesPosts'),
);

const BlockedUsers = lazy(() => import('../components/pages/BlockedUsers'));

/* =========================================================
 * PRODUCTS
 * ========================================================= */

const AdminNotifications = lazy(
    () => import('../components/admin/Notifications/AdminNotifications'),
);

const AdminSendNotification = lazy(
    () => import('../components/admin/Notifications/AdminSendNotification'),
);

const AdminSentNotifications = lazy(
    () => import('../components/admin/Notifications/AdminSentNotifications'),
);

/* =========================================================
 * PRODUCTS
 * ========================================================= */

const Products = lazy(() => import('../components/pages/products/Posts'));

const PostDetails = lazy(
    () => import('../components/pages/products/PostDetails'),
);

const DiscountsAndOffers = lazy(
    () => import('../components/pages/products/DiscountsAndOffers'),
);

const MyAdsDashboard = lazy(
    () => import('../components/pages/ads/MyAdsDashboard'),
);

const FeaturedAdsDashboard = lazy(
    () => import('../components/pages/ads/FeaturedAdsDashboard'),
);

const HomepageFeaturedSection = lazy(
    () => import('../components/pages/ads/HomepageFeaturedSection'),
);

const PendingPosts = lazy(() => import('../components/PendingPosts'));

/* =========================================================
 * CHAT
 * ========================================================= */

const Messages = lazy(() => import('../components/settings/Messages'));

const ChatBoxWrapper = lazy(
    () => import('../components/pages/chatBox/ChatBoxWrapper'),
);

const MessagesPage = lazy(
    () => import('../components/pages/chatBox/MessagesPage'),
);

/* =========================================================
 * SEARCH
 * ========================================================= */

const SearchPage = lazy(() => import('../atoms/SearchPage'));

/* =========================================================
 * HELP
 * ========================================================= */

const SellingHelp = lazy(() => import('../components/pages/SellingHelp'));

const SafetyHelp = lazy(() => import('../components/pages/SafetyHelp'));

const DisputesHelp = lazy(() => import('../components/pages/DisputesHelp'));

/* =========================================================
 * JOBS
 * ========================================================= */

const JobsPage = lazy(() => import('../components/pages/Jobs/JobsPage'));

const JobDetails = lazy(() => import('../components/pages/Jobs/JobDetails'));

const CreateJob = lazy(() => import('../components/pages/Jobs/CreateJob'));

const EditJob = lazy(() => import('../components/pages/Jobs/EditJob'));

/* =========================================================
 * PAYMENT
 * ========================================================= */

const PaymentSuccess = lazy(
    () => import('../components/pages/payment/Success'),
);
const PaymentCancel = lazy(
    () => import('../components/pages/payment/Cancel'),
);

/* =========================================================
 * ADMIN
 * ========================================================= */

const AdminLayout = lazy(() => import('../components/admin/AdminLayout'));

const AdminDashboard = lazy(
    () => import('../components/admin/Dashboard/AdminDashboard'),
);

const UsersManagement = lazy(
    () =>
        import('../components/settings/usersManagement/components/UsersManagement'),
);

const AdminSettings = lazy(
    () => import('../components/settings/AdminSettengs'),
);

const ReportManagement = lazy(
    () => import('../components/reports/ReportManagement'),
);

const MessageInvestigation = lazy(
    () =>
        import('../components/settings/usersManagement/components/MessageInvestigation/MessageInvestigation'),
);

const MessageAuditLogs = lazy(
    () =>
        import('../components/settings/usersManagement/components/MessageInvestigation/MessageAuditLogs'),
);

/* =========================================================
 * ADMIN GUARD
 * ========================================================= */

interface AdminGuardProps {
    children: React.ReactNode;
}

const AdminGuard: FunctionComponent<AdminGuardProps> = ({ children }) => {
    const { auth, isAuthLoading } = useUser();

    const isAuthenticated = Boolean(auth?._id);

    const isAdminOrModerator =
        auth?.role === RoleType.Admin || auth?.role === RoleType.Moderator;

    /*
     * ⏳ انتظر حتى ينتهي استرجاع جلسة المستخدم
     *
     * مهم جداً:
     * لا تعمل Redirect أثناء تحميل الـ Auth.
     */
    if (isAuthLoading) {
        return <Loader />;
    }

    /*
     * 🔐 انتهى التحميل ولكن لا يوجد مستخدم
     */
    if (!isAuthenticated) {
        return <Navigate to={path.Login} replace />;
    }

    /*
     * 🚫 المستخدم مسجل دخول لكنه ليس Admin/Moderator
     */
    if (!isAdminOrModerator) {
        return <Navigate to={path.Home} replace />;
    }

    /*
     * ✅ Admin / Moderator
     */
    return <>{children}</>;
};


const AuthGuard: FunctionComponent<AdminGuardProps> = ({ children }) => {
    const { auth, isAuthLoading } = useUser();
    const location = useLocation();

    if (isAuthLoading) {
        return <Loader />;
    }

    if (!auth?._id) {
        try {
            sessionStorage.setItem(
                'safqa:returnTo',
                location.pathname + location.search,
            );
        } catch {
            /* storage unavailable */
        }
        return <Navigate to={path.Login} replace />;
    }

    return <>{children}</>;
};

const GuestGuard: FunctionComponent<AdminGuardProps> = ({ children }) => {
    const { auth, isAuthLoading } = useUser();
    if (isAuthLoading) {
        return <Loader />;
    }
    if (auth?._id) {
        return <Navigate to={path.Home} replace />;
    }
    return <>{children}</>;
};

const CustomerProfileIndexRedirect: FunctionComponent = () => {
    const { auth, isAuthLoading } = useUser();

    if (isAuthLoading) {
        return <Loader />;
    }

    if (!auth?._id) {
        return <Navigate to={path.Login} replace />;
    }

    if (!auth.slug) {
        return <Navigate to={path.Profile} replace />;
    }

    return (
        <Navigate
            to={generatePath(path.CustomerProfile, {
                slug: auth.slug,
            })}
            replace
        />
    );
};

/* =========================================================
 * ROUTES PROPS
 * ========================================================= */

interface AppRoutesProps {
    auth: AuthValues;
}

/* =========================================================
 * APP ROUTES
 * ========================================================= */

const AppRoutes: FunctionComponent<AppRoutesProps> = ({ auth }) => {
    const location = useLocation();
    const navigate = useNavigate();
    const navigationType = useNavigationType();
    const { auth: sessionAuth } = useUser();

    // Honour a stored post-login return target (e.g. /wanted): Login lands
    // on Home, so once a session exists we continue to the stored page.
    useEffect(() => {
        if (!sessionAuth?._id || location.pathname !== path.Home) return;
        let target: string | null = null;
        try {
            target = sessionStorage.getItem('safqa:returnTo');
            if (target) sessionStorage.removeItem('safqa:returnTo');
        } catch {
            target = null;
        }
        if (target && target.startsWith('/') && target !== path.Home) {
            navigate(target, { replace: true });
        }
    }, [sessionAuth?._id, location.pathname, navigate]);
    const shouldReduceMotion = useReducedMotion();

    useEffect(() => {
        if (navigationType === 'POP') return;

        document.getElementById('main-content')?.focus({ preventScroll: true });
        window.scrollTo({
            top: 0,
            behavior: shouldReduceMotion ? 'auto' : 'smooth',
        });
    }, [location.pathname, navigationType, shouldReduceMotion]);

    const routes = (
        <Routes location={location}>
            {/* =================================================
             * PUBLIC
             * ================================================= */}

            <Route path={path.Home} element={<Home />} />

            <Route path={path.Login} element={<GuestGuard><Login /></GuestGuard>} />

            <Route path={path.Register} element={<GuestGuard><Register /></GuestGuard>} />

            <Route path={path.About} element={<About />} />

            <Route path={path.Contact} element={<Contact />} />

            <Route
                path={path.PrivacyAndPolicy}
                element={<PrivacyAdnPolicy />}
            />

            <Route path={path.TermOfUse} element={<TermOfUse />} />

            <Route
                path={path.Accessibility}
                element={<AccessibilityStatement />}
            />

            <Route path={path.smartSearch} element={<AuthGuard><SavedSearchesPage /></AuthGuard>} />

            <Route path={path.Nearby} element={<NearbyDealsPage />} />

            <Route path={path.Wanted} element={<WantedRequestsPage />} />

            <Route path={path.Guide} element={<UserGuidePage />} />

            <Route path='/blog' element={<BlogList />} />
            <Route path='/blog/new' element={<AuthGuard><BlogEditor /></AuthGuard>} />
            <Route path="/blog/manage" element={<AuthGuard><BlogManage /></AuthGuard>} />
            <Route path='/blog/:slug' element={<BlogPostPage />} />
            <Route path='/blog/edit/:id' element={<AuthGuard><BlogEditor /></AuthGuard>} />

            {/* =================================================
             * ACCOUNT
             * ================================================= */}

            <Route path={path.Profile} element={<AuthGuard><Profile /></AuthGuard>} />

            <Route path={`${path.Profile}/:id`} element={<AuthGuard><Profile /></AuthGuard>} />

            <Route
                path='/users/customer'
                element={<CustomerProfileIndexRedirect />}
            />
            <Route path={path.CustomerProfile} element={<CustomerProfile />} />

            <Route path={path.Favorite} element={<AuthGuard><Favorite /></AuthGuard>} />

            <Route path={path.BlockedUsers} element={<AuthGuard><BlockedUsers /></AuthGuard>} />

            <Route path={path.DeleteAccount} element={<AuthGuard><DeleteAccount /></AuthGuard>} />

            {/* =================================================
             * ADS
             * ================================================= */}

            <Route
                path={path.FeaturedAdsDashboard}
                element={<AuthGuard><FeaturedAdsDashboard /></AuthGuard>}
            />

            <Route path={path.PendingPosts} element={<AdminGuard><PendingPosts /></AdminGuard>} />

            <Route path={path.MyAdsDashboard} element={<AuthGuard><MyAdsDashboard /></AuthGuard>} />

            <Route
                path={path.FeaturedAds}
                element={<HomepageFeaturedSection />}
            />

            <Route
                path={path.DiscountsAndOffers}
                element={<DiscountsAndOffers />}
            />

            {/* =================================================
             * CHAT
             * ================================================= */}

            <Route path={path.Messages} element={<AuthGuard><Messages /></AuthGuard>} />

            <Route
                path={path.userTouserMessage}
                element={
                    <AuthGuard>
                        <ChatBoxWrapper user={auth as unknown as UserMessage} />
                    </AuthGuard>
                }
            />

            <Route path={path.MessagesPage} element={<AuthGuard><MessagesPage /></AuthGuard>} />

            {/* =================================================
             * JOBS
             * ================================================= */}

            <Route path={path.jobs} element={<JobsPage />} />

            <Route path={path.createJob} element={<AuthGuard><CreateJob /></AuthGuard>} />

            <Route path={path.editJob} element={<AuthGuard><EditJob /></AuthGuard>} />

            <Route path='/jobs/:id' element={<JobDetails />} />

            {/* =================================================
             * HELP
             * ================================================= */}

            <Route path={path.SellingHelp} element={<SellingHelp />} />

            <Route path={path.SafetyHelp} element={<SafetyHelp />} />

            <Route path={path.DisputesHelp} element={<DisputesHelp />} />

            {/* =================================================
             * PRODUCTS
             * ================================================= */}

            <Route
                path='/category/:category/:subCategory?'
                element={<Products />}
            />

            <Route
                path={`${productsPathes.postsDetails}/:postId`}
                element={<PostDetails />}
            />

            <Route
                path={`/:sellerSlug${productsPathes.postsDetails}/:category/:postSlug`}
                element={<PostDetails />}
            />

            <Route
                path={`${productsPathes.postsDetails}/:category/:brand/:postId`}
                element={<PostDetails />}
            />

            {/* =================================================
             * SEARCH
             * ================================================= */}

            <Route path='/search' element={<SearchPage />} />

            {/* =================================================
             * PAYMENT
             * ================================================= */}

            <Route path='/payment/success' element={<AuthGuard><PaymentSuccess /></AuthGuard>} />
            <Route path='/payment/cancel' element={<AuthGuard><PaymentCancel /></AuthGuard>} />

            {/* =================================================
             * PASSWORD
             * ================================================= */}

            <Route path='/password-recover' element={<ForgotPassword />} />

            <Route path='/reset-password/:token' element={<ResetPassword />} />
            <Route path='/verify-email/:token' element={<VerifyEmail />} />

            {/* =================================================
             * ADMIN CENTER
             * ================================================= */}

            <Route
                path={path.Admin}
                element={
                    <AdminGuard>
                        <AdminLayout />
                    </AdminGuard>
                }
            >
                {/* /admin */}

                <Route index element={<AdminDashboard />} />

                {/* /admin/users */}

                <Route path='users' element={<UsersManagement />} />

                {/* /admin/posts */}

                <Route path='posts' element={<PendingPosts />} />

                {/* /admin/jobs */}

                <Route path='jobs' element={<AdminJobs />} />
                <Route path='jobs/:jobId' element={<AdminJobDetails />} />

                {/* /admin/reports */}

                <Route path='reports' element={<ReportManagement />} />

                {/* /admin/security */}

                <Route
                    path='security'
                    element={<Navigate to='audit-logs' replace />}
                />

                {/* /admin/security/blocked */}

                <Route path='security/blocked' element={<BlockedUsers />} />

                {/* /admin/security/audit-logs */}

                <Route
                    path='security/audit-logs'
                    element={<MessageAuditLogs />}
                />

                <Route path='notifications' element={<AdminNotifications />}>
                    <Route index element={<Navigate to='send' replace />} />

                    <Route path='send' element={<AdminSendNotification />} />

                    <Route
                        path='sent'
                        element={<AdminSentNotifications auth={auth} />}
                    />
                </Route>

                {/* /admin/security/investigation */}

                <Route
                    path='security/investigation'
                    element={<MessageInvestigation />}
                />

                {/* /admin/settings */}

                <Route path='settings' element={<AdminSettings />} />

                <Route path='*' element={<Navigate to={path.Admin} replace />} />
            </Route>

            {/* =================================================
             * OLD ADMIN ROUTES
             * ================================================= */}

            <Route
                path={path.WebsiteAdmins}
                element={<Navigate to={path.Admin} replace />}
            />

            <Route
                path={path.UsersManagement}
                element={<Navigate to={path.AdminUsers} replace />}
            />

            <Route
                path={path.AdminSettings}
                element={<Navigate to={path.AdminSettingsRoot} replace />}
            />

            <Route
                path={path.ReportsManagement}
                element={<Navigate to={path.AdminReports} replace />}
            />

            <Route
                path={path.MessageAuditLogs}
                element={<Navigate to={path.AdminAuditLogs} replace />}
            />

            <Route
                path={path.MessageInvestigation}
                element={
                    <Navigate to={path.AdminMessageInvestigation} replace />
                }
            />

            {/* =================================================
             * 404
             * ================================================= */}

            <Route path='*' element={<PageNotFound />} />
        </Routes>
    );

    if (location.pathname.startsWith('/admin')) return routes;

    return (
        <AnimatePresence mode='wait' initial={false}>
            <m.div
                key={location.pathname}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{
                    duration: shouldReduceMotion ? 0 : 0.18,
                    ease: 'easeOut',
                }}
            >
                {routes}
            </m.div>
        </AnimatePresence>
    );
};

export default AppRoutes;
