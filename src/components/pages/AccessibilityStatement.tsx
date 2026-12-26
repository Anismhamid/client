import { FunctionComponent } from 'react';
import { Box, Container, Paper, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import handleRTL from '../../locales/handleRTL';

const CONTENT = {
    ar: {
        title: 'بيان إمكانية الوصول',
        paragraphs: [
            'نعمل على جعل موقع صفقة متاحاً لجميع المستخدمين، بمن فيهم الأشخاص ذوو الإعاقة، وفق متطلبات إمكانية الوصول المعمول بها في إسرائيل ومعيار WCAG 2.1 بمستوى AA قدر الإمكان.',
            'تشمل جهودنا: التنقل بلوحة المفاتيح، نصوصاً بديلة للصور، تباين ألوان واضحاً، عناوين منظمة لقارئات الشاشة، ودعم العربية والعبرية والإنجليزية مع اتجاهات RTL/LTR.',
            'إذا واجهت صعوبة في استخدام أي جزء من الموقع أو احتجت محتوى بصيغة بديلة، تواصل معنا عبر صفحة الاتصال وسنعمل على مساعدتك ومعالجة المشكلة.',
            'آخر تحديث: ديسمبر 2026.',
        ],
    },
    he: {
        title: 'הצהרת נגישות',
        paragraphs: [
            'אנו פועלים להנגיש את אתר ספקה לכל המשתמשים, לרבות אנשים עם מוגבלות, בהתאם לדרישות הנגישות בישראל ולתקן WCAG 2.1 ברמה AA ככל האפשר.',
            'המאמצים כוללים ניווט במקלדת, טקסט חלופי לתמונות, ניגודיות צבעים ברורה, כותרות מסודרות לקוראי מסך ותמיכה בערבית, עברית ואנגלית.',
            'אם נתקלתם בקושי בשימוש באתר או שאתם זקוקים לתוכן בפורמט חלופי, פנו אלינו דרך עמוד יצירת הקשר ונטפל בפנייה.',
            'עדכון אחרון: דצמבר 2026.',
        ],
    },
    en: {
        title: 'Accessibility Statement',
        paragraphs: [
            'We work to make Safqa accessible to all users, including people with disabilities, in line with Israeli accessibility requirements and WCAG 2.1 level AA as far as possible.',
            'Our efforts include keyboard navigation, image alt text, clear color contrast, structured headings for screen readers, and Arabic, Hebrew, and English with RTL/LTR support.',
            'If you have difficulty using any part of the site or need content in an alternative format, contact us through the contact page and we will help.',
            'Last updated: December 2026.',
        ],
    },
} as const;

const AccessibilityStatement: FunctionComponent = () => {
    const { i18n } = useTranslation();
    const dire = handleRTL();
    const lang = (['ar', 'he', 'en'].includes(i18n.language)
        ? i18n.language
        : 'ar') as keyof typeof CONTENT;
    const content = CONTENT[lang];

    return (
        <>
            <title>{`${content.title} | صفقة`}</title>
            <Container dir={dire} maxWidth='md' sx={{ py: 6 }}>
                <Paper elevation={0} sx={{ p: { xs: 3, md: 5 }, borderRadius: 3 }}>
                    <Typography variant='h4' fontWeight={800} mb={3}>
                        {content.title}
                    </Typography>
                    <Box component='div'>
                        {content.paragraphs.map((paragraph) => (
                            <Typography
                                key={paragraph}
                                color='text.secondary'
                                paragraph
                                sx={{ lineHeight: 1.9 }}
                            >
                                {paragraph}
                            </Typography>
                        ))}
                    </Box>
                </Paper>
            </Container>
        </>
    );
};

export default AccessibilityStatement;
