import {
    alpha,
    Avatar,
    Box,
    Button,
    Card,
    CardContent,
    Chip,
    Dialog,
    Divider,
    Grid,
    IconButton,
    Rating,
    Stack,
    Tooltip,
    Typography,
    useTheme,
} from '@mui/material';
import { m } from 'framer-motion';
import { FunctionComponent, useState } from 'react';
import {
    Share,
    Phone,
    LocationOn,
    Storefront,
    WhatsApp,
    ChatBubble,
    ArrowRight,
    ArrowLeft,
    CalendarMonth,
} from '@mui/icons-material';
import { NavigateFunction } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { User } from '../../../interfaces/chat/usersMessages';
import { Stats } from './types/states';
import { useUser } from '../../../hooks/useUSer';
import RoleType from '../../../interfaces/UserType';
import { showError } from '../../../atoms/toasts/ReactToast';
import { useChatWindow } from '../../../context/ChatWindowContext';
import { formatDate } from '../../../helpers/dateAndPriceFormat';
import { path } from '../../../routes/routes';
import CloseIcon from '@mui/icons-material/Close';

const BRAND_GOLD = 'rgb(184, 135, 11)';
const BRAND_BROWN = 'rgba(139, 69, 19, 0.952)';
const BRAND_GRADIENT = `linear-gradient(135deg, ${BRAND_GOLD} 0%, ${BRAND_BROWN} 100%)`;

interface CustomerProfileHeaderProps {
    handleShareProfile: () => void;
    handleWhatsApp: () => void;
    navigate: NavigateFunction;
    user: User;
    slug: string;
    stats: Stats;
    dir: 'ltr' | 'rtl';
}

const CustomerProfileHeader: FunctionComponent<CustomerProfileHeaderProps> = ({
    handleShareProfile,
    handleWhatsApp,
    navigate,
    user,
    slug,
    stats,
    dir,
}) => {
    const theme = useTheme();
    const { t } = useTranslation();
    const { auth } = useUser();
    const { openChat } = useChatWindow();
    const isRtl = dir === 'rtl';
    const [zoomOpen, setZoomOpen] = useState(false);
    const canZoom = Boolean(user.image?.url);

    const fullName =
        `${user.name?.first || ''} ${user.name?.last || ''}`.trim() ||
        t('unknownUser');

    const handleOpenChat = () => {
        if (!auth?._id) {
            navigate(path.Login);
            return;
        }
        if (!user?._id) {
            showError('لا يمكن فتح المحادثة، المستخدم غير متوفر');
            return;
        }
        openChat(user);
    };

    const isSelf = Boolean(auth?._id && auth._id === user._id);

    return (
        <m.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
        >
            <Card
                elevation={0}
                sx={{
                    mb: 2,
                    borderRadius: 3,
                    overflow: 'hidden',
                    border: `1px solid ${alpha(theme.palette.divider, 0.6)}`,
                    bgcolor: 'background.paper',
                }}
            >
                {/* === غلاف علوي متدرج === */}
                <Box
                    sx={{
                        position: 'relative',
                        height: { xs: 84, md: 108 },
                        background: BRAND_GRADIENT,
                        '&::after': {
                            content: '""',
                            position: 'absolute',
                            inset: 0,
                            background:
                                'radial-gradient(circle at 20% 30%, rgba(255,255,255,0.18), transparent 55%), radial-gradient(circle at 80% 70%, rgba(255,255,255,0.12), transparent 50%)',
                        },
                    }}
                >
                    {/* زر الرجوع فوق الغلاف */}
                    <IconButton
                        onClick={() => navigate(-1)}
                        aria-label={t('common.back')}
                        sx={{
                            position: 'absolute',
                            top: 12,
                            insetInlineStart: 12,
                            zIndex: 2,
                            color: '#fff',
                            bgcolor: alpha('#000', 0.18),
                            backdropFilter: 'blur(6px)',
                            '&:hover': { bgcolor: alpha('#000', 0.32) },
                        }}
                    >
                        {isRtl ? <ArrowRight /> : <ArrowLeft />}
                    </IconButton>

                    {/* زر المشاركة فوق الغلاف */}
                    <Tooltip title={t('common.shareProfile')}>
                        <IconButton
                            onClick={handleShareProfile}
                            aria-label={t('common.shareProfile')}
                            sx={{
                                position: 'absolute',
                                top: 12,
                                insetInlineEnd: 12,
                                zIndex: 2,
                                color: '#fff',
                                bgcolor: alpha('#000', 0.18),
                                backdropFilter: 'blur(6px)',
                                '&:hover': { bgcolor: alpha('#000', 0.32) },
                            }}
                        >
                            <Share fontSize='small' />
                        </IconButton>
                    </Tooltip>
                </Box>

                {/* === جسم الكارد === */}
                <CardContent
                    sx={{
                        px: { xs: 2, md: 3.5 },
                        pb: { xs: 2, md: 2.5 },
                        pt: 0,
                        '&:last-child': { pb: { xs: 2, md: 2.5 } },
                    }}
                >
                    <Grid container spacing={2}>
                        <Grid size={{ xs: 4, md: 'auto' }}>
                            <Box
                                sx={{
                                    display: 'flex',
                                    justifyContent: {
                                        xs: 'center',
                                        md: 'flex-start',
                                    },
                                    mt: { xs: -6, md: -6.5 },
                                }}
                            >
                                <Avatar
                                    src={user.image?.url}
                                    alt={fullName}
                                    onClick={
                                        canZoom
                                            ? () => setZoomOpen(true)
                                            : undefined
                                    }
                                    role={canZoom ? 'button' : undefined}
                                    tabIndex={canZoom ? 0 : undefined}
                                    sx={{
                                        border: `3px solid ${theme.palette.background.paper}`,
                                        width: {                                         xs: 80, md: 112 },
                                        height: {                                         xs: 80, md: 112 },
                                        boxShadow: theme.shadows[4],
                                        background: BRAND_GRADIENT,
                                        fontSize: '1.75rem',
                                        fontWeight: 800,
                                        cursor: canZoom ? 'pointer' : 'default',
                                        transition: 'transform 0.25s ease',
                                        '&:hover': {
                                            transform: canZoom
                                                ? 'scale(1.03)'
                                                : 'none',
                                        },
                                        '&:focus-visible': {
                                            outline: `3px solid ${alpha(BRAND_GOLD, 0.6)}`,
                                            outlineOffset: 3,
                                        },
                                    }}
                                >
                                    {user.name?.first?.charAt(0).toUpperCase()}
                                    {user.name?.last?.charAt(0).toUpperCase()}
                                </Avatar>
                            </Box>
                        </Grid>

                        <Grid
                            size={{ xs: 8, md: 6 }}
                            sx={{ minWidth: 0, flexGrow: 1 }}
                        >
                            <Box
                                sx={{
                                    mt: { xs: 0.5, md: 1.5 },
                                    textAlign: 'start',
                                }}
                            >
                                <Stack
                                    direction='row'
                                    flexWrap='wrap'
                                    alignItems='center'
                                    justifyContent={{
                                        xs: 'flex-start',
                                        md: 'flex-start',
                                    }}
                                    spacing={1}
                                    useFlexGap
                                    sx={{ mb: 0.5 }}
                                >
                                    <Typography
                                        variant='h5'
                                        component='h1'
                                        fontWeight={800}
                                        sx={{
                                            letterSpacing: '-0.5px',
                                            lineHeight: 1.2,
                                            display: '-webkit-box',
                                            WebkitLineClamp: 1,
                                            WebkitBoxOrient: 'vertical',
                                            overflow: 'hidden',
                                        }}
                                    >
                                        {fullName}
                                    </Typography>
                                    {user.role === RoleType.Admin && (
                                        <Chip
                                        data-testid='admin-chip'
                                            label={t('common.admin')}
                                            size='small'
                                            color='warning'
                                            sx={{
                                                fontWeight: 700,
                                                borderRadius: 1.5,
                                            }}
                                        />
                                    )}
                                </Stack>

                                <Stack
                                    direction='row'
                                    alignItems='center'
                                    justifyContent={{
                                        xs: 'flex-start',
                                        md: 'flex-start',
                                    }}
                                    spacing={1}
                                    sx={{
                                        gap: 1,
                                        mb: 1.5,
                                        color: 'text.secondary',
                                    }}
                                >
                                    <Storefront
                                        sx={{
                                            fontSize: 18,
                                            color: BRAND_BROWN,
                                        }}
                                    />
                                    <Typography
                                        variant='body2'
                                        fontWeight={700}
                                        sx={{
                                            color: BRAND_BROWN,
                                            overflowWrap: 'anywhere',
                                        }}
                                    >
                                        {slug}
                                    </Typography>
                                </Stack>

                                {stats.reviewsCount > 0 ? (
                                    <Stack
                                        direction='row'
                                        alignItems='center'
                                        justifyContent={{
                                            xs: 'flex-start',
                                            md: 'flex-start',
                                        }}
                                        spacing={1}
                                        sx={{ mb: 1.5 }}
                                        gap={1}
                                    >
                                        <Rating
                                            dir='ltr'
                                            value={stats.rating || 0}
                                            precision={0.5}
                                            readOnly
                                            size='small'
                                            sx={{ color: BRAND_GOLD }}
                                        />
                                        <Typography
                                            variant='body2'
                                            color='text.secondary'
                                            fontWeight={600}
                                        >
                                            {stats.rating.toFixed(1)}
                                        </Typography>
                                        <Divider
                                            orientation='vertical'
                                            flexItem
                                            sx={{ mx: 0.5 }}
                                        />
                                        <Typography
                                            variant='body2'
                                            color='text.secondary'
                                        >
                                            {t('common.reviewsCount', {
                                                count: stats.reviewsCount,
                                            })}
                                        </Typography>
                                    </Stack>
                                ) : (
                                    <Typography
                                        variant='body2'
                                        color='text.secondary'
                                        sx={{ mb: 1.5 }}
                                    >
                                        {t('common.noRatingsYet', {
                                            defaultValue: 'لا توجد تقييمات بعد',
                                        })}
                                    </Typography>
                                )}

                                {/* معلومات سريعة */}
                                <Stack
                                    direction='row'
                                    flexWrap='wrap'
                                    spacing={1}
                                    useFlexGap
                                    justifyContent={{
                                        xs: 'flex-start',
                                        md: 'flex-start',
                                    }}
                                >
                                    {user.address?.city && (
                                        <Chip
                                        data-testid='city-chip'
                                            icon={
                                                <LocationOn
                                                    style={{ fontSize: 16 }}
                                                />
                                            }
                                            label={user.address.city}
                                            variant='outlined'
                                            size='small'
                                            sx={{
                                                borderRadius: 2,
                                                borderColor: alpha(
                                                    theme.palette.divider,
                                                    0.9,
                                                ),
                                                bgcolor: alpha(
                                                    theme.palette.background
                                                        .default,
                                                    0.4,
                                                ),
                                            }}
                                        />
                                    )}
                                    {user.phone?.phone_1 && (
                                        <Chip
                                            data-testid='phone-chip'
                                            icon={
                                                <Phone
                                                    style={{ fontSize: 16 }}
                                                />
                                            }
                                            label={user.phone.phone_1}
                                            variant='outlined'
                                            size='small'
                                            sx={{
                                                borderRadius: 2,

                                                borderColor: alpha(
                                                    theme.palette.divider,
                                                    0.9,
                                                ),
                                                bgcolor: alpha(
                                                    theme.palette.background
                                                        .default,
                                                    0.4,
                                                ),
                                            }}
                                        />
                                    )}
                                    {user.createdAt && (
                                        <Chip
                                            data-testid='createdAt-chip'
                                            icon={
                                                <CalendarMonth
                                                    style={{ fontSize: 16 }}
                                                />
                                            }
                                            label={`${t('profile.memberSince', {
                                                defaultValue: 'عضو منذ',
                                            })} ${formatDate(user.createdAt)}`}
                                            variant='outlined'
                                            size='small'
                                            sx={{
                                                borderRadius: 2,

                                                borderColor: alpha(
                                                    theme.palette.divider,
                                                    0.9,
                                                ),
                                                bgcolor: alpha(
                                                    theme.palette.background
                                                        .default,
                                                    0.4,
                                                ),
                                            }}
                                        />
                                    )}
                                </Stack>
                            </Box>
                        </Grid>

                        {!isSelf && (
                            <Grid size={{ xs: 12, md: 'auto' }}>
                                <Stack
                                    direction={{ xs: 'row', md: 'column' }}
                                    spacing={1}
                                    sx={{
                                        mt: { xs: 2, md: 2 },
                                        minWidth: { md: 200 },
                                        justifyContent: 'center',
                                    }}
                                >
                                    <Button
                                        variant='contained'
                                        fullWidth
                                        startIcon={<ChatBubble />}
                                        onClick={handleOpenChat}
                                        sx={{
                                            fontWeight: 700,
                                            borderRadius: 2.5,
                                            py: 1.1,
                                            gap: 1,
                                            textTransform: 'none',
                                            background: BRAND_GRADIENT,
                                            boxShadow: `0 6px 16px ${alpha(BRAND_GOLD, 0.25)}`,
                                            '&:hover': {
                                                background: BRAND_GRADIENT,
                                                boxShadow: `0 8px 22px ${alpha(BRAND_GOLD, 0.35)}`,
                                            },
                                        }}
                                    >
                                        {t('common.contactViaPlatform')}
                                    </Button>

                                    {user.phone?.phone_1 && (
                                        <Button
                                            variant='outlined'
                                            fullWidth
                                            color='success'
                                            startIcon={<WhatsApp />}
                                            onClick={handleWhatsApp}
                                            sx={{
                                                fontWeight: 700,
                                                borderRadius: 2.5,
                                                py: 1.1,
                                                gap: 1,
                                                textTransform: 'none',
                                                borderWidth: 1.5,
                                                '&:hover': {
                                                    borderWidth: 1.5,
                                                },
                                            }}
                                        >
                                            {t('common.whatsapp')}
                                        </Button>
                                    )}
                                </Stack>
                            </Grid>
                        )}
                    </Grid>
                </CardContent>
            </Card>
            <Dialog
                open={zoomOpen}
                onClose={() => setZoomOpen(false)}
                maxWidth='md'
                slotProps={{
                    backdrop: {
                        sx: {
                            bgcolor: alpha('#000', 0.85),
                            backdropFilter: 'blur(4px)',
                        },
                    },
                    paper: {
                        sx: {
                            bgcolor: 'transparent',
                            boxShadow: 'none',
                            overflow: 'visible',
                            m: 2,
                        },
                    },
                }}
            >
                <Box sx={{ position: 'relative' }}>
                    <IconButton
                        onClick={() => setZoomOpen(false)}
                        aria-label={t('common.close')}
                        size='small'
                        sx={{
                            position: 'absolute',
                            top: -14,
                            insetInlineEnd: -14,
                            zIndex: 1,
                            color: '#fff',
                            bgcolor: alpha('#000', 0.6),
                            '&:hover': { bgcolor: alpha('#000', 0.85) },
                        }}
                    >
                        <CloseIcon fontSize='small' />
                    </IconButton>

                    <Box
                        component='img'
                        src={user.image?.url}
                        alt={fullName}
                        onClick={() => setZoomOpen(false)}
                        sx={{
                            display: 'block',
                            maxWidth: '100%',
                            maxHeight: '85vh',
                            borderRadius: 3,
                            objectFit: 'contain',
                            bgcolor: 'background.paper',
                            boxShadow: theme.shadows[24],
                            cursor: 'zoom-out',
                        }}
                    />
                </Box>
            </Dialog>
        </m.div>
    );
};

export default CustomerProfileHeader;
