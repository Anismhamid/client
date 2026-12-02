import { FunctionComponent } from 'react';
import {
    alpha,
    Box,
    ButtonBase,
    Container,
    Stack,
    Typography,
    useTheme,
} from '@mui/material';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import AutoAwesomeRoundedIcon from '@mui/icons-material/AutoAwesomeRounded';
import LocalOfferRoundedIcon from '@mui/icons-material/LocalOfferRounded';
import StorefrontRoundedIcon from '@mui/icons-material/StorefrontRounded';
import WorkOutlineRoundedIcon from '@mui/icons-material/WorkOutlineRounded';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { path } from '../../../routes/routes';
import { BRAND } from '../../navbar/theme/brand';

const SERVICES = [
    {
        key: 'marketplace',
        icon: StorefrontRoundedIcon,
        accent: BRAND.gold,
        to: undefined,
    },
    {
        key: 'smartSearch',
        icon: AutoAwesomeRoundedIcon,
        accent: '#5D6FA8',
        to: path.Search,
    },
    {
        key: 'jobs',
        icon: WorkOutlineRoundedIcon,
        accent: '#3E7B6A',
        to: path.jobs,
    },
    {
        key: 'offers',
        icon: LocalOfferRoundedIcon,
        accent: '#C8783C',
        to: path.DiscountsAndOffers,
    },
] as const;

const HomeServices: FunctionComponent = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const theme = useTheme();

    return (
        <Box
            component='section'
            aria-labelledby='home-services-title'
            sx={{
                py: { xs: 4, md: 5 },
                bgcolor: 'background.paper',
                borderBottom: '1px solid',
                borderColor: 'divider',
            }}
        >
            <Container maxWidth='lg' sx={{ px: { xs: 1.5, sm: 3, md: 4 } }}>
                <Stack
                    direction={{ xs: 'column', sm: 'row' }}
                    alignItems={{ xs: 'flex-start', sm: 'flex-end' }}
                    justifyContent='space-between'
                    gap={1}
                    sx={{ mb: 2.5 }}
                >
                    <Box>
                        <Typography
                            variant='overline'
                            sx={{
                                color: BRAND.brown,
                                fontWeight: 800,
                                letterSpacing: '0.08em',
                            }}
                        >
                            {t('homeServices.eyebrow')}
                        </Typography>
                        <Typography
                            id='home-services-title'
                            component='h2'
                            sx={{
                                fontSize: { xs: '1.35rem', md: '1.7rem' },
                                fontWeight: 850,
                                letterSpacing: '-0.025em',
                                lineHeight: 1.2,
                            }}
                        >
                            {t('homeServices.title')}
                        </Typography>
                    </Box>
                    <Typography
                        variant='body2'
                        color='text.secondary'
                        sx={{ maxWidth: 430, lineHeight: 1.7 }}
                    >
                        {t('homeServices.description')}
                    </Typography>
                </Stack>

                <Box
                    sx={{
                        display: 'grid',
                        gridTemplateColumns: {
                            xs: 'repeat(2, minmax(0, 1fr))',
                            md: 'repeat(4, minmax(0, 1fr))',
                        },
                        gap: { xs: 1.25, sm: 1.75 },
                    }}
                >
                    {SERVICES.map(({ key, icon: Icon, accent, to }) => (
                        <ButtonBase
                            key={key}
                            aria-label={t(`homeServices.${key}.title`)}
                            onClick={() => {
                                if (to) {
                                    navigate(to);
                                    return;
                                }
                                document
                                    .getElementById('products-section')
                                    ?.scrollIntoView({ behavior: 'smooth' });
                            }}
                            sx={{
                                display: 'flex',
                                justifyContent: 'flex-start',
                                alignItems: 'flex-start',
                                width: '100%',
                                minHeight: { xs: 130, sm: 140 },
                                p: { xs: 1.5, sm: 2 },
                                gap: 1.5,
                                textAlign: 'start',
                                border: '1px solid',
                                borderColor: alpha(accent, 0.18),
                                borderRadius: '18px',
                                bgcolor: 'background.default',
                                transition:
                                    'transform 180ms ease, border-color 180ms ease, box-shadow 180ms ease',
                                '&:hover': {
                                    transform: 'translateY(-3px)',
                                    borderColor: alpha(accent, 0.5),
                                    boxShadow: `0 14px 30px -20px ${alpha(accent, 0.6)}`,
                                },
                                '&:focus-visible': {
                                    outline: `3px solid ${alpha(accent, 0.55)}`,
                                    outlineOffset: 2,
                                },
                            }}
                        >
                            <Box
                                sx={{
                                    flex: '0 0 42px',
                                    width: 42,
                                    height: 42,
                                    display: 'grid',
                                    placeItems: 'center',
                                    borderRadius: '14px',
                                    color: accent,
                                    bgcolor: alpha(accent, 0.1),
                                }}
                            >
                                <Icon sx={{ fontSize: 22 }} />
                            </Box>
                            <Box sx={{ minWidth: 0, flex: 1 }}>
                                <Stack
                                    direction='row'
                                    alignItems='center'
                                    justifyContent='space-between'
                                    gap={0.5}
                                    sx={{ mb: 0.5 }}
                                >
                                    <Typography
                                        component='h3'
                                        sx={{
                                            fontSize: { xs: '0.88rem', sm: '0.98rem' },
                                            fontWeight: 800,
                                            lineHeight: 1.35,
                                        }}
                                    >
                                        {t(`homeServices.${key}.title`)}
                                    </Typography>
                                    <ArrowForwardRoundedIcon
                                        sx={{
                                            flex: '0 0 auto',
                                            fontSize: 17,
                                            color: alpha(accent, 0.8),
                                            transform:
                                                theme.direction === 'rtl'
                                                    ? 'scaleX(-1)'
                                                    : 'none',
                                        }}
                                    />
                                </Stack>
                                <Typography
                                    variant='caption'
                                    color='text.secondary'
                                    sx={{
                                        display: 'block',
                                        lineHeight: 1.55,
                                        fontSize: { xs: '0.7rem', sm: '0.75rem' },
                                    }}
                                >
                                    {t(`homeServices.${key}.description`)}
                                </Typography>
                            </Box>
                        </ButtonBase>
                    ))}
                </Box>
            </Container>
        </Box>
    );
};

export default HomeServices;
