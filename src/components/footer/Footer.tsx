import { APP_VERSION } from '../../version';
import { FunctionComponent } from 'react';
import {
    Box,
    Grid,
    Typography,
    Link as MuiLink,
    Container,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import { generatePath, Link as RouterLink } from 'react-router-dom';
import { useUser } from '../../hooks/useUSer';
import { path } from '../../routes/routes';

const Footer: FunctionComponent = () => {
    const { t } = useTranslation();
    const { auth } = useUser();

    const quickLinks = [
        { label: t('footer.myAccount'), href: '/profile' },
        ...(auth?.slug
            ? [
                  {
                      label: t('footer.myListings'),
                      href: generatePath(path.CustomerProfile, {
                          slug: auth.slug,
                      }),
                  },
              ]
            : []),
        { label: t('footer.postListing'), href: '/' },
    ];

    const socialLinks = [
        {
            label: 'Facebook',
            href: 'https://www.facebook.com/anis.mhamid.2025/',
        },
        { label: 'Instagram', href: 'https://instagram.com' },
        { label: 'TikTok', href: 'https://www.tiktok.com' },
    ];

    return (
        <Box
            component='footer'
            sx={{
                borderTop: '1px solid',
                borderColor: 'divider',
                background:
                    'linear-gradient(180deg, rgba(184,134,11,0.08) 0%, rgba(139,69,19,0.05) 100%)',
                backgroundColor: 'background.paper',
                borderStartStartRadius: { xs: 24, md: 32 },
                borderStartEndRadius: { xs: 24, md: 32 },
                boxShadow: '0 -18px 45px -34px rgba(92,58,18,0.45)',
                mt: 'auto',
                pt: { xs: 4, md: 6 },
                pb: { xs: 3, md: 2 },
            }}
        >
            <Container maxWidth='lg'>
                <Grid container spacing={4}>
                    {/* Quick Links */}
                    <Grid size={{ xs: 12, md: 4 }}>
                        <Typography
                            variant='h6'
                            gutterBottom
                            color='primary.main'
                            fontWeight={800}
                        >
                            {t('footer.quickLinks')}
                        </Typography>
                        <Box display='flex' flexDirection='column' gap={1.5}>
                            <MuiLink
                                key={t('footer.marketplace')}
                                component={RouterLink}
                                to={'/'}
                                underline='hover'
                                color='text.secondary'
                                sx={{
                                    fontSize: '0.95rem',
                                    minHeight: 44,
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    transition: 'color 0.2s',
                                    '&:hover': {
                                        color: 'primary.main',
                                    },
                                }}
                            >
                                {t('footer.marketplace')}
                            </MuiLink>
                            {[
                                { label: t('guide.nav'), href: path.Guide },
                                { label: t('ideas.nav.nearby'), href: path.Nearby },
                                { label: t('ideas.nav.wanted'), href: path.Wanted },
                                { label: t('guide.discounts'), href: path.DiscountsAndOffers },
                            ].map((link) => (
                                <MuiLink
                                    key={link.href}
                                    component={RouterLink}
                                    to={link.href}
                                    underline='hover'
                                    color='text.secondary'
                                    sx={{
                                        fontSize: '0.95rem',
                                        minHeight: 44,
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        fontWeight: 700,
                                        transition: 'color 0.2s',
                                        '&:hover': { color: 'primary.main' },
                                    }}
                                >
                                    {link.label}
                                </MuiLink>
                            ))}
                            {auth?.slug &&
                                quickLinks.map((link, idx) => (
                                    <MuiLink
                                        key={idx}
                                        component={RouterLink}
                                        to={link.href}
                                        underline='hover'
                                        color='text.secondary'
                                        sx={{
                                            fontSize: '0.95rem',
                                    minHeight: 44,
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                            transition: 'color 0.2s',
                                            '&:hover': {
                                                color: 'primary.main',
                                            },
                                        }}
                                    >
                                        {link.label}
                                    </MuiLink>
                                ))}
                        </Box>
                    </Grid>

                    {/* {label: t("footer.marketplace"), href: "/"}, */}

                    {/* About / Info */}
                    <Grid size={{ xs: 12, md: 5 }}>
                        <Typography
                            variant='h6'
                            gutterBottom
                            color='primary.main'
                            fontWeight={800}
                        >
                            {t('footer.siteName')}
                        </Typography>
                        <Typography
                            variant='body2'
                            color='text.secondary'
                            paragraph
                            sx={{ lineHeight: 1.7 }}
                        >
                            {t('footer.descriptionC2C')}
                        </Typography>
                        <Box mt={2}>
                            <Typography
                                variant='body2'
                                color='text.secondary'
                                gutterBottom
                            >
                                {t('footer.contact')}:
                                <MuiLink
                                    href='mailto:anesmhamed1@gmail.com'
                                    color='text.secondary'
                                    sx={{ ml: 1, textDecoration: 'none' }}
                                >
                                    anesmhamed1@gmail.com
                                </MuiLink>
                            </Typography>
                            <Typography variant='body2' color='text.secondary'>
                                {t('footer.phone')}:
                                <MuiLink
                                    href='tel:+972538316915'
                                    color='primary.main'
                                    sx={{ ml: 1, textDecoration: 'none' }}
                                >
                                    0538346915
                                </MuiLink>
                            </Typography>
                        </Box>
                    </Grid>

                    {/* Social Media */}
                    <Grid size={{ xs: 12, md: 3 }}>
                        <Typography
                            variant='h6'
                            gutterBottom
                            color='primary.main'
                            fontWeight={800}
                        >
                            {t('footer.followUs')}
                        </Typography>
                        <Box display='flex' flexDirection='column' gap={1.5}>
                            {socialLinks.map((social, idx) => (
                                <MuiLink
                                    key={idx}
                                    href={social.href}
                                    target='_blank'
                                    rel='noopener noreferrer'
                                    color='text.secondary'
                                    underline='hover'
                                    sx={{
                                        fontSize: '0.95rem',
                                    minHeight: 44,
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                        transition: 'color 0.2s',
                                        '&:hover': {
                                            color: 'primary.main',
                                        },
                                    }}
                                >
                                    {social.label}
                                </MuiLink>
                            ))}
                        </Box>
                    </Grid>
                </Grid>

                {/* Footer Bottom */}
                <Box
                    mt={5}
                    pt={3}
                    borderTop={1}
                    borderColor='divider'
                    textAlign='center'
                >
                    <Typography variant='body2' color='text.secondary'>
                        © {new Date().getFullYear()} {t('footer.siteName')} -{' '}
                        {t('allRightsReserved')}
                    </Typography>
                    <Typography
                        variant='caption'
                        color='text.disabled'
                        display='block'
                        mt={1}
                    >
                        {t('footer.version', { version: APP_VERSION })}
                    </Typography>
                </Box>
            </Container>
        </Box>
    );
};

export default Footer;
