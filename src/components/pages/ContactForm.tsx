import { FunctionComponent, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Box, Button, Paper, TextField, Typography } from '@mui/material';
import { toast } from 'react-toastify';
import axios from 'axios';

const ContactForm: FunctionComponent = () => {
    const { t } = useTranslation();
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [message, setMessage] = useState('');
    const [sending, setSending] = useState(false);

    const submit = async () => {
        setSending(true);
        try {
            await axios.post(
                `${import.meta.env.VITE_API_URL}/contact`,
                { name, email, message },
                { withCredentials: true },
            );
            toast.success(t('pages.contact.form.success'));
            setName('');
            setEmail('');
            setMessage('');
        } catch {
            toast.error(t('pages.contact.form.error'));
        } finally {
            setSending(false);
        }
    };

    return (
        <Paper elevation={3} sx={{ p: 4, mt: 2, borderRadius: 3 }}>
            <Typography variant='h5' fontWeight='bold' gutterBottom>
                {t('pages.contact.form.title')}
            </Typography>
            <Box display='flex' flexDirection='column' gap={2} mt={2}>
                <TextField
                    label={t('pages.contact.form.name')}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    inputProps={{ maxLength: 80 }}
                    required
                />
                <TextField
                    label={t('pages.contact.form.email')}
                    type='email'
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    inputProps={{ maxLength: 254 }}
                    required
                />
                <TextField
                    label={t('pages.contact.form.message')}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    inputProps={{ maxLength: 3000 }}
                    multiline
                    minRows={4}
                    required
                />
                <Button
                    variant='contained'
                    size='large'
                    disabled={
                        sending ||
                        name.trim().length < 2 ||
                        !email.includes('@') ||
                        message.trim().length < 10
                    }
                    onClick={submit}
                >
                    {t('pages.contact.form.send')}
                </Button>
            </Box>
        </Paper>
    );
};

export default ContactForm;
