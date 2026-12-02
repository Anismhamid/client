import { Dispatch, SetStateAction, useMemo, useState } from 'react';
import {
    alpha,
    Backdrop,
    Box,
    IconButton,
    InputAdornment,
    List,
    ListItemButton,
    TextField,
    Typography,
    Collapse,
    Tooltip,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import CategoryOutlinedIcon from '@mui/icons-material/CategoryOutlined';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import { NavLink, useLocation } from 'react-router-dom';
import { productsAndCategories, NavCategory } from './navCategoryies';
import { useTranslation } from 'react-i18next';
import handleRTL from '../../locales/handleRTL';
import FloatingToggle from './FloatingToggle';
import { BRAND } from './theme/brand';

// --- Constants ---
export const CATEGORY_NAV_WIDTH = 310;
export const CATEGORY_NAV_COLLAPSED_WIDTH = 72;
const BUTTON_SIZE = 32;
const NAVBAR_HEIGHT = { xs: 64, md: 72 };

interface ChipNavigationProps {
    open: boolean;
    setOpen: Dispatch<SetStateAction<boolean>>;
}

// --- Sub-Component: Single Category Item ---
interface CategoryItemProps {
    category: NavCategory;
    isExpanded: boolean;
    collapsed: boolean;
    tooltipPlacement: 'left' | 'right';
    onToggle: (value: string) => void;
    onClose: () => void;
    t: (key: string) => string;
}

const CategoryItem = ({
    category,
    isExpanded,
    collapsed,
    tooltipPlacement,
    onToggle,
    onClose,
    t,
}: CategoryItemProps) => {
    const hasSubs = !!category.subCategories?.length;
    const label = t(category.labelKey);

    return (
        <Box sx={{ mb: 0.5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                    <NavLink
                        to={category.path}
                        onClick={onClose}
                        style={{ textDecoration: 'none', color: 'inherit' }}
                    >
                        {({ isActive }) => (
                            <Tooltip
                                title={collapsed ? label : ''}
                                placement={tooltipPlacement}
                                arrow
                            >
                                <ListItemButton
                                    selected={isActive}
                                    sx={{
                                        gap: 1,
                                        minHeight: 52,
                                        borderRadius: 2.5,
                                        px: 1.25,
                                        justifyContent: collapsed
                                            ? 'center'
                                            : 'flex-start',
                                        borderInlineStart: isActive
                                            ? `3px solid ${BRAND.gold}`
                                            : '3px solid transparent',
                                        '&.Mui-selected': {
                                            bgcolor: alpha(BRAND.gold, 0.12),
                                            color: 'text.primary',
                                            '&:hover': {
                                                bgcolor: alpha(BRAND.gold, 0.18),
                                            },
                                        },
                                        '&:hover': {
                                            bgcolor: alpha(BRAND.gold, 0.07),
                                        },
                                        '&.Mui-focusVisible': {
                                            outline: `3px solid ${alpha(BRAND.gold, 0.5)}`,
                                            outlineOffset: 2,
                                        },
                                    }}
                                >
                                    <Box
                                        component='img'
                                        src={category.icon}
                                        alt={label}
                                        loading='lazy'
                                        sx={{
                                            width: 38,
                                            height: 38,
                                            objectFit: 'contain',
                                            flexShrink: 0,
                                            marginInlineStart: collapsed
                                                ? 0
                                                : 1.5,
                                        }}
                                    />
                                    {!collapsed && (
                                        <Typography
                                            sx={{
                                                fontSize: '0.9rem',
                                                fontWeight: isActive
                                                    ? 700
                                                    : 500,
                                                textAlign: 'start',
                                                whiteSpace: 'nowrap',
                                                overflow: 'hidden',
                                                textOverflow: 'ellipsis',
                                                marginInlineStart: 1,
                                            }}
                                        >
                                            {label}
                                        </Typography>
                                    )}
                                </ListItemButton>
                            </Tooltip>
                        )}
                    </NavLink>
                </Box>

                {/* Expand/Collapse Arrow */}
                {hasSubs && !collapsed && (
                    <IconButton
                        size='small'
                        aria-label={
                            isExpanded
                                ? t('common.collapse')
                                : t('common.expand')
                        }
                        onClick={(e) => {
                            e.stopPropagation();
                            e.preventDefault();
                            onToggle(category.value);
                        }}
                        sx={{ flexShrink: 0, marginInlineEnd: 0.5 }}
                    >
                        {isExpanded ? (
                            <ExpandLessIcon fontSize='small' />
                        ) : (
                            <ExpandMoreIcon fontSize='small' />
                        )}
                    </IconButton>
                )}
            </Box>

            {/* Subcategories */}
            {hasSubs && !collapsed && (
                <Collapse in={isExpanded} unmountOnExit>
                    <List component='div' disablePadding>
                        {category.subCategories!.map((sub) => (
                            <NavLink
                                key={`${category.value}-${sub.path}`}
                                to={sub.path}
                                onClick={onClose}
                                style={{
                                    textDecoration: 'none',
                                    color: 'inherit',
                                }}
                            >
                                {({ isActive }) => (
                                    <ListItemButton
                                        selected={isActive}
                                        sx={{
                                            paddingInlineStart: 4,
                                            py: 0.85,
                                            borderRadius: 2,
                                            mb: 0.25,
                                            minHeight: 40,
                                            '&.Mui-selected': {
                                                bgcolor: alpha(BRAND.gold, 0.08),
                                                color: BRAND.brown,
                                            },
                                            '&:hover': {
                                                bgcolor: alpha(BRAND.gold, 0.06),
                                            },
                                        }}
                                    >
                                        <Typography
                                            sx={{
                                                fontSize: '0.8rem',
                                                fontWeight: isActive
                                                    ? 600
                                                    : 400,
                                                textAlign: 'start',
                                                whiteSpace: 'nowrap',
                                                overflow: 'hidden',
                                                textOverflow: 'ellipsis',
                                            }}
                                        >
                                            {t(sub.labelKey)}
                                        </Typography>
                                    </ListItemButton>
                                )}
                            </NavLink>
                        ))}
                    </List>
                </Collapse>
            )}
        </Box>
    );
};

// --- Main Component ---
const ChipNavigation = ({ open, setOpen }: ChipNavigationProps) => {
    const { t, i18n } = useTranslation();
    const { pathname } = useLocation();
    const [expandedCategory, setExpandedCategory] = useState<
        string | false | null
    >(null);
    const [searchQuery, setSearchQuery] = useState('');

    const dir = handleRTL();
    const isRTL = dir === 'rtl';
    const hideOnAuthPage =
        pathname === '/login' ||
        pathname === '/register' ||
        pathname === '/password-recover' ||
        pathname.startsWith('/reset-password/');

    const currentCategory = productsAndCategories.find(
        (category) =>
            pathname === category.path ||
            pathname.startsWith(`${category.path}/`),
    );

    const filteredCategories = useMemo<NavCategory[]>(() => {
        const query = searchQuery.trim().toLocaleLowerCase(i18n.language);
        if (!query) return productsAndCategories;

        return productsAndCategories.flatMap((category) => {
            const categoryMatches = t(category.labelKey)
                .toLocaleLowerCase(i18n.language)
                .includes(query);
            const subCategories = categoryMatches
                ? category.subCategories
                : category.subCategories.filter((subcategory) =>
                      t(subcategory.labelKey)
                          .toLocaleLowerCase(i18n.language)
                          .includes(query),
                  );

            return categoryMatches || subCategories.length > 0
                ? [{ ...category, subCategories }]
                : [];
        });
    }, [i18n.language, searchQuery, t]);

    // Only used on xs, where the closed sidebar is fully hidden
    const closedTranslate = isRTL ? '-100%' : '100%';
    const collapsed = !open;

    const isCategoryExpanded = (value: string) =>
        expandedCategory === null
            ? Boolean(searchQuery.trim()) || currentCategory?.value === value
            : expandedCategory === value;

    const handleCategoryToggle = (value: string) => {
        setExpandedCategory(isCategoryExpanded(value) ? false : value);
    };

    const handleClose = () => {
        setOpen(false);
    };

    const handleNavigate = () => {
        setOpen(false);
        setExpandedCategory(null);
        setSearchQuery('');
    };

    return (
        <>
            {open && !hideOnAuthPage && (
                <Backdrop
                    open
                    onClick={handleClose}
                    sx={{
                        display: { xs: 'block', md: 'none' },
                        top: NAVBAR_HEIGHT.xs,
                        bgcolor: 'rgba(18, 22, 28, 0.42)',
                        zIndex: 1049,
                    }}
                />
            )}

            {!hideOnAuthPage && (
                <FloatingToggle
                    BUTTON_SIZE={BUTTON_SIZE}
                    SIDEBAR_WIDTH={CATEGORY_NAV_WIDTH}
                    COLLAPSED_WIDTH={CATEGORY_NAV_COLLAPSED_WIDTH}
                    open={open}
                    setOpen={setOpen}
                />
            )}

            <Box
                component='nav'
                aria-label={t('categories.title')}
                dir={dir}
                sx={{
                    position: 'fixed',
                    top: NAVBAR_HEIGHT,
                    insetInlineEnd: 0,
                    width: open
                        ? CATEGORY_NAV_WIDTH
                        : CATEGORY_NAV_COLLAPSED_WIDTH,
                    height: {
                        xs: `calc(100dvh - ${NAVBAR_HEIGHT.xs}px)`,
                        md: `calc(100dvh - ${NAVBAR_HEIGHT.md}px)`,
                    },
                    bgcolor: 'background.paper',
                    borderInlineStart: '1px solid',
                    borderColor: 'divider',
                    display: hideOnAuthPage ? 'none' : 'flex',
                    flexDirection: 'column',
                    boxShadow: {
                        xs: open
                            ? '-12px 12px 36px rgba(18,22,28,0.18)'
                            : 'none',
                        lg: open ? '-8px 12px 28px rgba(18,22,28,0.12)' : 'none',
                    },
                    zIndex: 1050,
                    overflow: 'hidden',
                    // xs: hidden when closed (as before) — md+: icon rail
                    transform: {
                        xs: open
                            ? 'translateX(0)'
                            : `translateX(${closedTranslate})`,
                        md: 'none',
                    },
                    visibility: {
                        xs: open ? 'visible' : 'hidden',
                        md: 'visible',
                    },
                    pointerEvents: { xs: open ? 'auto' : 'none', md: 'auto' },
                    transition:
                        'width 220ms ease, transform 220ms ease, visibility 220ms',
                }}
            >
                {/* Sidebar Header */}
                <Box
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: collapsed ? 'center' : 'space-between',
                        gap: 1,
                        px: collapsed ? 1 : 1.5,
                        py: 1.25,
                        minHeight: 64,
                        flexShrink: 0,
                        bgcolor: 'background.paper',
                        borderBottom: '1px solid',
                        borderColor: 'divider',
                        backgroundImage: `linear-gradient(135deg, ${alpha(BRAND.gold, 0.08)}, transparent 70%)`,
                    }}
                >
                    <Box
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: collapsed ? 'center' : 'flex-start',
                            gap: 1,
                            minWidth: 0,
                        }}
                    >
                        <Box
                            sx={{
                                width: 36,
                                height: 36,
                                display: 'grid',
                                placeItems: 'center',
                                flexShrink: 0,
                                borderRadius: 2,
                                color: BRAND.brown,
                                bgcolor: alpha(BRAND.gold, 0.12),
                            }}
                        >
                            <CategoryOutlinedIcon fontSize='small' />
                        </Box>
                        {!collapsed && (
                            <Typography
                                variant='subtitle1'
                                fontWeight={800}
                                noWrap
                            >
                                {t('categories.title')}
                            </Typography>
                        )}
                    </Box>

                    {!collapsed && (
                        <IconButton
                            size='small'
                            onClick={handleClose}
                            aria-label={t('common.close')}
                            sx={{ flexShrink: 0 }}
                        >
                            <CloseRoundedIcon fontSize='small' />
                        </IconButton>
                    )}
                </Box>

                {!collapsed && (
                    <Box sx={{ px: 1.25, py: 1.25 }}>
                        <TextField
                            fullWidth
                            size='small'
                            value={searchQuery}
                            onChange={(event) =>
                                setSearchQuery(event.target.value)
                            }
                            placeholder={t('categories.searchPlaceholder')}
                            inputProps={{
                                'aria-label': t(
                                    'categories.searchPlaceholder',
                                ),
                            }}
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position='start'>
                                        <SearchRoundedIcon
                                            fontSize='small'
                                            color='action'
                                        />
                                    </InputAdornment>
                                ),
                            }}
                            sx={{
                                '& .MuiOutlinedInput-root': {
                                    borderRadius: 2.5,
                                    bgcolor: 'action.hover',
                                    '& fieldset': { borderColor: 'transparent' },
                                    '&:hover fieldset': {
                                        borderColor: alpha(BRAND.gold, 0.45),
                                    },
                                    '&.Mui-focused fieldset': {
                                        borderColor: BRAND.gold,
                                    },
                                },
                            }}
                        />
                    </Box>
                )}

                {/* Sidebar List */}
                <List
                    disablePadding
                    sx={{
                        p: 1,
                        flex: 1,
                        minHeight: 0,
                        overflowY: 'auto',
                        overflowX: 'hidden',
                    }}
                >
                    {filteredCategories.map((category) => (
                        <CategoryItem
                            key={category.value}
                            category={category}
                            isExpanded={isCategoryExpanded(category.value)}
                            collapsed={collapsed}
                            tooltipPlacement={isRTL ? 'right' : 'left'}
                            onToggle={handleCategoryToggle}
                            onClose={handleNavigate}
                            t={t}
                        />
                    ))}
                    {filteredCategories.length === 0 && (
                        <Typography
                            role='status'
                            color='text.secondary'
                            variant='body2'
                            sx={{ px: 1.5, py: 3, textAlign: 'center' }}
                        >
                            {t('categories.noResults')}
                        </Typography>
                    )}
                </List>
            </Box>
        </>
    );
};

export default ChipNavigation;
