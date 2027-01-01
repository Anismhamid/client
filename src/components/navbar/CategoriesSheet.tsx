import { FunctionComponent, useState } from 'react';
import {
    Box,
    Collapse,
    Drawer,
    IconButton,
    List,
    ListItemButton,
    ListItemText,
    Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { productsAndCategories } from './navCategoryies';
import handleRTL from '../../locales/handleRTL';

interface CategoriesSheetProps {
    open: boolean;
    onClose: () => void;
}

/**
 * Categories as a bottom sheet (mobile) / side drawer (desktop),
 * opened from the labelled "Categories" tab in the bottom bar.
 * Replaces the unlabelled floating arrow that opened a sidebar
 * covering most of the phone screen.
 */
const CategoriesSheet: FunctionComponent<CategoriesSheetProps> = ({
    open,
    onClose,
}) => {
    const { t } = useTranslation();
    const dir = handleRTL();
    const [expanded, setExpanded] = useState<string | false>(false);

    return (
        <Drawer
            anchor='bottom'
            open={open}
            onClose={onClose}
            ModalProps={{ keepMounted: true }}
            slotProps={{
                paper: {
                    sx: {
                        borderStartStartRadius: 24,
                        borderStartEndRadius: 24,
                        maxHeight: '86dvh',
                        pb: 'env(safe-area-inset-bottom)',
                    },
                },
            }}
        >
            <Box dir={dir} sx={{ display: 'flex', flexDirection: 'column', minHeight: 0 }}>
                <Box
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        px: 2,
                        py: 1,
                        borderBottom: '1px solid',
                        borderColor: 'divider',
                    }}
                >
                    <Typography variant='h6' fontWeight={800}>
                        {t('categories.title')}
                    </Typography>
                    <IconButton
                        onClick={onClose}
                        aria-label={t('common.close', 'إغلاق')}
                        sx={{ minWidth: 44, minHeight: 44 }}
                    >
                        <CloseIcon />
                    </IconButton>
                </Box>
                <List sx={{ overflowY: 'auto', p: 1 }}>
                    {productsAndCategories.map((category) => {
                        const label = t(category.labelKey);
                        const hasSubs = category.subCategories.length > 0;
                        const isExpanded = expanded === category.value;
                        return (
                            <Box key={category.value}>
                                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                    <ListItemButton
                                        component={NavLink}
                                        to={category.path}
                                        onClick={onClose}
                                        sx={{ minHeight: 52, borderRadius: 2, flex: 1 }}
                                    >
                                        {category.icon && (
                                            <Box
                                                component='img'
                                                src={category.icon}
                                                alt=''
                                                loading='lazy'
                                                sx={{ width: 36, height: 36, objectFit: 'contain', marginInlineEnd: 1.5 }}
                                            />
                                        )}
                                        <ListItemText primary={label} />
                                    </ListItemButton>
                                    {hasSubs && (
                                        <IconButton
                                            aria-label={label}
                                            aria-expanded={isExpanded}
                                            onClick={() =>
                                                setExpanded(isExpanded ? false : category.value)
                                            }
                                            sx={{ minWidth: 44, minHeight: 44 }}
                                        >
                                            {isExpanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                                        </IconButton>
                                    )}
                                </Box>
                                {hasSubs && (
                                    <Collapse in={isExpanded} unmountOnExit>
                                        <List disablePadding>
                                            {category.subCategories.map((sub) => (
                                                <ListItemButton
                                                    key={sub.path}
                                                    component={NavLink}
                                                    to={sub.path}
                                                    onClick={onClose}
                                                    sx={{
                                                        minHeight: 44,
                                                        borderRadius: 2,
                                                        paddingInlineStart: 7,
                                                    }}
                                                >
                                                    <ListItemText primary={t(sub.labelKey)} />
                                                </ListItemButton>
                                            ))}
                                        </List>
                                    </Collapse>
                                )}
                            </Box>
                        );
                    })}
                </List>
            </Box>
        </Drawer>
    );
};

export default CategoriesSheet;
