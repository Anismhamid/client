import { useEffect, useMemo, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
    Box, Button, Chip, Fab, IconButton, Paper, Stack, TextField, Typography,
} from '@mui/material';
import SupportAgentIcon from '@mui/icons-material/SupportAgent';
import CloseIcon from '@mui/icons-material/Close';
import SendIcon from '@mui/icons-material/Send';

type Lang = 'ar' | 'he' | 'en';
interface Faq { id: string; q: Record<Lang, string>; a: Record<Lang, string>; keywords: string; link?: string; linkLabel?: Record<Lang, string>; }

const FAQS: Faq[] = [
    {
        id: 'publish',
        q: { ar: 'كيف أنشر إعلان؟', he: 'איך מפרסמים מודעה?', en: 'How do I post an ad?' },
        a: {
            ar: 'سجّل دخولك، أكّد بريدك أو بريد الاسترداد، واضغط زر النشر. حط صورة واضحة وسعر وعنوان، والإعلان بيروح لمراجعة سريعة قبل ما يظهر. النشر مجاني دائماً.',
            he: 'התחברו, אשרו את האימייל או אימייל השחזור, ולחצו על פרסום. הוסיפו תמונה ברורה, מחיר וכותרת — המודעה עוברת בדיקה קצרה לפני הופעתה. הפרסום תמיד חינם.',
            en: 'Sign in, verify your email or recovery email, and tap Post. Add a clear photo, price and title — the ad goes through a quick review before it appears. Posting is always free.',
        },
        keywords: 'نشر انشر إعلان اعلان بيع publish post ad פרסום מודעה',
        link: '/guide', linkLabel: { ar: 'افتح الدليل', he: 'למדריך', en: 'Open the guide' },
    },
    {
        id: 'google-recovery',
        q: { ar: 'كيف أربط Google للاسترداد؟', he: 'איך מחברים Google לשחזור?', en: 'How do I link Google for recovery?' },
        a: {
            ar: 'من الإعدادات ← ربط حساب Google، اختر حسابك الشخصي وبيتربط فوراً بدون كلمة سر. بريد Google بيصير بريد استرداد مؤكد لحسابك — للاسترداد فقط، ومش وسيلة دخول.',
            he: 'מההגדרות ← חיבור Google, בחרו את החשבון האישי והוא מתחבר מיד בלי סיסמה. האימייל של Google הופך לאימייל שחזור מאושר — לשחזור בלבד, לא לכניסה.',
            en: 'In Settings → Link Google, pick your personal account and it links instantly with no password. Your Google email becomes a verified recovery email — for recovery only, not for sign-in.',
        },
        keywords: 'google جوجل ربط استرداد recovery שחזור',
        link: '/profile?tab=settings', linkLabel: { ar: 'الإعدادات', he: 'הגדרות', en: 'Settings' },
    },
    {
        id: 'recovery-email',
        q: { ar: 'شو بريد الاسترداد وليش مهم؟', he: 'מהו אימייל שחזור ולמה הוא חשוב?', en: 'What is a recovery email?' },
        a: {
            ar: 'بريد إضافي حقيقي بيوصلك، بنبعت عليه رابط استعادة كلمة السر إذا نسيتها. لازم يكون مؤكد، وبريد الاسترداد المؤكد بيكفي كمان حتى تقدر تنشر إعلانات.',
            he: 'אימייל נוסף אמיתי שמגיע אליכם, אליו נשלח קישור שחזור הסיסמה. הוא חייב להיות מאושר, ואימייל שחזור מאושר גם מספיק כדי לפרסם מודעות.',
            en: 'An extra real email you can access — password-reset links go there. It must be verified, and a verified recovery email is also enough to post ads.',
        },
        keywords: 'استرداد بريد ايميل نسيت كلمة سر recovery email password',
        link: '/profile?tab=settings', linkLabel: { ar: 'الإعدادات', he: 'הגדרות', en: 'Settings' },
    },
    {
        id: 'promotion',
        q: { ar: 'الترويج المجاني للجدد؟', he: 'קידום חינם לחדשים?', en: 'Free promotion for new users?' },
        a: {
            ar: 'الترويج المموّل خدمة مدفوعة بالأصل، بس شغالة مجاناً للمشتركين الجدد بفترة الإطلاق: إعلانك الجديد بيظهر بقسم الإعلانات المميزة بالصفحة الرئيسية قدام كل الزوار. استغلها قبل ما تصير مدفوعة!',
            he: 'קידום ממומן הוא שירות בתשלום, אבל חינם למצטרפים חדשים בתקופת ההשקה: המודעה החדשה שלכם מופיעה במדור המודעות המובלטות בעמוד הבית מול כל המבקרים.',
            en: 'Paid promotion is normally a paid service, but it is free for new subscribers during launch: your new ad appears in the featured section on the homepage in front of all visitors.',
        },
        keywords: 'ترويج ممول مميز مجاني promotion featured קידום',
        link: '/', linkLabel: { ar: 'الصفحة الرئيسية', he: 'עמוד הבית', en: 'Homepage' },
    },
    {
        id: 'safety',
        q: { ar: 'كيف أبيع وأشتري بأمان؟', he: 'איך קונים ומוכרים בבטחה?', en: 'How do I buy and sell safely?' },
        a: {
            ar: 'قابل الطرف الثاني بمكان عام، افحص المنتج قبل الدفع، وما تحوّل مصاري مقدماً لحدا ما بتعرفه. صفقة ما بتستلم ثمن البضاعة — التعامل مباشر بينك وبين الطرف الثاني.',
            he: 'היפגשו במקום ציבורי, בדקו את המוצר לפני תשלום, ואל תעבירו כסף מראש למי שאינכם מכירים. צפקה לא מקבלת את תמורת הסחורה — העסקה ישירה ביניכם.',
            en: 'Meet in a public place, inspect the item before paying, and never transfer money in advance to someone you do not know. Safqa does not receive the price — the deal is directly between you two.',
        },
        keywords: 'أمان امان سلامة نصب احتيال safety scam בטיחות',
        link: '/guide', linkLabel: { ar: 'نصائح الأمان بالدليل', he: 'טיפי בטיחות במדריך', en: 'Safety tips in the guide' },
    },
    {
        id: 'contact-seller',
        q: { ar: 'كيف أتواصل مع البائع؟', he: 'איך יוצרים קשר עם המוכר?', en: 'How do I contact the seller?' },
        a: {
            ar: 'افتح صفحة الإعلان واضغط زر المحادثة أو واتساب إذا ظاهر. التواصل مباشر مع البائع بدون وسيط.',
            he: 'פתחו את עמוד המודעה ולחצו על כפתור הצ׳אט או הוואטסאפ אם מופיע. הקשר ישיר עם המוכר, בלי מתווך.',
            en: 'Open the ad page and tap the chat or WhatsApp button if shown. Contact is direct with the seller, no middleman.',
        },
        keywords: 'تواصل بائع محادثة واتساب contact seller chat מוכר',
        link: '/search', linkLabel: { ar: 'تصفح الإعلانات', he: 'למודעות', en: 'Browse ads' },
    },
    {
        id: 'report',
        q: { ar: 'كيف أبلّغ عن إعلان مخالف؟', he: 'איך מדווחים על מודעה?', en: 'How do I report an ad?' },
        a: {
            ar: 'من صفحة الإعلان اضغط زر الإبلاغ واختر السبب. البلاغات بتتراجع، وصاحب المحتوى بينبلّغ وبيقدر يستأنف.',
            he: 'מעמוד המודעה לחצו על כפתור הדיווח ובחרו סיבה. הדיווחים נבדקים, ובעל התוכן מקבל הודעה ויכול לערער.',
            en: 'On the ad page tap Report and choose a reason. Reports are reviewed, and the content owner is notified and can appeal.',
        },
        keywords: 'بلاغ ابلاغ مخالف report דיווח',
        link: '/contact', linkLabel: { ar: 'تواصل معنا', he: 'צור קשר', en: 'Contact us' },
    },
    {
        id: 'guide',
        q: { ar: 'وين دليل الاستخدام؟', he: 'איפה המדריך?', en: 'Where is the guide?' },
        a: {
            ar: 'الدليل بيشرح النشر والشراء والأمان خطوة بخطوة — دقيقتين وبتكون جاهز.',
            he: 'המדריך מסביר פרסום, קנייה ובטיחות צעד אחר צעד — שתי דקות ואתם מוכנים.',
            en: 'The guide explains posting, buying and safety step by step — two minutes and you are ready.',
        },
        keywords: 'دليل guide מדריך مساعدة help',
        link: '/guide', linkLabel: { ar: 'افتح الدليل', he: 'למדריך', en: 'Open the guide' },
    },
];

const UI: Record<Lang, { title: string; hello: string; placeholder: string; noAnswer: string; contact: string }> = {
    ar: { title: 'مساعد صفقة', hello: 'أهلاً فيك بصفقة 👋 أنا مرشدك هون. اختر سؤال أو اكتب كلمة:', placeholder: 'اكتب سؤالك…', noAnswer: 'ما عندي جواب جاهز لهاد السؤال. جرّب كلمة ثانية، أو شوف الدليل، أو تواصل معنا:', contact: 'تواصل معنا' },
    he: { title: 'עוזר צפקה', hello: 'ברוכים הבאים לצפקה 👋 אני המדריך שלכם כאן. בחרו שאלה או כתבו מילה:', placeholder: 'כתבו שאלה…', noAnswer: 'אין לי תשובה מוכנה לשאלה זו. נסו מילה אחרת, את המדריך, או צרו קשר:', contact: 'צור קשר' },
    en: { title: 'Safqa Assistant', hello: 'Welcome to Safqa 👋 I am your guide here. Pick a question or type a word:', placeholder: 'Type your question…', noAnswer: 'I do not have a ready answer for that. Try another word, the guide, or contact us:', contact: 'Contact us' },
};

interface Msg { from: 'bot' | 'user'; text: string; link?: string; linkLabel?: string; }

export default function SafqaAssistant() {
    const { i18n } = useTranslation();
    const lang: Lang = i18n.language?.startsWith('he') ? 'he' : i18n.language?.startsWith('en') ? 'en' : 'ar';
    const ui = UI[lang];
    const [open, setOpen] = useState(false);
    const [input, setInput] = useState('');
    const [msgs, setMsgs] = useState<Msg[]>([]);
    const [overlayOpen, setOverlayOpen] = useState(false);
    const dir = lang === 'en' ? 'ltr' : 'rtl';

    // Hide the floating assistant while any sheet / drawer / dialog /
    // menu is open (all render as an MUI Modal), so it never covers
    // clickable content inside them — e.g. the categories sheet.
    useEffect(() => {
        let raf = 0;
        const check = () => {
            raf = 0;
            const found = Boolean(
                document.querySelector('.MuiModal-root:not(.MuiModal-hidden)'),
            );
            setOverlayOpen(found);
            if (found) setOpen(false);
        };
        const schedule = () => {
            if (!raf) raf = requestAnimationFrame(check);
        };
        check();
        const observer = new MutationObserver(schedule);
        observer.observe(document.body, {
            childList: true,
            subtree: true,
            attributes: true,
            attributeFilter: ['class'],
        });
        return () => {
            observer.disconnect();
            if (raf) cancelAnimationFrame(raf);
        };
    }, []);

    const answer = (faq: Faq) => {
        setMsgs((m) => [...m,
            { from: 'user', text: faq.q[lang] },
            { from: 'bot', text: faq.a[lang], link: faq.link, linkLabel: faq.linkLabel?.[lang] },
        ]);
    };

    const ask = () => {
        const text = input.trim();
        if (!text) return;
        setInput('');
        const words = text.toLowerCase().split(/\s+/).filter((w) => w.length > 2);
        let best: Faq | undefined; let bestScore = 0;
        for (const faq of FAQS) {
            const hay = `${faq.q.ar} ${faq.q.he} ${faq.q.en} ${faq.keywords}`.toLowerCase();
            const score = words.filter((w) => hay.includes(w)).length;
            if (score > bestScore) { bestScore = score; best = faq; }
        }
        if (best && bestScore > 0) {
            setMsgs((m) => [...m,
                { from: 'user', text },
                { from: 'bot', text: best!.a[lang], link: best!.link, linkLabel: best!.linkLabel?.[lang] },
            ]);
        } else {
            setMsgs((m) => [...m,
                { from: 'user', text },
                { from: 'bot', text: ui.noAnswer, link: '/contact', linkLabel: ui.contact },
            ]);
        }
    };

    const shown = useMemo(() => msgs, [msgs]);

    if (overlayOpen) return null;

    return (
        // zIndex stays below MUI drawers (1200) and the mobile bottom
        // bar (1200) as a second guard against covering overlays.
        <Box sx={{ position: 'fixed', bottom: { xs: 'calc(76px + env(safe-area-inset-bottom))', md: 24 }, insetInlineEnd: 16, zIndex: 1190 }} dir={dir}>
            {open && (
                <Paper elevation={8} sx={{ width: { xs: 'calc(100vw - 32px)', sm: 360 }, maxWidth: 360, mb: 1.5, borderRadius: 3, overflow: 'hidden', display: 'flex', flexDirection: 'column', maxHeight: '70vh' }}>
                    <Stack direction='row' alignItems='center' justifyContent='space-between' sx={{ px: 2, py: 1.25, background: 'linear-gradient(135deg,#b7791f,#d99a2b)', color: '#fff' }}>
                        <Typography fontWeight={700}>{ui.title}</Typography>
                        <IconButton size='small' onClick={() => setOpen(false)} sx={{ color: '#fff' }} aria-label='close'>
                            <CloseIcon />
                        </IconButton>
                    </Stack>
                    <Box sx={{ p: 2, overflowY: 'auto' }}>
                        <Typography variant='body2' sx={{ mb: 1.5 }}>{ui.hello}</Typography>
                        <Stack direction='row' flexWrap='wrap' gap={0.75} sx={{ mb: 1.5 }}>
                            {FAQS.map((f) => (
                                <Chip key={f.id} label={f.q[lang]} onClick={() => answer(f)} clickable size='small' variant='outlined' />
                            ))}
                        </Stack>
                        <Stack spacing={1}>
                            {shown.map((m, i) => (
                                <Box key={i} sx={{ alignSelf: m.from === 'user' ? 'flex-end' : 'flex-start', maxWidth: '90%', bgcolor: m.from === 'user' ? 'primary.main' : 'action.hover', color: m.from === 'user' ? 'primary.contrastText' : 'text.primary', borderRadius: 2, px: 1.5, py: 1 }}>
                                    <Typography variant='body2'>{m.text}</Typography>
                                    {m.link && (
                                        <Button component={RouterLink} to={m.link} size='small' sx={{ mt: 0.5, p: 0, minWidth: 0, textTransform: 'none' }}>
                                            {m.linkLabel}
                                        </Button>
                                    )}
                                </Box>
                            ))}
                        </Stack>
                    </Box>
                    <Stack direction='row' spacing={1} sx={{ p: 1.5, borderTop: '1px solid', borderColor: 'divider' }}>
                        <TextField size='small' fullWidth value={input} placeholder={ui.placeholder}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => { if (e.key === 'Enter') ask(); }} />
                        <IconButton color='primary' onClick={ask} aria-label='send'><SendIcon /></IconButton>
                    </Stack>
                </Paper>
            )}
            <Fab color='primary' onClick={() => setOpen((o) => !o)} aria-label={ui.title}
                sx={{ background: 'linear-gradient(135deg,#b7791f,#d99a2b)' }}>
                <SupportAgentIcon />
            </Fab>
        </Box>
    );
}
