import { FunctionComponent } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Box,
    Button,
    Card,
    Grid,
    Paper,
    Stack,
    Typography,
    alpha,
} from '@mui/material';
import {
    CalendarMonth,
    ChatBubbleOutline,
    LocationOn,
    Storefront,
} from '@mui/icons-material';
import { useTranslation } from 'react-i18next';

import { User } from '../../../../interfaces/chat/usersMessages';
import { useUser } from '../../../../hooks/useUSer';
import { useChatWindow } from '../../../../context/ChatWindowContext';
import { formatDate } from '../../../../helpers/dateAndPriceFormat';
import { path } from '../../../../routes/routes';

interface ContactInfoTabProps {
    user: User;
}

const ContactInfoTab: FunctionComponent<ContactInfoTabProps> = ({ user }) => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { auth } = useUser();
    const { openChat } = useChatWindow();
    const isSelf = Boolean(auth?._id && auth._id === user._id);

    const handleContact = () => {
        if (!auth?._id) {
            navigate(path.Login);
            return;
        }

        openChat(user);
    };

    return (
        <Box sx={{ px: { xs: 2, md: 4 } }}>
            <Card
                elevation={0}
                sx={{
                    p: { xs: 2.5, md: 3.5 },
                    borderRadius: 3,
                    border: (theme) => `1px solid ${theme.palette.divider}`,
                }}
            >
                <Stack
                    direction={{ xs: 'column', sm: 'row' }}
                    alignItems={{ xs: 'stretch', sm: 'center' }}
                    justifyContent='space-between'
                    gap={2}
                >
                    <Box sx={{ minWidth: 0 }}>
                        <Typography
                            variant='h6'
                            component='h2'
                            fontWeight={800}
                            gutterBottom
                        >
                            {t('common.contact')}
                        </Typography>
                        <Typography variant='body2' color='text.secondary'>
                            {t('profile.contactHint')}
                        </Typography>
                    </Box>
                    {!isSelf && (
                        <Button
                            variant='contained'
                            startIcon={<ChatBubbleOutline />}
                            onClick={handleContact}
                            sx={{
                                flexShrink: 0,
                                textTransform: 'none',
                                fontWeight: 700,
                                borderRadius: 2.5,
                            }}
                        >
                            {t('common.contactViaPlatform')}
                        </Button>
                    )}
                </Stack>

                <Grid container spacing={1.5} sx={{ mt: 1 }}>
                    {user.createdAt && (
                        <Grid size={{ xs: 12, sm: 6 }}>
                            <Paper
                                elevation={0}
                                sx={{
                                    p: 2,
                                    height: '100%',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 1.5,
                                    borderRadius: 2.5,
                                    bgcolor: (theme) =>
                                        alpha(theme.palette.primary.main, 0.045),
                                }}
                            >
                                <CalendarMonth color='primary' />
                                <Box>
                                    <Typography
                                        variant='caption'
                                        color='text.secondary'
                                    >
                                        {t('profile.memberSince')}
                                    </Typography>
                                    <Typography variant='body2' fontWeight={700}>
                                        {formatDate(user.createdAt)}
                                    </Typography>
                                </Box>
                            </Paper>
                        </Grid>
                    )}
                    {user.address?.city && (
                        <Grid size={{ xs: 12, sm: 6 }}>
                            <Paper
                                elevation={0}
                                sx={{
                                    p: 2,
                                    height: '100%',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 1.5,
                                    borderRadius: 2.5,
                                    bgcolor: (theme) =>
                                        alpha(theme.palette.primary.main, 0.045),
                                }}
                            >
                                <LocationOn color='primary' />
                                <Box>
                                    <Typography
                                        variant='caption'
                                        color='text.secondary'
                                    >
                                        {t(
                                            'modals.updateProductModal.location',
                                        )}
                                    </Typography>
                                    <Typography variant='body2' fontWeight={700}>
                                        {user.address.city}
                                    </Typography>
                                </Box>
                            </Paper>
                        </Grid>
                    )}
                    {!user.createdAt && !user.address?.city && (
                        <Grid size={{ xs: 12 }}>
                            <Paper
                                elevation={0}
                                sx={{
                                    p: 2,
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 1.5,
                                    borderRadius: 2.5,
                                    bgcolor: (theme) =>
                                        alpha(theme.palette.primary.main, 0.045),
                                }}
                            >
                                <Storefront color='primary' />
                                <Typography variant='body2' fontWeight={700}>
                                    {user.name?.first} {user.name?.last}
                                    {user.slug ? ` · @${user.slug}` : ''}
                                </Typography>
                            </Paper>
                        </Grid>
                    )}
                </Grid>
            </Card>
        </Box>
    );
};

export default ContactInfoTab;
