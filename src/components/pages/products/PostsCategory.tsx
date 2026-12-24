//  PostsCategory.tsx
import {
    FunctionComponent,
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
} from 'react';
import { deletePost } from '../../../services/postsServices';
import { useUser } from '../../../hooks/useUSer';
import Loader from '../../../atoms/loader/Loader';
import UpdateProductModal from '../../../atoms/productsManage/addAndUpdateProduct/UpdatePostModal';
import { showError } from '../../../atoms/toasts/ReactToast';
import RoleType from '../../../interfaces/UserType';
import {
    Box,
    Button,
    ButtonBase,
    Container,
    Grid,
    Typography,
    useTheme,
    alpha,
} from '@mui/material';
import AlertDialogs from '../../../atoms/toasts/Sweetalert';
import { useTranslation } from 'react-i18next';
import { generateCategoryJsonLd } from '../../../../utils/structuredData';
import JsonLd from '../../../../utils/JsonLd';
import { useLocation, useNavigate } from 'react-router-dom';
import { path } from '../../../routes/routes';
import SearchBox from '../../../atoms/productsManage/SearchBox';
import { Posts } from '../../../interfaces/Posts';
import PostCard from './PostsCard';
import { usePosts } from '../../../hooks/usePosts';
import handleRTL from '../../../locales/handleRTL';
import { getAbsolutePostUrl } from './helpers/postUrl';
import { categoryPathMap } from '../../../interfaces/postsCategoeis';
import { absoluteSiteUrl } from '../../../../utils/siteUrl';
import { productsAndCategories } from '../../navbar/navCategoryies';
import { BRAND } from '../../navbar/theme/brand';

const PAGE_SIZE = 12;

const resolveCategoryName = (category: string): string => {
    const key = Object.keys(categoryPathMap).find(
        (k) => k.toLowerCase() === category.toLowerCase(),
    );
    return key ?? category;
};

const resolveCategoryPath = (category: string): string => {
    const categoryName = resolveCategoryName(category);
    const map = categoryPathMap as Record<string, string>;
    return map[categoryName] ?? `/category/${category}`;
};

interface PostsCategoryProps {
    category: string;
    // بارامتر اختياري - نفس الكومبوننت بيخدم كل تصنيف فرعي
    subCategory?: string;
}

const PostsCategory: FunctionComponent<PostsCategoryProps> = ({
    category,
    subCategory,
}: PostsCategoryProps) => {
    const [postIdToUpdate, setPostIdToUpdate] = useState<string>('');
    const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
    const categoryName = resolveCategoryName(category);

    const { posts, setPosts, loading, error, refetch } = usePosts(
        categoryName,
        subCategory,
    );

    const { auth } = useUser();
    const [showUpdateProductModal, setOnShowUpdateProductModal] =
        useState<boolean>(false);
    const [postToDelete, setPostToDelete] = useState<string>('');
    const [showDeleteModal, setShowDeleteModal] = useState<boolean>(false);
    const [searchQuery, setSearchQuery] = useState<string>('');
    const [loadedImages, setLoadedImages] = useState<Record<string, boolean>>(
        {},
    );
    const [isLoadingMore, setIsLoadingMore] = useState<boolean>(false);
    const loadMoreRef = useRef<HTMLDivElement>(null);
    const loadMoreTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const { t } = useTranslation();
    const theme = useTheme();
    const navigate = useNavigate();
    const { pathname } = useLocation();
    const dir = handleRTL();

    const categoryKey = `${categoryName}-${subCategory ?? ''}`;

    // Reset عند تغيير التصنيف (setState أثناء الـ render مسموح لنفس الكومبوننت)
    const [prevKey, setPrevKey] = useState(categoryKey);
    if (prevKey !== categoryKey) {
        setPrevKey(categoryKey);
        setVisibleCount(PAGE_SIZE);
        setSearchQuery('');
        setIsLoadingMore(false);
    }

    /* ---------- canonical path ---------- */

    const basePath = resolveCategoryPath(categoryName);
    const canonicalPath = subCategory ? `${basePath}/${subCategory}` : basePath;
    const currentUrl = absoluteSiteUrl(canonicalPath);

    // لو الرابط وصل بحالة أحرف مختلفة (/category/baby) حوّله للصحيح
    useEffect(() => {
        if (
            pathname !== canonicalPath &&
            pathname.toLowerCase() === canonicalPath.toLowerCase()
        ) {
            navigate(canonicalPath, { replace: true });
        }
    }, [pathname, canonicalPath, navigate]);

    const handleSearchChange = useCallback((value: string) => {
        setSearchQuery(value);
        setVisibleCount(PAGE_SIZE);
    }, []);

    // نظّف الـ timer عند تغيير التصنيف أو الـ unmount
    useEffect(() => {
        return () => {
            if (loadMoreTimerRef.current) {
                clearTimeout(loadMoreTimerRef.current);
                loadMoreTimerRef.current = null;
            }
        };
    }, [categoryKey]);

    const onShowUpdateProductModal = () => setOnShowUpdateProductModal(true);
    const onHideUpdateProductModal = () => setOnShowUpdateProductModal(false);

    const refreshAfterChange = () => {
        refetch();
    };

    const openDeleteModal = (productId: string) => {
        setPostToDelete(productId);
        setShowDeleteModal(true);
    };

    const postToDeleteData = useMemo(
        () => posts.find((post) => post._id === postToDelete),
        [posts, postToDelete],
    );

    const categoryPosts = useMemo(() => {
        if (!subCategory) return posts;

        const selectedSubCategory = subCategory.trim().toLowerCase();
        return posts.filter(
            (post) =>
                String(post.subcategory ?? '').trim().toLowerCase() ===
                selectedSubCategory,
        );
    }, [posts, subCategory]);

    const filteredProducts = useMemo(() => {
        const searchLower = searchQuery.toLowerCase().trim();

        return [...categoryPosts].reverse().filter((post) => {
            const productName = post.product_name || '';
            const productDescription = post.description || '';
            const productBrand = post.brand || '';
            const productPrice = post.price?.toString() || '';

            return (
                productName.toLowerCase().includes(searchLower) ||
                productDescription.toLowerCase().includes(searchLower) ||
                productBrand.toLowerCase().includes(searchLower) ||
                productPrice.includes(searchLower)
            );
        });
    }, [categoryPosts, searchQuery]);

    const visibleProducts = useMemo(
        () => filteredProducts.slice(0, visibleCount),
        [filteredProducts, visibleCount],
    );

    const handleShowMore = useCallback(() => {
        if (isLoadingMore || visibleCount >= filteredProducts.length) {
            return;
        }

        setIsLoadingMore(true);

        loadMoreTimerRef.current = setTimeout(() => {
            setVisibleCount((prev) =>
                Math.min(prev + PAGE_SIZE, filteredProducts.length),
            );
            setIsLoadingMore(false);
            loadMoreTimerRef.current = null;
        }, 300);
    }, [isLoadingMore, visibleCount, filteredProducts.length]);

    useEffect(() => {
        if (!loadMoreRef.current || visibleCount >= filteredProducts.length) {
            return;
        }

        const observer = new IntersectionObserver(
            (entries) => {
                if (entries[0].isIntersecting && !isLoadingMore) {
                    handleShowMore();
                }
            },
            {
                rootMargin: '200px',
                threshold: 0.1,
            },
        );

        observer.observe(loadMoreRef.current);

        return () => {
            observer.disconnect();
        };
    }, [handleShowMore, isLoadingMore, visibleCount, filteredProducts.length]);

    const handleToggleLike = (productId: string, liked: boolean) => {
        if (!auth?._id) {
            navigate(path.Login);
            return;
        }

        const userId = auth._id;

        setPosts((prev) =>
            prev.map((post) =>
                post._id === productId
                    ? {
                          ...post,
                          likes: liked
                              ? [...(post.likes || []), userId]
                              : (post.likes || []).filter(
                                    (id) => id !== userId,
                                ),
                      }
                    : post,
            ),
        );
    };

    const handleDelete = async (postId: string) => {
        try {
            await deletePost(postId);

            setPosts((prevPosts) =>
                prevPosts.filter((post) => post._id !== postId),
            );

            setPostToDelete('');
            setShowDeleteModal(false);
        } catch (err) {
            console.error(err);
            showError(t('modals.report.deletePost.error'));
        }
    };

    const isAdmin = auth?.role === RoleType.Admin;
    const isModerator = auth?.role === RoleType.Moderator;
    const canEdit = isAdmin || isModerator;

    const categoryHeading = t(
        `categories.${categoryName}.heading`,
        categoryName,
    );
    const subCategoryHeading = subCategory
        ? t(
              `categories.${categoryName}.subCategories.${subCategory}`,
              subCategory,
          )
        : categoryHeading;
    const categoryTitle = subCategory
        ? t(
              `categories.${categoryName}.subCategoryPages.${subCategory}.heading`,
              subCategoryHeading,
          )
        : categoryHeading;

    const categoryDescription = subCategory
        ? t(
              `categories.${categoryName}.subCategoryPages.${subCategory}.description`,
              t(`categories.${categoryName}.description`, ''),
          )
        : t(`categories.${categoryName}.description`, '');

    const categoryLabel = t(
        `categories.${categoryName}.label`,
        categoryName,
    );
    const searchPlaceholder = subCategory
        ? t(
              `categories.${categoryName}.subCategoryPages.${subCategory}.label`,
              categoryLabel,
          )
        : categoryLabel;

    const categoryDefinition = productsAndCategories.find(
        (item) => item.value.toLowerCase() === categoryName.toLowerCase(),
    );
    const allCategoriesLabel = t('categories.allCategories', {
        defaultValue: 'كل الفئات',
    });

    /* ---------- head (React 19 بيرفعها للـ <head> تلقائياً) ---------- */

    const isEmpty = !loading && !error && categoryPosts.length === 0;

    const head = (
        <>
            <title>{`${categoryTitle} | صفقة`}</title>
            <link rel='canonical' href={currentUrl} />
            <meta name='description' content={categoryDescription} />
            <meta property='og:title' content={`${categoryTitle} | صفقة`} />
            <meta property='og:description' content={categoryDescription} />
            <meta property='og:url' content={currentUrl} />
            {isEmpty && <meta name='robots' content='noindex,follow' />}
        </>
    );

    if (loading)
        return (
            <>
                {head}
                <Loader />
            </>
        );

    // الـ structured data بيعكس التصنيف الفرعي الفعلي
    const generateCategory = generateCategoryJsonLd(
        subCategory
            ? `${categoryName}/${subCategory}`
            : categoryName,
        categoryPosts,
        getAbsolutePostUrl,
        currentUrl,
    );

    return (
        <Box
            component='div'
            className='page-main'
            sx={{ py: { xs: 2, md: 4 } }}
            dir={dir}
        >
            {head}

            <JsonLd data={generateCategory} />

            <Container maxWidth='lg' sx={{ px: { xs: 2, sm: 3 } }}>
                {/* h1 ظاهر دايماً (Google بيفهرس بالموبايل أول) */}
                <Typography
                    component='h1'
                    sx={{
                        color: 'text.primary',
                        fontWeight: 800,
                        fontSize: { xs: '1.5rem', sm: '1.75rem', md: '2rem' },
                        letterSpacing: '-0.025em',
                        lineHeight: 1.2,
                        mb: 1.25,
                    }}
                >
                    {categoryTitle}
                </Typography>

                {/* نص فعلي بالصفحة (بدونه الصفحة شبكة منتجات رفيعة) */}
                <Typography
                    variant='body1'
                    color='text.secondary'
                    sx={{
                        mb: 2.5,
                        maxWidth: 800,
                        lineHeight: 1.8,
                        fontSize: { xs: '0.95rem', md: '1rem' },
                    }}
                >
                    {categoryDescription}
                </Typography>

                <Box
                    sx={{
                        mb: { xs: 2, md: 3 },
                        p: { xs: 0.75, sm: 1 },
                        border: '1px solid',
                        borderColor: 'divider',
                        borderRadius: 3,
                        bgcolor: 'background.paper',
                        boxShadow:
                            theme.palette.mode === 'dark'
                                ? 'none'
                                : '0 8px 24px rgba(34, 30, 20, 0.05)',
                    }}
                >
                    <SearchBox
                        searchQuery={searchQuery}
                        setSearchQuery={handleSearchChange}
                        text={searchPlaceholder}
                    />
                </Box>
                <Box
                    role='group'
                    aria-label={allCategoriesLabel}
                    sx={{
                        mt: 2,
                        p: { xs: 1.25, sm: 1.5 },
                        borderRadius: '22px',
                        border: '1px solid',
                        borderColor: 'divider',
                        bgcolor: 'background.paper',
                        boxShadow: '0 18px 45px -30px rgba(92,58,18,0.45)',
                    }}
                >
                    <Box sx={{ display: 'flex', gap: 1, overflowX: 'auto', pb: 0.75, scrollbarWidth: 'none', '&::-webkit-scrollbar': { display: 'none' } }}>
                        <ButtonBase type='button' aria-pressed={false} onClick={() => navigate('/')} sx={{ flex: '0 0 auto', minHeight: 46, px: 2, borderRadius: '999px', border: '1px solid', borderColor: BRAND.gold, color: BRAND.saddle, fontWeight: 850, whiteSpace: 'nowrap', bgcolor: 'rgba(184,134,11,0.10)' }}>
                            {allCategoriesLabel}
                        </ButtonBase>
                        {productsAndCategories.map((item) => {
                            const active = item.value.toLowerCase() === categoryName.toLowerCase() && !subCategory;
                            return (
                                <ButtonBase key={item.value} type='button' aria-pressed={active} onClick={() => navigate(item.path)} sx={{ flex: '0 0 auto', minHeight: 46, px: 2, borderRadius: '999px', border: '1px solid', borderColor: active ? BRAND.brown : 'divider', color: active ? '#fff' : 'text.primary', background: active ? BRAND.gradient : 'background.default', fontWeight: active ? 850 : 700, whiteSpace: 'nowrap', '&:hover': { borderColor: BRAND.gold } }}>
                                    {t(item.labelKey, { defaultValue: item.value })}
                                </ButtonBase>
                            );
                        })}
                    </Box>
                    {categoryDefinition && categoryDefinition.subCategories.length > 0 && (
                        <Box sx={{ display: 'flex', flexWrap: { xs: 'nowrap', sm: 'wrap' }, gap: 1, overflowX: { xs: 'auto', sm: 'visible' }, pt: 1, scrollbarWidth: 'none', '&::-webkit-scrollbar': { display: 'none' } }}>
                            <ButtonBase type='button' aria-pressed={!subCategory} onClick={() => navigate(categoryDefinition.path)} sx={{ flex: '0 0 auto', minHeight: 44, px: 2, borderRadius: '999px', color: !subCategory ? '#fff' : 'text.primary', background: !subCategory ? BRAND.gradient : 'background.default', border: '1px solid', borderColor: !subCategory ? BRAND.brown : 'divider', fontWeight: 850, whiteSpace: 'nowrap' }}>
                                {t('categories.all', { defaultValue: 'الكل' })} · {categoryLabel}
                            </ButtonBase>
                            {categoryDefinition.subCategories.map((sub) => {
                                const active = subCategory?.toLowerCase() === sub.value.toLowerCase();
                                return (
                                    <ButtonBase key={sub.value} type='button' aria-pressed={active} onClick={() => navigate(sub.path)} sx={{ flex: '0 0 auto', minHeight: 44, px: 2, borderRadius: '999px', color: active ? '#fff' : 'text.primary', background: active ? BRAND.gradient : 'background.default', border: '1px solid', borderColor: active ? BRAND.brown : 'divider', fontWeight: active ? 850 : 700, whiteSpace: 'nowrap', '&:hover': { borderColor: BRAND.gold } }}>
                                        {t(sub.labelKey, { defaultValue: sub.value })}
                                    </ButtonBase>
                                );
                            })}
                        </Box>
                    )}
                </Box>
            </Container>

            <Container maxWidth='lg'>
                {!error && (
                    <Typography
                        variant='body2'
                        color='text.secondary'
                        sx={{ my: 3, px: { xs: 2, md: 0 } }}
                    >
                        {t('common.viewOf')} {visibleProducts.length}{' '}
                        {t('common.outOf')} {filteredProducts.length}{' '}
                        {t('common.countOfPosts')}
                    </Typography>
                )}

                {error ? (
                    <Box
                        role='alert'
                        sx={{
                            mt: 3,
                            p: { xs: 3, sm: 4 },
                            textAlign: 'center',
                            borderRadius: 3,
                            border: '1px solid',
                            borderColor: 'divider',
                            bgcolor: 'background.paper',
                        }}
                    >
                        <Typography
                            variant='h6'
                            color='text.primary'
                            sx={{ mb: 2 }}
                        >
                            {t('categories.loadError')}
                        </Typography>
                        <Button
                            onClick={refreshAfterChange}
                            variant='contained'
                        >
                            {t('categories.retry')}
                        </Button>
                    </Box>
                ) : filteredProducts.length > 0 ? (
                    <Grid container spacing={2}>
                        {visibleProducts.map((post: Posts) => {
                            const discountedPrice = post.sale
                                ? post.price -
                                  (post.price * (post.discount || 0)) / 100
                                : post.price;

                            return (
                                <Grid
                                    key={post._id}
                                    size={{ xs: 12, md: 6, lg: 3 }}
                                >
                                    <PostCard
                                        featured={post.featured}
                                        post={post}
                                        discountedPrice={discountedPrice}
                                        canEdit={canEdit}
                                        setPostIdToUpdate={setPostIdToUpdate}
                                        onShowUpdateProductModal={
                                            onShowUpdateProductModal
                                        }
                                        openDeleteModal={openDeleteModal}
                                        setLoadedImages={setLoadedImages}
                                        loadedImages={loadedImages}
                                        category={categoryName}
                                        onLikeToggle={handleToggleLike}
                                        updateProductInList={(updatedPost) => {
                                            setPosts((prev) =>
                                                prev.map((p) =>
                                                    p._id === updatedPost._id
                                                        ? updatedPost
                                                        : p,
                                                ),
                                            );
                                        }}
                                    />
                                </Grid>
                            );
                        })}
                    </Grid>
                ) : (
                    <Box
                        sx={{
                            bgcolor: 'background.paper',
                            p: 5,
                            textAlign: 'center',
                            borderRadius: 3,
                            border: '1px solid',
                            borderColor: 'divider',
                            mt: 3,
                        }}
                    >
                        <Typography
                            variant='h6'
                            color='primary.main'
                            sx={{ mb: 2 }}
                        >
                            {posts.length === 0
                                ? t('categories.notFound')
                                : t('searchPage.search.noResults')}
                        </Typography>
                        <Typography variant='body2' color='primary.main'>
                            {t('searchPage.search.tryAgain')}
                        </Typography>
                    </Box>
                )}

                {visibleProducts.length < filteredProducts.length && (
                    <Box
                        ref={loadMoreRef}
                        sx={{
                            py: 4,
                            textAlign: 'center',
                        }}
                    >
                        {isLoadingMore ? (
                            <Box
                                sx={{
                                    display: 'flex',
                                    justifyContent: 'center',
                                }}
                            >
                                <Loader />
                            </Box>
                        ) : (
                            <Button
                                variant='outlined'
                                onClick={handleShowMore}
                                sx={{
                                    px: 4,
                                    py: 1.5,
                                    borderRadius: 2,
                                    borderColor: theme.palette.primary.main,
                                    color: theme.palette.primary.main,
                                    '&:hover': {
                                        bgcolor: alpha(
                                            theme.palette.primary.main,
                                            0.04,
                                        ),
                                        borderColor: theme.palette.primary.dark,
                                    },
                                }}
                            >
                                {t('loadMore')}
                            </Button>
                        )}
                    </Box>
                )}

                {visibleProducts.length === filteredProducts.length &&
                    filteredProducts.length > 0 && (
                        <Box sx={{ py: 4, textAlign: 'center' }}>
                            <Typography variant='body2' color='text.secondary'>
                                🎉 {t('common.endOfPosts')}
                            </Typography>
                        </Box>
                    )}
            </Container>

            <AlertDialogs
                onConfirm={() => {
                    if (postToDelete) {
                        handleDelete(postToDelete);
                    }
                }}
                onHide={() => {
                    setPostToDelete('');
                    setShowDeleteModal(false);
                }}
                show={showDeleteModal}
                title={t('modals.report.deletePost.title', {
                    productName: postToDeleteData?.product_name || '',
                })}
                description={t('modals.report.deletePost.description', {
                    productName: postToDeleteData?.product_name || '',
                })}
            />

            <UpdateProductModal
                refresh={refreshAfterChange}
                postId={postIdToUpdate}
                show={showUpdateProductModal}
                onHide={() => onHideUpdateProductModal()}
            />
        </Box>
    );
};

export default PostsCategory;