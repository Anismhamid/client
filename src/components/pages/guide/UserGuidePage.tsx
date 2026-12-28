import { FunctionComponent, ReactNode, useMemo, useState } from 'react';
import {
    Accordion,
    AccordionDetails,
    AccordionSummary,
    Box,
    Button,
    Card,
    CardContent,
    Chip,
    Container,
    Grid,
    InputAdornment,
    Stack,
    TextField,
    Typography,
    alpha,
    useTheme,
} from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import SearchIcon from '@mui/icons-material/Search';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import CampaignIcon from '@mui/icons-material/Campaign';
import CategoryIcon from '@mui/icons-material/Category';
import ChatBubbleIcon from '@mui/icons-material/ChatBubble';
import FavoriteIcon from '@mui/icons-material/Favorite';
import WorkOutlineIcon from '@mui/icons-material/WorkOutline';
import PlaceIcon from '@mui/icons-material/Place';
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import PriceCheckIcon from '@mui/icons-material/PriceCheck';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import LocalOfferIcon from '@mui/icons-material/LocalOffer';
import StarIcon from '@mui/icons-material/Star';
import StorefrontIcon from '@mui/icons-material/Storefront';
import ArticleIcon from '@mui/icons-material/Article';
import ShieldIcon from '@mui/icons-material/Shield';
import PersonIcon from '@mui/icons-material/Person';
import PhoneAndroidIcon from '@mui/icons-material/PhoneAndroid';
import AddCircleIcon from '@mui/icons-material/AddCircle';
import ShoppingBagIcon from '@mui/icons-material/ShoppingBag';
import SellIcon from '@mui/icons-material/Sell';
import { path } from '../../../routes/routes';

type Lang = 'ar' | 'en' | 'he';
type Group = 'all' | 'buy' | 'sell' | 'tools' | 'account';
type L = Record<Lang, string>;

interface Feature {
    id: string;
    group: Exclude<Group, 'all'>;
    icon: ReactNode;
    title: L;
    desc: L;
    steps: Record<Lang, string[]>;
    to: string;
    cta: L;
    badge?: L;
}

const GOLD = '#B8860B';
const BROWN = '#3c3a38';
const GRADIENT = 'linear-gradient(135deg,#B8860B 0%,#8B4513 100%)';

const ui: Record<string, L> = {
    badge: { ar: 'دليل صفقة للمستخدمين', en: 'Safqa user guide', he: 'מדריך המשתמש של ספקה' },
    title: { ar: 'كل ما في صفقة، واضح أمامك', en: 'Everything on Safqa, clearly explained', he: 'כל מה שיש בספקה, מוסבר בבירור' },
    subtitle: {
        ar: 'النشر مجاني 100%. سجّل حسابك لتتحكم ببوستاتك وتتواصل مع المشترين والبائعين عن طريق صفقة، واكتشف كل الميزات الموجودة فعليًا في الموقع.',
        en: 'Posting is 100% free. Register to control your posts and contact buyers and sellers through Safqa, and discover every feature actually available on the site.',
        he: 'הפרסום חינמי 100%. הירשמו כדי לשלוט במודעות שלכם וליצור קשר עם קונים ומוכרים דרך ספקה, וגלו את כל התכונות הזמינות באתר.',
    },
    search: { ar: 'ابحث في الدليل… مثال: تنبيهات، خريطة، بيع', en: 'Search the guide… e.g. alerts, map, sell', he: 'חפשו במדריך… למשל התראות, מפה, מכירה' },
    noResults: { ar: 'لا توجد نتيجة مطابقة. جرّب كلمة أخرى أو اعرض الكل.', en: 'No matching result. Try another word or show all.', he: 'אין תוצאה מתאימה. נסו מילה אחרת או הציגו הכל.' },
    startBuyer: { ar: 'ابدأ كمشتري', en: 'Start as a buyer', he: 'התחילו כקונים' },
    startSeller: { ar: 'ابدأ كبائع', en: 'Start as a seller', he: 'התחילו כמוכרים' },
    faq: { ar: 'أسئلة شائعة', en: 'Frequently asked questions', he: 'שאלות נפוצות' },
    free: { ar: 'مجاني 100%', en: '100% free', he: 'חינמי 100%' },
    register: { ar: 'أنشئ حسابك مجانًا', en: 'Create your free account', he: 'צרו חשבון חינם' },
    browse: { ar: 'تصفح الإعلانات', en: 'Browse listings', he: 'עיינו במודעות' },
};

const groups: { id: Group; label: L }[] = [
    { id: 'all', label: { ar: 'الكل', en: 'All', he: 'הכל' } },
    { id: 'buy', label: { ar: 'الشراء والتصفح', en: 'Buying & browsing', he: 'קנייה ועיון' } },
    { id: 'sell', label: { ar: 'البيع والنشر', en: 'Selling & posting', he: 'מכירה ופרסום' } },
    { id: 'tools', label: { ar: 'أدوات ذكية', en: 'Smart tools', he: 'כלים חכמים' } },
    { id: 'account', label: { ar: 'الحساب والأمان', en: 'Account & safety', he: 'חשבון ובטיחות' } },
];

const buyerSteps: Record<Lang, string[]> = {
    ar: ['تصفح الفئات أو ابحث بالمدينة والسعر', 'افتح الإعلان وقارن السعر واطّلع على ثقة البائع', 'راسل البائع عن طريق صفقة واتفقا بأمان'],
    en: ['Browse categories or search by city and price', 'Open the listing, compare the price and check seller trust', 'Message the seller through Safqa and agree safely'],
    he: ['עיינו בקטגוריות או חפשו לפי עיר ומחיר', 'פתחו את המודעה, השוו מחיר ובדקו את אמון המוכר', 'שלחו הודעה למוכר דרך ספקה והסכימו בבטחה'],
};
const sellerSteps: Record<Lang, string[]> = {
    ar: ['سجّل حسابك مجانًا', 'انشر إعلانك بصور واضحة وسعر ومدينة', 'تحكم ببوستك ورد على الرسائل من حسابك'],
    en: ['Register for free', 'Post with clear photos, price and city', 'Control your post and reply to messages from your account'],
    he: ['הירשמו בחינם', 'פרסמו עם תמונות ברורות, מחיר ועיר', 'שלוט במודעה והשיבו להודעות מהחשבון'],
};

const features: Feature[] = [
    {
        id: 'categories', group: 'buy', icon: <CategoryIcon />,
        title: { ar: 'كل الفئات والفئات الفرعية', en: 'All categories & subcategories', he: 'כל הקטגוריות ותתי־הקטגוריות' },
        desc: { ar: 'سيارات، عقارات، إلكترونيات، أثاث، ملابس، خدمات وغيرها. اختر «كل الفئات» أو فئة محددة ثم فئة فرعية للوصول بسرعة.', en: 'Cars, real estate, electronics, furniture, clothing, services and more. Pick “All categories” or a category, then a subcategory.', he: 'רכבים, נדל״ן, אלקטרוניקה, רהיטים, בגדים, שירותים ועוד. בחרו קטגוריה ואז תת־קטגוריה.' },
        steps: { ar: ['من الرئيسية اختر الفئة', 'اختر الفئة الفرعية إن ظهرت', 'صفِّ النتائج حسب الحاجة'], en: ['Choose a category on the homepage', 'Pick a subcategory if shown', 'Filter the results'], he: ['בחרו קטגוריה בדף הבית', 'בחרו תת־קטגוריה אם מופיעה', 'סננו את התוצאות'] },
        to: path.Home, cta: { ar: 'تصفح الفئات', en: 'Browse categories', he: 'עיינו בקטגוריות' },
    },
    {
        id: 'search', group: 'buy', icon: <SearchIcon />,
        title: { ar: 'البحث والفلاتر والمدينة', en: 'Search, filters & city', he: 'חיפוש, מסננים ועיר' },
        desc: { ar: 'ابحث بالكلمات وصفِّ حسب الفئة والمدينة والسعر والحالة للوصول للإعلان المناسب قريبًا منك في أم الفحم والمنطقة.', en: 'Search by keywords and filter by category, city, price and condition to find the right listing near Umm al-Fahm and the region.', he: 'חפשו במילים וסננו לפי קטגוריה, עיר, מחיר ומצב כדי למצוא מודעה מתאימה באזור.' },
        steps: { ar: ['اكتب ما تبحث عنه', 'حدد المدينة ونطاق السعر', 'افتح الإعلان للتفاصيل'], en: ['Type what you need', 'Set city and price range', 'Open the listing for details'], he: ['כתבו מה אתם מחפשים', 'קבעו עיר וטווח מחיר', 'פתחו את המודעה לפרטים'] },
        to: path.Search, cta: { ar: 'ابدأ البحث', en: 'Start searching', he: 'התחילו לחפש' },
    },
    {
        id: 'nearby', group: 'buy', icon: <PlaceIcon />,
        title: { ar: 'الصفقات القريبة على الخريطة', en: 'Nearby deals on the map', he: 'מבצעים קרובים על המפה' },
        desc: { ar: 'شاهد الإعلانات حول أم الفحم ووادي عارة والمنطقة على خريطة تقريبية على مستوى المدينة فقط، دون كشف عناوين خاصة، مع تصفية فئة ومسافة.', en: 'See listings around Umm al-Fahm, Wadi Ara and the region on an approximate city-level map, with category and distance filters and no private addresses.', he: 'ראו מודעות סביב אום אל־פחם והאזור על מפה מקורבת ברמת העיר בלבד, עם מסנני קטגוריה ומרחק.' },
        steps: { ar: ['افتح «قريب مني»', 'اختر الفئة والمدى', 'اضغط الإعلان لفتحه'], en: ['Open “Near me”', 'Choose category and range', 'Tap a listing to open it'], he: ['פתחו «קרוב אליי»', 'בחרו קטגוריה וטווח', 'לחצו על מודעה לפתיחתה'] },
        to: path.Nearby, cta: { ar: 'افتح الخريطة', en: 'Open the map', he: 'פתחו את המפה' },
    },
    {
        id: 'discounts', group: 'buy', icon: <LocalOfferIcon />,
        title: { ar: 'الخصومات والعروض', en: 'Discounts & offers', he: 'הנחות ומבצעים' },
        desc: { ar: 'قسم خاص للإعلانات ذات الخصومات والعروض، مع السعر النهائي بعد الخصم والسعر الأصلي وشارة النسبة عند توفرها.', en: 'A dedicated section for discounted listings and offers, showing the final price, original price and discount badge when available.', he: 'מדור ייעודי למודעות בהנחה ומבצעים, עם מחיר סופי, מחיר מקורי ותג הנחה כשקיים.' },
        steps: { ar: ['افتح قسم الخصومات', 'قارن السعر النهائي', 'راسل البائع عن طريق صفقة'], en: ['Open discounts', 'Compare the final price', 'Message the seller through Safqa'], he: ['פתחו את ההנחות', 'השוו את המחיר הסופי', 'שלחו הודעה למוכר דרך ספקה'] },
        to: path.DiscountsAndOffers, cta: { ar: 'شاهد العروض', en: 'See offers', he: 'ראו מבצעים' },
    },
    {
        id: 'featured', group: 'buy', icon: <StarIcon />,
        title: { ar: 'الإعلانات المميزة', en: 'Featured listings', he: 'מודעות מובלטות' },
        desc: { ar: 'إعلانات مختارة تظهر بشكل بارز لتصل إليها بسرعة. البائع المسجل يستطيع إدارة إعلاناته المميزة من لوحته.', en: 'Selected listings shown prominently so you can reach them quickly. Registered sellers can manage featured ads from their dashboard.', he: 'מודעות נבחרות המוצגות בבליטה לגישה מהירה. מוכרים רשומים יכולים לנהל מודעות מובלטות מהלוח שלהם.' },
        steps: { ar: ['افتح الإعلانات المميزة', 'تصفح المختار لك', 'افتح الإعلان وتواصل'], en: ['Open featured listings', 'Browse the selection', 'Open a listing and contact'], he: ['פתחו מודעות מובלטות', 'עיינו בבחירה', 'פתחו מודעה וצרו קשר'] },
        to: path.FeaturedAds, cta: { ar: 'الإعلانات المميزة', en: 'Featured listings', he: 'מודעות מובלטות' },
    },
    {
        id: 'wanted', group: 'buy', icon: <CampaignIcon />,
        title: { ar: 'طلبات الناس «بدوّر على»', en: 'Wanted requests', he: 'בקשות «מחפש»' },
        desc: { ar: 'لم تجد ما تريده؟ انشر طلبك بالفئة والمدينة والميزانية، وتصفح طلبات الناس وتواصل مع صاحب الطلب عن طريق شات صفقة. أغلق طلبك أو احذفه متى شئت.', en: 'Can’t find it? Post a wanted request with category, city and budget, browse other requests, and contact through Safqa chat. Close or delete your request anytime.', he: 'לא מצאתם? פרסמו בקשה עם קטגוריה, עיר ותקציב, עיינו בבקשות וצרו קשר בצ׳אט ספקה. סגרו או מחקו בכל עת.' },
        steps: { ar: ['افتح «مطلوب»', 'انشر طلبك أو تصفح الطلبات', 'تواصل عبر شات صفقة'], en: ['Open “Wanted”', 'Post or browse requests', 'Contact via Safqa chat'], he: ['פתחו «מבוקש»', 'פרסמו או עיינו בבקשות', 'צרו קשר בצ׳אט ספקה'] },
        to: path.Wanted, cta: { ar: 'افتح «بدوّر على»', en: 'Open Wanted', he: 'פתחו מבוקש' },
    },
    {
        id: 'jobs', group: 'buy', icon: <WorkOutlineIcon />,
        title: { ar: 'الوظائف والباحثون عن عمل', en: 'Jobs & job seekers', he: 'משרות ומחפשי עבודה' },
        desc: { ar: 'تصفح فرص العمل، انشر وظيفة إن كنت صاحب عمل، أو أنشئ ملف باحث عن عمل ليعثر عليك أصحاب العمل في المنطقة.', en: 'Browse job opportunities, post a job as an employer, or create a job-seeker profile so local employers can find you.', he: 'עיינו במשרות, פרסמו משרה כמעסיקים, או צרו פרופיל מחפש עבודה כדי שמעסיקים באזור ימצאו אתכם.' },
        steps: { ar: ['افتح قسم الوظائف', 'صفِّ حسب المجال والمدينة', 'قدّم أو تواصل مباشرة'], en: ['Open Jobs', 'Filter by field and city', 'Apply or contact directly'], he: ['פתחו משרות', 'סננו לפי תחום ועיר', 'הגישו או צרו קשר'] },
        to: path.jobs, cta: { ar: 'افتح الوظائف', en: 'Open jobs', he: 'פתחו משרות' },
    },
    {
        id: 'post', group: 'sell', icon: <AddCircleIcon />,
        title: { ar: 'انشر إعلانك مجانًا', en: 'Post your listing for free', he: 'פרסמו מודעה בחינם' },
        desc: { ar: 'النشر مجاني 100%. التسجيل مطلوب لتتحكم ببوستاتك: أنشئ إعلانًا بصور وسعر ومدينة ووصف، ثم عدّله أو احذفه متى شئت من حسابك.', en: 'Posting is 100% free. Registration lets you control your posts: create a listing with photos, price, city and description, then edit or delete it anytime.', he: 'הפרסום חינמי 100%. הרישום מאפשר לשלוט במודעות: צרו מודעה עם תמונות, מחיר, עיר ותיאור, וערכו או מחקו בכל עת.' },
        steps: { ar: ['سجّل أو سجّل دخولك', 'اضغط زر النشر بالرئيسية', 'أضف الصور والتفاصيل وانشر'], en: ['Register or log in', 'Tap the post button on the homepage', 'Add photos and details, then publish'], he: ['הירשמו או התחברו', 'לחצו על כפתור הפרסום בדף הבית', 'הוסיפו תמונות ופרטים ופרסמו'] },
        to: path.Home, cta: { ar: 'انشر من الرئيسية', en: 'Post from homepage', he: 'פרסמו מדף הבית' },
        badge: { ar: 'مجاني 100%', en: '100% free', he: 'חינמי 100%' },
    },
    {
        id: 'ai', group: 'sell', icon: <AutoAwesomeIcon />,
        title: { ar: 'اقتراح إعلان بالذكاء الاصطناعي', en: 'AI listing suggestion', he: 'הצעת מודעה בבינה מלאכותية' },
        desc: { ar: 'بعد رفع صورة عند إنشاء إعلان، اطلب اقتراحًا للعنوان والفئة والوصف والسعر التقريبي، راجعه وعدّله، ولا يُطبق أو يُنشر إلا بموافقتك. عند عدم تفعيل رؤية الصورة يعتمد الاقتراح على تلميحك واسم الصورة فقط.', en: 'After uploading a photo while creating a listing, request a suggested title, category, description and approximate price. Review and edit it; nothing applies or publishes without your approval. If image vision is not enabled, the suggestion uses only your hint and image name.', he: 'לאחר העלאת תמונה ביצירת מודעה, בקשו הצעה לכותרת, קטגוריה, תיאור ומחיר משוער. בדקו וערכו; דבר לא מתפרסם בלי אישורכם. אם ראיית תמונה אינה מופעלת, ההצעה מבוססת על הרמז ושם התמונה בלבד.' },
        steps: { ar: ['ابدأ إعلانًا جديدًا وارفع صورة', 'اضغط زر اقتراح AI وأضف تلميحًا', 'راجع الاقتراح ثم طبّقه أو تجاهله'], en: ['Start a listing and upload a photo', 'Tap AI suggestion and add a hint', 'Review, then apply or ignore'], he: ['התחילו מודעה והעלו תמונה', 'לחצו על הצעת AI והוסיפו רמז', 'בדקו, ואז החל או התעלמו'] },
        to: path.Home, cta: { ar: 'جرّب عند النشر', en: 'Try while posting', he: 'נסו בעת פרסום' },
    },
    {
        id: 'myads', group: 'sell', icon: <StorefrontIcon />,
        title: { ar: 'إعلاناتي ومتجري', en: 'My listings & my storefront', he: 'המודעות והחנות שלי' },
        desc: { ar: 'لوحة لإدارة إعلاناتك، وصفحة متجر عامة باسمك تعرض منتجاتك ووظائفك وتقييماتك ومعلومات التواصل، ليصل إليك المشترون بسهولة.', en: 'A dashboard to manage your listings, plus a public storefront page with your products, jobs, reviews and contact info so buyers can reach you easily.', he: 'לוח לניהול המודעות, ודף חנות ציבורי עם מוצרים, משרות, ביקורות ופרטי קשר כדי שקונים יגיעו אליכם בקלות.' },
        steps: { ar: ['افتح لوحة إعلاناتي', 'عدّل أو أدر بوستاتك', 'شارك رابط متجرك'], en: ['Open my listings dashboard', 'Edit or manage posts', 'Share your storefront link'], he: ['פתחו את לוח המודעות', 'ערכו או נהלו מודעות', 'שתפו את קישור החנות'] },
        to: path.MyAdsDashboard, cta: { ar: 'إعلاناتي', en: 'My listings', he: 'המודעות שלי' },
    },
    {
        id: 'alerts', group: 'tools', icon: <NotificationsActiveIcon />,
        title: { ar: 'التنبيهات الذكية وحفظ البحث', en: 'Smart alerts & saved searches', he: 'התראות חכמות וחיפושים שמורים' },
        desc: { ar: 'احفظ بحثًا بالكلمة والفئة والمدينة ونطاق السعر، وسيصلك إشعار عند قبول إعلان مطابق، مع عدد المطابقات ومعاينة أحدثها.', en: 'Save a search by keyword, category, city and price range, and get notified when a matching listing is approved, with match count and preview.', he: 'שמרו חיפוש לפי מילה, קטגוריה, עיר וטווח מחיר, וקבלו התראה כשמודעה מתאימה מאושרת, עם מספר התאמות ותצוגה מקדימה.' },
        steps: { ar: ['افتح البحث المحفوظ', 'حدد معايير التنبيه', 'استلم إشعارًا عند المطابقة'], en: ['Open saved searches', 'Set alert criteria', 'Get notified on a match'], he: ['פתחו חיפושים שמורים', 'קבעו קריטריוני התראה', 'קבלו התראה בהתאמה'] },
        to: path.smartSearch, cta: { ar: 'تنبيهاتي', en: 'My alerts', he: 'ההתראות שלי' },
    },
    {
        id: 'price', group: 'tools', icon: <PriceCheckIcon />,
        title: { ar: 'مقارنة الأسعار', en: 'Price comparison', he: 'השוואת מחירים' },
        desc: { ar: 'في صفحة البوست وعند إنشاء إعلان ترى متوسط ووسيط ونطاق أسعار إعلانات مشابهة وعدد العينات، لتعرف إن كان السعر مناسبًا. هذا مؤشر إرشادي وليس تقييمًا رسميًا.', en: 'On the listing page and while creating a listing, see average, median and range of similar listings plus sample count. It is a guide, not an official valuation.', he: 'בדף המודעה ובעת יצירתה תראו ממוצע, חציון וטווח מחירים של מודעות דומות ומספר דגימות. זהו מדד מנחה, לא הערכה רשמית.' },
        steps: { ar: ['افتح أي إعلان', 'شاهد بطاقة مقارنة الأسعار', 'قارن مع عدد العينات'], en: ['Open any listing', 'See the price comparison card', 'Compare with sample count'], he: ['פתחו מודעה', 'ראו כרטיס השוואת מחירים', 'השוו עם מספר הדגימות'] },
        to: path.Home, cta: { ar: 'افتح إعلانًا وقارن', en: 'Open a listing & compare', he: 'פתחו מודעה והשוו' },
    },
    {
        id: 'trust', group: 'tools', icon: <VerifiedUserIcon />,
        title: { ar: 'شارة البائع الموثوق والتقييمات', en: 'Trusted seller badge & reviews', he: 'תג מוכר אמין וביקורות' },
        desc: { ar: 'شارة الثقة تُحسب من بيانات حقيقية: تقييمات البائع وعددها، إعلاناته النشطة والمباعة، عمر حسابه، وسرعة رده على الرسائل. قيّم تجربتك بعد التعامل لتساعد غيرك.', en: 'The trust badge is calculated from real data: seller ratings and count, active and sold listings, account age, and message response speed. Review your experience to help others.', he: 'תג האמון מחושב מנתונים אמיתיים: דירוגי המוכר ומספרם, מודעות פעילות ונמכרו, גיל החשבון ומהירות התגובה. דרגו את החוויה כדי לעזור לאחרים.' },
        steps: { ar: ['افتح إعلانًا أو متجر بائع', 'شاهد شارة الثقة والتقييم', 'قيّم بعد إتمام التعامل'], en: ['Open a listing or seller storefront', 'See trust badge and rating', 'Review after dealing'], he: ['פתחו מודעה או חנות מוכר', 'ראו תג אמון ודירוג', 'דרגו לאחר העסקה'] },
        to: path.Home, cta: { ar: 'تصفح البائعين', en: 'Browse sellers', he: 'עיינו במוכרים' },
    },
    {
        id: 'chat', group: 'account', icon: <ChatBubbleIcon />,
        title: { ar: 'الرسائل الفورية عن طريق صفقة', en: 'Instant messaging through Safqa', he: 'הודעות מיידיות דרך ספקה' },
        desc: { ar: 'تواصل مع البائع أو المشتري داخل صفقة دون نشر رقمك علنًا، مع محادثات فورية وإشعارات بالرسائل الجديدة.', en: 'Contact buyers and sellers inside Safqa without publishing your number publicly, with instant chats and new-message notifications.', he: 'צרו קשר עם קונים ומוכרים בתוך ספקה בלי לפרסם את המספר, עם צ׳אטים מיידיים והתראות.' },
        steps: { ar: ['افتح الإعلان', 'اضغط مراسلة', 'تابع المحادثة من رسائلك'], en: ['Open the listing', 'Tap message', 'Continue from your messages'], he: ['פתחו את המודעה', 'לחצו על הודעה', 'המשיכו מההודעות שלכם'] },
        to: path.MessagesPage, cta: { ar: 'رسائلي', en: 'My messages', he: 'ההודעות שלי' },
    },
    {
        id: 'favorites', group: 'account', icon: <FavoriteIcon />,
        title: { ar: 'المفضلة', en: 'Favorites', he: 'מועדפים' },
        desc: { ar: 'احفظ الإعلانات التي تعجبك بضغطة قلب، وارجع إليها متى شئت من صفحة المفضلة للمقارنة أو التواصل لاحقًا.', en: 'Save listings you like with a heart tap, and return anytime from Favorites to compare or contact later.', he: 'שמרו מודעות שאהבתם בלחיצת לב, וחזרו אליהן ממועדפים להשוואה או קשר מאוחר יותר.' },
        steps: { ar: ['اضغط القلب على الإعلان', 'افتح المفضلة', 'قارن وتواصل'], en: ['Tap the heart on a listing', 'Open Favorites', 'Compare and contact'], he: ['לחצו על הלב במודעה', 'פתחו מועדפים', 'השוו וצרו קשר'] },
        to: path.Favorite, cta: { ar: 'مفضلتي', en: 'My favorites', he: 'המועדפים שלי' },
    },
    {
        id: 'profile', group: 'account', icon: <PersonIcon />,
        title: { ar: 'البروفايل والإعدادات والإشعارات', en: 'Profile, settings & notifications', he: 'פרופיל, הגדרות והתראות' },
        desc: { ar: 'أكمل بروفايلك وصورتك ومدينتك، تابع نشاطك وتقييماتك وإعلاناتك، واضبط إعدادات حسابك وإشعاراتك من مكان واحد.', en: 'Complete your profile, photo and city, track activity, reviews and listings, and manage account settings and notifications in one place.', he: 'השלימו פרופיל, תמונה ועיר, עקבו אחר פעילות, ביקורות ומודעות, ונהלו הגדרות והתראות במקום אחד.' },
        steps: { ar: ['افتح بروفايلك', 'أكمل معلوماتك', 'اضبط الإعدادات والإشعارات'], en: ['Open your profile', 'Complete your info', 'Adjust settings and notifications'], he: ['פתחו את הפרופיל', 'השלימו פרטים', 'כוונו הגדרות והתראות'] },
        to: path.Profile, cta: { ar: 'بروفايلي', en: 'My profile', he: 'הפרופיל שלי' },
    },
    {
        id: 'safety', group: 'account', icon: <ShieldIcon />,
        title: { ar: 'الأمان والإبلاغ والحظر', en: 'Safety, reporting & blocking', he: 'בטיחות, דיווח וחסימה' },
        desc: { ar: 'أبلغ عن إعلان أو مستخدم مخالف، واحظر من يزعجك، واقرأ نصائح البيع الآمن وحل النزاعات قبل أي اتفاق أو دفع.', en: 'Report a listing or user, block anyone bothering you, and read safe-selling and dispute tips before any agreement or payment.', he: 'דווחו על מודעה או משתמש, חסמו מי שמטריד, וקראו טיפים למכירה בטוחה וליישוב מחלוקות לפני הסכם או תשלום.' },
        steps: { ar: ['اقرأ دليل الأمان', 'أبلغ من صفحة الإعلان عند الحاجة', 'احظر من قائمة المحظورين'], en: ['Read the safety guide', 'Report from the listing page if needed', 'Manage blocked users'], he: ['קראו את מדריך הבטיחות', 'דווחו מדף המודעה במידת הצורך', 'נהלו חסומים'] },
        to: path.SafetyHelp, cta: { ar: 'دليل الأمان', en: 'Safety guide', he: 'מדריך בטיחות' },
    },
    {
        id: 'blog', group: 'buy', icon: <ArticleIcon />,
        title: { ar: 'مدونة صفقة', en: 'Safqa blog', he: 'בלוג ספקה' },
        desc: { ar: 'مقالات ونصائح حول البيع والشراء والعروض المحلية في أم الفحم والمنطقة.', en: 'Articles and tips about buying, selling and local deals in Umm al-Fahm and the region.', he: 'מאמרים וטיפים על קנייה, מכירה ומבצעים מקומיים באום אל־פחם והאזור.' },
        steps: { ar: ['افتح المدونة', 'اختر مقالًا', 'شاركه مع من يهمه'], en: ['Open the blog', 'Pick an article', 'Share it'], he: ['פתחו את הבלוג', 'בחרו מאמר', 'שתפו אותו'] },
        to: '/blog', cta: { ar: 'افتح المدونة', en: 'Open blog', he: 'פתחו בלוג' },
    },
    {
        id: 'app', group: 'account', icon: <PhoneAndroidIcon />,
        title: { ar: 'تطبيق صفقة على Google Play', en: 'Safqa app on Google Play', he: 'אפליקציית ספקה ב־Google Play' },
        desc: { ar: 'التطبيق حاليًا في مرحلة الاختبار المغلق (Closed Testing) على Google Play، لذلك لا يوجد رابط تحميل عام بعد. استخدم الموقع الآن، وسيُعلن عن الإطلاق الرسمي عند جاهزيته.', en: 'The app is currently in closed testing on Google Play, so there is no public download link yet. Use the website now; the official launch will be announced when ready.', he: 'האפליקציה כעת בבדיקה סגורה ב־Google Play, ולכן אין עדיין קישור הורדה ציבורי. השתמשו באתר כעת; ההשקה הרשמית תוכרז כשתהיה מוכנה.' },
        steps: { ar: ['استخدم الموقع من المتصفح', 'سجّل حسابك ليبقى جاهزًا للتطبيق', 'تابع إعلان الإطلاق الرسمي'], en: ['Use the website in your browser', 'Register so your account is ready', 'Watch for the official launch'], he: ['השתמשו באתר בדפדפן', 'הירשמו כדי שהחשבון יהיה מוכן', 'עקבו אחר ההשקה הרשמית'] },
        to: path.Register, cta: { ar: 'أنشئ حسابك', en: 'Create account', he: 'צרו חשבון' },
    },
];

const faqs: { q: L; a: L }[] = [
    {
        q: { ar: 'هل النشر مجاني فعلًا؟', en: 'Is posting really free?', he: 'האם הפרסום באמת חינם?' },
        a: { ar: 'نعم، نشر الإعلانات مجاني 100%. التسجيل مطلوب فقط لتتحكم ببوستاتك وتتواصل مع المشترين عن طريق صفقة.', en: 'Yes, posting listings is 100% free. Registration is only needed to control your posts and contact buyers through Safqa.', he: 'כן, פרסום מודעות חינמי 100%. הרישום נדרש רק כדי לשלוט במודעות וליצור קשר עם קונים דרך ספקה.' },
    },
    {
        q: { ar: 'هل يجب أن أنشر رقم هاتفي؟', en: 'Must I publish my phone number?', he: 'האם חייבים לפרסם מספר טלפון?' },
        a: { ar: 'لا. تستطيع التواصل مع المشترين والبائعين عن طريق رسائل صفقة دون نشر رقمك علنًا.', en: 'No. You can contact buyers and sellers through Safqa messages without publishing your number publicly.', he: 'לא. אפשר ליצור קשר דרך הודעות ספקה בלי לפרסם את המספר.' },
    },
    {
        q: { ar: 'كيف أعرف أن السعر مناسب؟', en: 'How do I know the price is fair?', he: 'איך יודעים שהמחיר הוגן?' },
        a: { ar: 'افتح الإعلان وشاهد بطاقة مقارنة الأسعار: متوسط ووسيط ونطاق أسعار مشابهة وعدد العينات. هي مؤشر إرشادي وليست تقييمًا رسميًا.', en: 'Open the listing and check the price comparison card: average, median, range and sample count. It is a guide, not an official valuation.', he: 'פתחו את המודעה ובדקו את כרטיס השוואת המחירים: ממוצע, חציון, טווח ומספר דגימות. זה מדד מנחה, לא הערכה רשמית.' },
    },
    {
        q: { ar: 'لم أجد ما أبحث عنه، ماذا أفعل؟', en: 'I didn’t find what I need. What now?', he: 'לא מצאתי מה שחיפשתי. מה עכשיו?' },
        a: { ar: 'انشر طلبًا في «بدوّر على» ليرد عليك البائعون، واحفظ بحثًا في التنبيهات الذكية ليصلك إشعار عند نزول إعلان مطابق.', en: 'Post a Wanted request so sellers can reply, and save a smart alert to be notified when a matching listing appears.', he: 'פרסמו בקשת «מבוקש» כדי שמוכרים ישיבו, ושמרו התראה חכמה כדי לקבל הודעה כשמודעה מתאימה מופיעה.' },
    },
    {
        q: { ar: 'أين أحمّل التطبيق؟', en: 'Where can I download the app?', he: 'איפה מורידים את האפליקציה?' },
        a: { ar: 'التطبيق في الاختبار المغلق على Google Play حاليًا ولا يوجد رابط عام بعد. الموقع يعمل الآن من المتصفح على الموبايل والكمبيوتر.', en: 'The app is in closed testing on Google Play and has no public link yet. The website works now in mobile and desktop browsers.', he: 'האפליקציה בבדיקה סגורה ב־Google Play ואין עדיין קישור ציבורי. האתר עובד כעת בדפדפן בנייד ובמחשב.' },
    },
];

const UserGuidePage: FunctionComponent = () => {
    const theme = useTheme();
    const { i18n } = useTranslation();
    const lang: Lang = i18n.language?.startsWith('en') ? 'en' : i18n.language?.startsWith('he') ? 'he' : 'ar';
    const [query, setQuery] = useState('');
    const [group, setGroup] = useState<Group>('all');

    const visible = useMemo(() => {
        const q = query.trim().toLowerCase();
        return features.filter((f) => {
            if (group !== 'all' && f.group !== group) return false;
            if (!q) return true;
            const hay = [f.title.ar, f.title.en, f.title.he, f.desc.ar, f.desc.en, f.desc.he].join(' ').toLowerCase();
            return hay.includes(q);
        });
    }, [query, group]);

    const startCard = (title: string, steps: string[], icon: ReactNode, to: string, cta: string) => (
        <Card sx={{ height: '100%', borderRadius: 5, border: '1px solid', borderColor: alpha(GOLD, 0.35), boxShadow: `0 22px 45px -28px ${alpha('#5c3a12', 0.55)}` }}>
            <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
                <Stack direction='row' alignItems='center' sx={{ mb: 2, gap: 1.5 }}>
                    <Box sx={{ width: 48, height: 48, borderRadius: 3, display: 'grid', placeItems: 'center', color: '#fff', background: GRADIENT }}>{icon}</Box>
                    <Typography variant='h6' fontWeight={900}>{title}</Typography>
                </Stack>
                <Stack spacing={1.25} sx={{ mb: 2.5 }}>
                    {steps.map((s, i) => (
                        <Stack key={s} direction='row' alignItems='flex-start' sx={{ gap: 1.25 }}>
                            <Chip label={i + 1} size='small' sx={{ fontWeight: 900, color: '#fff', background: GRADIENT }} />
                            <Typography variant='body2' color='text.secondary' sx={{ lineHeight: 1.7 }}>{s}</Typography>
                        </Stack>
                    ))}
                </Stack>
                <Button component={RouterLink} to={to} variant='contained' endIcon={<ArrowForwardIcon sx={{ transform: lang === 'en' ? 'none' : 'scaleX(-1)' }} />} sx={{ minHeight: 44, borderRadius: 3, fontWeight: 800, background: GRADIENT }}>
                    {cta}
                </Button>
            </CardContent>
        </Card>
    );

    return (
        <Box sx={{ background: theme.palette.mode === 'dark' ? 'radial-gradient(900px 420px at 85% -5%, rgba(184,134,11,.22), transparent 60%), linear-gradient(180deg,#241a10,#171310)' : 'radial-gradient(900px 420px at 85% -5%, rgba(184,134,11,.20), transparent 60%), linear-gradient(180deg,#fff8ea,#fdfaf4)', pb: { xs: 6, md: 9 } }}>
            <Container maxWidth='lg' sx={{ pt: { xs: 12, md: 16 } }}>
                <Stack alignItems='center' textAlign='center' spacing={2} sx={{ maxWidth: 820, mx: 'auto' }}>
                    <Chip label={ui.badge[lang]} sx={{ fontWeight: 900, color: '#fff', background: GRADIENT, px: 1 }} />
                    <Typography variant='h3' component='h1' fontWeight={950} sx={{ fontSize: { xs: '2rem', md: '3rem' }, lineHeight: 1.15, color: theme.palette.mode === 'dark' ? '#f5e6c8' : BROWN }}>
                        {ui.title[lang]}
                    </Typography>
                    <Typography color='text.secondary' sx={{ lineHeight: 1.9, fontSize: { xs: '1rem', md: '1.1rem' } }}>{ui.subtitle[lang]}</Typography>
                    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ width: { xs: '100%', sm: 'auto' } }}>
                        <Button component={RouterLink} to={path.Register} variant='contained' size='large' sx={{ minHeight: 48, borderRadius: 3, fontWeight: 900, background: GRADIENT }}>{ui.register[lang]}</Button>
                        <Button component={RouterLink} to={path.Home} variant='outlined' size='large' sx={{ minHeight: 48, borderRadius: 3, fontWeight: 900, borderColor: GOLD, color: theme.palette.mode === 'dark' ? '#e8c877' : '#8B4513' }}>{ui.browse[lang]}</Button>
                    </Stack>
                </Stack>

                <Grid container spacing={2.5} sx={{ mt: { xs: 4, md: 6 } }}>
                    <Grid size={{ xs: 12, md: 6 }}>{startCard(ui.startBuyer[lang], buyerSteps[lang], <ShoppingBagIcon />, path.Search, ui.browse[lang])}</Grid>
                    <Grid size={{ xs: 12, md: 6 }}>{startCard(ui.startSeller[lang], sellerSteps[lang], <SellIcon />, path.Register, ui.register[lang])}</Grid>
                </Grid>

                <Box sx={{ mt: { xs: 5, md: 7 }, position: 'sticky', top: { xs: 64, md: 76 }, zIndex: 5, backdropFilter: 'blur(14px)', borderRadius: 4, p: { xs: 1.5, md: 2 }, background: alpha(theme.palette.background.paper, 0.88), border: '1px solid', borderColor: alpha(GOLD, 0.3), boxShadow: `0 18px 40px -28px ${alpha('#5c3a12', 0.6)}` }}>
                    <TextField
                        fullWidth
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder={ui.search[lang]}
                        inputProps={{ 'aria-label': ui.search[lang] }}
                        InputProps={{ startAdornment: (<InputAdornment position='start'><SearchIcon sx={{ color: GOLD }} /></InputAdornment>) }}
                        sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3, minHeight: 48 } }}
                    />
                    <Stack direction='row' spacing={1} useFlexGap flexWrap='wrap' sx={{ mt: 1.5 }}>
                        {groups.map((g) => (
                            <Chip
                                key={g.id}
                                label={g.label[lang]}
                                clickable
                                onClick={() => setGroup(g.id)}
                                aria-pressed={group === g.id}
                                sx={{ minHeight: 40, fontWeight: 800, ...(group === g.id ? { color: '#fff', background: GRADIENT } : {}) }}
                            />
                        ))}
                    </Stack>
                </Box>

                {visible.length === 0 ? (
                    <Typography textAlign='center' color='text.secondary' sx={{ py: 6 }}>{ui.noResults[lang]}</Typography>
                ) : (
                    <Grid container spacing={2.5} sx={{ mt: 1 }}>
                        {visible.map((f) => (
                            <Grid key={f.id} size={{ xs: 12, sm: 6, lg: 4 }}>
                                <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', borderRadius: 5, border: '1px solid', borderColor: alpha(GOLD, 0.28), transition: 'transform .2s ease, box-shadow .2s ease', '@media (prefers-reduced-motion: reduce)': { transition: 'none' }, '&:hover': { transform: 'translateY(-4px)', boxShadow: `0 26px 50px -30px ${alpha('#5c3a12', 0.65)}` } }}>
                                    <CardContent sx={{ p: 2.75, display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
                                        <Stack direction='row' spacing={1.5} alignItems='center' sx={{ mb: 1.5 }}>
                                            <Box sx={{ width: 48, height: 48, flexShrink: 0, borderRadius: 3, display: 'grid', placeItems: 'center', color: '#fff', background: GRADIENT }}>{f.icon}</Box>
                                            <Typography variant='h6' fontWeight={900} sx={{ lineHeight: 1.35 }}>{f.title[lang]}</Typography>
                                            {f.badge && <Chip label={f.badge[lang]} size='small' sx={{ fontWeight: 900, color: '#fff', background: GRADIENT }} />}
                                        </Stack>
                                        <Typography variant='body2' color='text.secondary' sx={{ lineHeight: 1.85 }}>{f.desc[lang]}</Typography>
                                        <Stack spacing={0.75} sx={{ mt: 2, mb: 2.5 }}>
                                            {f.steps[lang].map((s, i) => (
                                                <Typography key={s} variant='body2' sx={{ lineHeight: 1.7 }}>
                                                    <Box component='span' sx={{ fontWeight: 950, color: GOLD }}>{i + 1}. </Box>{s}
                                                </Typography>
                                            ))}
                                        </Stack>
                                        <Box sx={{ mt: 'auto' }}>
                                            <Button component={RouterLink} to={f.to} variant='outlined' endIcon={<ArrowForwardIcon sx={{ transform: lang === 'en' ? 'none' : 'scaleX(-1)' }} />} sx={{ minHeight: 44, borderRadius: 3, fontWeight: 850, borderColor: alpha(GOLD, 0.65), color: theme.palette.mode === 'dark' ? '#e8c877' : '#8B4513' }}>
                                                {f.cta[lang]}
                                            </Button>
                                        </Box>
                                    </CardContent>
                                </Card>
                            </Grid>
                        ))}
                    </Grid>
                )}

                <Box sx={{ mt: { xs: 6, md: 8 }, maxWidth: 860, mx: 'auto' }}>
                    <Typography variant='h4' component='h2' fontWeight={950} textAlign='center' sx={{ mb: 3, fontSize: { xs: '1.6rem', md: '2.1rem' } }}>{ui.faq[lang]}</Typography>
                    {faqs.map((item) => (
                        <Accordion key={item.q.ar} disableGutters sx={{ mb: 1.5, borderRadius: '18px !important', border: '1px solid', borderColor: alpha(GOLD, 0.3), overflow: 'hidden', '&:before': { display: 'none' } }}>
                            <AccordionSummary expandIcon={<ExpandMoreIcon sx={{ color: GOLD }} />} sx={{ minHeight: 56 }}>
                                <Typography fontWeight={850}>{item.q[lang]}</Typography>
                            </AccordionSummary>
                            <AccordionDetails>
                                <Typography variant='body2' color='text.secondary' sx={{ lineHeight: 1.9 }}>{item.a[lang]}</Typography>
                            </AccordionDetails>
                        </Accordion>
                    ))}
                    <Stack direction='row' spacing={1.5} justifyContent='center' flexWrap='wrap' useFlexGap sx={{ mt: 4 }}>
                        <Button component={RouterLink} to={path.SellingHelp} variant='text' sx={{ minHeight: 44, fontWeight: 850, color: theme.palette.mode === 'dark' ? '#e8c877' : '#8B4513' }}>{lang === 'ar' ? 'مساعدة البيع' : lang === 'he' ? 'עזרה במכירה' : 'Selling help'}</Button>
                        <Button component={RouterLink} to={path.DisputesHelp} variant='text' sx={{ minHeight: 44, fontWeight: 850, color: theme.palette.mode === 'dark' ? '#e8c877' : '#8B4513' }}>{lang === 'ar' ? 'حل النزاعات' : lang === 'he' ? 'יישוב מחלוקות' : 'Dispute help'}</Button>
                        <Button component={RouterLink} to={path.Contact} variant='text' sx={{ minHeight: 44, fontWeight: 850, color: theme.palette.mode === 'dark' ? '#e8c877' : '#8B4513' }}>{lang === 'ar' ? 'تواصل معنا' : lang === 'he' ? 'צרו קשר' : 'Contact us'}</Button>
                    </Stack>
                </Box>
            </Container>
        </Box>
    );
};

export default UserGuidePage;
