import { IconButton, useTheme } from '@mui/material';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';
import ChevronLeftRoundedIcon from '@mui/icons-material/ChevronLeftRounded';
import { useTranslation } from 'react-i18next';
import handleRTL from '../../locales/handleRTL';
import { BRAND } from './theme/brand';

interface FloatingToggleProps {
    open: boolean;
    setOpen: React.Dispatch<React.SetStateAction<boolean>>;
    SIDEBAR_WIDTH: number;
    BUTTON_SIZE: number;
    COLLAPSED_WIDTH: number;
}

const FloatingToggle = ({
    open,
    setOpen,
    SIDEBAR_WIDTH,
    BUTTON_SIZE,
    COLLAPSED_WIDTH,
}: FloatingToggleProps) => {
    const { t } = useTranslation();
    const direction = handleRTL();
    const theme = useTheme();

    // السايدبار على inline-end: LTR = يمين، RTL = يسار
    // مسكّر → السهم لجوّا (يفتح) | مفتوح → السهم لبرّا (يسكّر)
    const isRtl = direction === 'rtl';
    const showRightArrow = isRtl ? !open : open;

    return (
        <IconButton
            onClick={() => setOpen((prev) => !prev)}
            aria-label={open ? t('common.close') : t('categories.title')}
            aria-expanded={open}
            sx={{
                position: 'fixed',
                top: { xs: 'auto', md: '8%' },
                bottom: {
                    xs: 'calc(84px + env(safe-area-inset-bottom))',
                    md: 'auto',
                },
                insetInlineEnd: {
                    xs: 16,
                    md: open
                        ? SIDEBAR_WIDTH
                        : (COLLAPSED_WIDTH - BUTTON_SIZE - 8) / 2,
                },
                zIndex: theme.zIndex.drawer - 1,
                width: { xs: 48, md: BUTTON_SIZE + 8 },
                height: { xs: 48, md: BUTTON_SIZE + 8 },
                borderRadius: '50%',
                background: {
                    xs: BRAND.gradient,
                    md: theme.palette.background.paper,
                },
                color: { xs: '#fff', md: 'text.primary' },
                border: '1px solid',
                borderColor: 'divider',
                boxShadow: { xs: 4, md: 2 },
                transition: 'inset-inline-end 200ms ease-in-out',
                overflow: 'hidden',
                '&:hover': {
                    background: {
                        xs: BRAND.gradient,
                        md: theme.palette.background.paper,
                    },
                },
            }}
        >
            {showRightArrow ? (
                <ChevronRightRoundedIcon fontSize='small' />
            ) : (
                <ChevronLeftRoundedIcon fontSize='small' />
            )}
        </IconButton>
    );
};

export default FloatingToggle;
