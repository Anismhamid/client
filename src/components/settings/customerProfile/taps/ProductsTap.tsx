import {
    Grid,
    CardContent,
    CardMedia,
    Stack,
    IconButton,
    Box,
    Card,
    Chip,
    Typography,
    Rating,
} from '@mui/material';
import { FunctionComponent, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { m } from 'framer-motion';
import { DeleteOutline, EditOutlined, LocalOffer, Share, Storefront } from '@mui/icons-material';
import { deletePost } from '../../../../services/postsServices';
import { Posts } from '../../../../interfaces/Posts';
import { User } from '../../../../interfaces/chat/usersMessages';
import { productsPathes } from '../../../../routes/routes';
import { useTranslation } from 'react-i18next';
import { formatPrice } from '../../../../helpers/dateAndPriceFormat';
import LikeButton from '../../../../atoms/like/LikeButton';
import { showSuccess } from '../../../../atoms/toasts/ReactToast';
import { getAverageRating } from '../../../pages/products/helpers/helperFunctions';

// هوية صفقة اللونية الموحدة
const BRAND_GOLD = '#B8860B';
const BRAND_BROWN = '#8B4513';
const BRAND_GRADIENT = `linear-gradient(90deg, ${BRAND_GOLD}, ${BRAND_BROWN})`;

interface ProductsTabProps {
    products: Posts[];
    user: User;
}

// ملاحظة: التبويب (TabPanel) أصبح يُغلَّف مرة واحدة فقط من الأب CustomerProfile،
// فتم حذف الغلاف المكرر هون تجنباً لتضاعف role='tabpanel' بالـDOM.
const ProductsTab: FunctionComponent<ProductsTabProps> = ({
    products,
    user,
}) => {
    const [items, setItems] = useState<Posts[]>(products);
    const { t } = useTranslation();

    useEffect(() => {
        void Promise.resolve().then(() => setItems(products));
    }, [products]);

    const updateProduct = (id: string | undefined) =>
        (updater: (prev: Posts) => Posts) =>
            setItems((prev) =>
                prev.map((p) => (p._id === id ? updater(p) : p)),
            );

    return (
        <Box sx={{ px: { xs: 1.5, md: 3 }, pb: 2 }}>
            <Box
                display='flex'
                justifyContent='space-between'
                alignItems='center'
                mb={2}
                gap={1.5}
                flexWrap='wrap'
            >
                <Typography
                    variant='h6'
                    fontWeight='bold'
                    sx={{ position: 'relative' }}
                >
                    {t('shares')} {user.name?.first}
                    <Box
                        sx={{
                            position: 'absolute',
                            bottom: -8,
                            insetInlineStart: 0,
                            width: 60,
                            height: 4,
                            background: BRAND_GRADIENT,
                            borderRadius: 2,
                        }}
                    />
                </Typography>
                <Chip
                    icon={<LocalOffer />}
                    label={`${products.length} ${t('common.availablePosts')}`}
                    variant='outlined'
                    sx={{
                        px: 1,
                        borderColor: BRAND_GOLD,
                        color: BRAND_BROWN,
                        fontWeight: 700,
                    }}
                />
            </Box>

            {products.length > 0 ? (
                <Grid container spacing={{ xs: 1.5, md: 2 }}>
                    {items.map((product, index) => {
                        const productUrl = `${productsPathes.postsDetails}/${product.category}/${product.brand}/${product._id}`;
                        return (
                            <Grid
                                size={{ xs: 6, sm: 6, md: 4, lg: 3 }}
                                key={product._id}
                            >
                                <m.div
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{
                                        duration: 0.3,
                                        delay: index * 0.05,
                                    }}
                                >
                                    <Card
                                        aria-label={t('common.productCard', {
                                            defaultValue: 'بطاقة المنتج',
                                        })}
                                        title={t('common.productCard', {
                                            defaultValue: 'بطاقة المنتج',
                                        })}
                                        data-testid='product-card'
                                        sx={{
                                            height: '100%',
                                            borderRadius: 3,
                                            overflow: 'hidden',
                                            transition: 'all 0.3s ease',
                                            position: 'relative',
                                            '&:hover': {
                                                transform: 'translateY(-4px)',
                                                boxShadow: `0 12px 28px rgba(139,69,19,0.14)`,
                                            },
                                        }}
                                    >
                                        {/* شارات المنتج */}
                                        <Box
                                            sx={{
                                                position: 'absolute',
                                                top: 12,
                                                zIndex: 1,
                                                insetInlineStart: 12,
                                            }}
                                        >
                                            {product.isNew && (
                                                <Chip
                                                    aria-label={t('common.new')}
                                                    title={t('common.new')}
                                                    data-testid='new-chip'
                                                    label={t('common.new')}
                                                    color='success'
                                                    size='small'
                                                    sx={{
                                                        mr: 1,
                                                        fontWeight: 'bold',
                                                    }}
                                                />
                                            )}
                                            {product.sale &&
                                                product.discount && (
                                                    <Chip
                                                        label={`-${product.discount}%`}
                                                        color='error'
                                                        size='small'
                                                        sx={{
                                                            fontWeight: 'bold',
                                                        }}
                                                    />
                                                )}
                                            {product.status &&
                                                product.status !==
                                                    'accepted' && (
                                                    <Chip
                                                        label={t(
                                                            `common.postStatus.${product.status}`,
                                                            {
                                                                defaultValue:
                                                                    product.status ===
                                                                    'pending'
                                                                        ? 'قيد المراجعة'
                                                                        : product.status ===
                                                                            'rejected'
                                                                          ? 'مرفوض'
                                                                          : 'تم البيع',
                                                            },
                                                        )}
                                                        color={
                                                            product.status ===
                                                            'pending'
                                                                ? 'warning'
                                                                : product.status ===
                                                                    'rejected'
                                                                  ? 'error'
                                                                  : 'default'
                                                        }
                                                        size='small'
                                                        sx={{
                                                            fontWeight: 'bold',
                                                            mr: 1,
                                                        }}
                                                    />
                                                )}
                                        </Box>
                                        {product.status === 'rejected' && (
                                            <Box sx={{ px: 2, pb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                                                <Typography variant='body2' color='error' sx={{ flex: 1 }}>
                                                    {product.rejectionReason
                                                        ? `${t('common.rejectionReason', { defaultValue: 'سبب الرفض' })}: ${product.rejectionReason}`
                                                        : t('common.rejectedNoReason', { defaultValue: 'تم رفض الإعلان' })}
                                                </Typography>
                                                <IconButton
                                                    component={Link}
                                                    to={productUrl}
                                                    aria-label={t('common.editAndResubmit', { defaultValue: 'عدّل وأعد الإرسال للمراجعة' })}
                                                    color='primary'
                                                    size='small'
                                                >
                                                    <EditOutlined fontSize='small' />
                                                </IconButton>
                                                <IconButton
                                                    aria-label={t('ads.common.delete', { defaultValue: 'حذف' })}
                                                    color='error'
                                                    size='small'
                                                    onClick={async () => {
                                                        if (!product._id) return;
                                                        await deletePost(product._id);
                                                        setItems((prev) => prev.filter((p) => p._id !== product._id));
                                                    }}
                                                >
                                                    <DeleteOutline fontSize='small' />
                                                </IconButton>
                                            </Box>
                                        )}

                                        {/* صورة المنتج */}
                                        <Box
                                            component={Link}
                                            to={productUrl}
                                            aria-label={product.product_name}
                                            sx={{
                                                position: 'relative',
                                                overflow: 'hidden',
                                                height: { xs: 180, md: 190 },
                                                bgcolor: 'grey.200',
                                                display: 'block',
                                            }}
                                        >
                                            {product.image?.url ? (
                                                <CardMedia
                                                    aria-label={
                                                        product.product_name
                                                    }
                                                    title={product.product_name}
                                                    data-testid='product-image-card-media'
                                                    component='img'
                                                    image={product.image.url}
                                                    alt={`${product.product_name} للبيع في ${user.address?.city} - متجر ${user.name?.first}`}
                                                    loading='lazy'
                                                    sx={{
                                                        height: '100%',
                                                        width: '100%',
                                                        objectFit: 'cover',
                                                        transition:
                                                            'transform 0.5s ease',
                                                        '&:hover': {
                                                            transform:
                                                                'scale(1.05)',
                                                        },
                                                    }}
                                                />
                                            ) : (
                                                <Box
                                                    sx={{
                                                        height: '100%',
                                                        width: '100%',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent:
                                                            'center',
                                                        bgcolor: 'grey.100',
                                                    }}
                                                >
                                                    <Storefront
                                                        sx={{
                                                            fontSize: 48,
                                                            color: 'text.disabled',
                                                        }}
                                                    />
                                                </Box>
                                            )}
                                        </Box>

                                        <CardContent
                                            sx={{ p: { xs: 1.5, md: 2 } }}
                                        >
                                            {/* اسم المنتج */}
                                            <Typography
                                                aria-label={
                                                    product.product_name
                                                }
                                                title={product.product_name}
                                                data-testid='product-name-typography'
                                                variant='subtitle1'
                                                fontWeight='bold'
                                                component={Link}
                                                gutterBottom
                                                to={productUrl}
                                                sx={{
                                                    textDecoration: 'none',
                                                    textOverflow: 'ellipsis',
                                                    display: '-webkit-box',
                                                    WebkitLineClamp: 2,
                                                    WebkitBoxOrient: 'vertical',
                                                    minHeight: 48,
                                                    color: 'inherit',
                                                    '&:hover': {
                                                        color: BRAND_BROWN,
                                                    },
                                                }}
                                            >
                                                {product.product_name}
                                            </Typography>

                                            {/* السعر والتقييم */}
                                            <Box
                                                display='flex'
                                                justifyContent='space-between'
                                                alignItems='center'
                                                mb={2}
                                            >
                                                <Box>
                                                    {product.sale ? (
                                                        <Box>
                                                            <Typography
                                                                aria-label={t(
                                                                    'common.discountedPrice',
                                                                )}
                                                                title={t(
                                                                    'common.discountedPrice',
                                                                )}
                                                                data-testid='discounted-price-typography'
                                                                variant='h6'
                                                                color='error'
                                                                fontWeight='bold'
                                                            >
                                                                {formatPrice(
                                                                    product.price -
                                                                        (product.price *
                                                                            (product.discount ||
                                                                                0)) /
                                                                            100,
                                                                )}
                                                            </Typography>
                                                            <Typography
                                                                aria-label={t(
                                                                    'common.originalPrice',
                                                                )}
                                                                title={t(
                                                                    'common.originalPrice',
                                                                )}
                                                                data-testid='original-price-typography'
                                                                variant='body2'
                                                                color='text.secondary'
                                                                sx={{
                                                                    textDecoration:
                                                                        'line-through',
                                                                }}
                                                            >
                                                                {formatPrice(
                                                                    product.price,
                                                                )}
                                                            </Typography>
                                                        </Box>
                                                    ) : (
                                                        <Typography
                                                            variant='h6'
                                                            fontWeight='bold'
                                                            sx={{
                                                                color: BRAND_BROWN,
                                                            }}
                                                        >
                                                            {formatPrice(
                                                                product.price,
                                                            )}
                                                        </Typography>
                                                    )}
                                                </Box>

                                                <Box
                                                    display='flex'
                                                    alignItems='center'
                                                >
                                                    <Rating
                                                        value={getAverageRating(
                                                            product,
                                                        )}
                                                        precision={1}
                                                        readOnly
                                                        size='small'
                                                        sx={{
                                                            color: BRAND_GOLD,
                                                        }}
                                                    />
                                                </Box>
                                            </Box>

                                            {/* الإعجاب والمشاركة */}
                                            <Stack
                                                direction='row'
                                                spacing={1}
                                                alignItems='center'
                                            >
                                                <Box sx={{ flex: 1 }}>
                                                    <LikeButton
                                                        product={product}
                                                        setProduct={updateProduct(
                                                            product._id,
                                                        )}
                                                    />
                                                </Box>
                                                <IconButton
                                                    aria-label={t(
                                                        'common.share',
                                                        {
                                                            defaultValue:
                                                                'مشاركة الإعلان',
                                                        },
                                                    )}
                                                    title={t(
                                                        'common.share',
                                                        {
                                                            defaultValue:
                                                                'مشاركة الإعلان',
                                                        },
                                                    )}
                                                    size='small'
                                                    onClick={() => {
                                                        const shareUrl = `${window.location.origin}${productUrl}`;
                                                        if (navigator.share) {
                                                            navigator.share({
                                                                title: product.product_name,
                                                                text: `شاهد ${product.product_name} على موقع صفقه`,
                                                                url: shareUrl,
                                                            });
                                                        } else {
                                                            navigator.clipboard.writeText(
                                                                shareUrl,
                                                            );
                                                            showSuccess(
                                                                t(
                                                                    'common.linkCopied',
                                                                ),
                                                            );
                                                        }
                                                    }}
                                                >
                                                    <Share />
                                                </IconButton>
                                            </Stack>
                                        </CardContent>
                                    </Card>
                                </m.div>
                            </Grid>
                        );
                    })}
                </Grid>
            ) : (
                <Box textAlign='center' py={10}>
                    <Storefront
                        sx={{
                            fontSize: 80,
                            color: 'text.secondary',
                            mb: 2,
                        }}
                    />
                    <Typography
                        aria-label={t('common.noProducts')}
                        data-testid='no-products-typography'
                        title={t('common.noProducts')}
                        variant='h6'
                        color='text.secondary'
                        gutterBottom
                    >
                        {t('common.noProducts')}
                    </Typography>
                    <Typography
                        aria-label={t('common.noProductsYet', {
                            defaultValue: `${user.name?.first} لسا ما نشر أي منتج`,
                            name: user.name?.first,
                        })}
                        title={t('common.noProductsYet', {
                            defaultValue: `${user.name?.first} لسا ما نشر أي منتج`,
                            name: user.name?.first,
                        })}
                        variant='body2'
                        color='text.secondary'
                    >
                        {t('common.noProductsYet', { name: user.name?.first })}
                    </Typography>
                </Box>
            )}
        </Box>
    );
};

export default ProductsTab;
