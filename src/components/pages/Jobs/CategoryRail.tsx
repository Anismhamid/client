import { FunctionComponent, useEffect, useRef, useState } from 'react';
import { alpha, Box, ButtonBase, IconButton } from '@mui/material';
import ChevronLeftRounded from '@mui/icons-material/ChevronLeftRounded';
import ChevronRightRounded from '@mui/icons-material/ChevronRightRounded';
import { useTranslation } from 'react-i18next';
import { JobCategory } from '../../../interfaces/jobs.types';
import { BRAND_GOLD, BRAND_GRADIENT } from './jobsBrand';
import { CategoryIcon } from './jobsIcons';
import { JOB_CATEGORIES, optLabel } from './Jobsoptions';

interface Props {
    value?: JobCategory;
    onChange: (value?: JobCategory) => void;
}

const Pill: FunctionComponent<{
    active: boolean;
    label: string;
    category?: JobCategory;
    onClick: () => void;
}> = ({ active, label, category, onClick }) => (
    <ButtonBase
        onClick={onClick}
        aria-pressed={active}
        sx={{
            flexShrink: 0,
            gap: 0.75,
            height: 40,
            px: 1.75,
            borderRadius: 999,
            fontSize: 14,
            fontWeight: 600,
            scrollSnapAlign: 'start',
            color: active ? '#fff' : 'text.primary',
            background: active ? BRAND_GRADIENT : 'transparent',
            border: '1px solid',
            borderColor: active ? 'transparent' : 'divider',
            transition: 'border-color 0.2s ease',
            '&:hover': { borderColor: BRAND_GOLD },
            '&:focus-visible': { outline: `2px solid ${BRAND_GOLD}`, outlineOffset: 2 },
        }}
    >
        {category && (
            <Box sx={{ display: 'grid', fontSize: 18, color: active ? '#fff' : BRAND_GOLD }}>
                <CategoryIcon category={category} />
            </Box>
        )}
        {label}
    </ButtonBase>
);

const CategoryRail: FunctionComponent<Props> = ({ value, onChange }) => {
    const { t } = useTranslation();
    const railRef = useRef<HTMLDivElement>(null);
    const [hasOverflow, setHasOverflow] = useState(false);

    useEffect(() => {
        const rail = railRef.current;
        if (!rail) return;

        const updateOverflow = () => {
            setHasOverflow(rail.scrollWidth > rail.clientWidth + 1);
        };

        updateOverflow();
        const observer = new ResizeObserver(updateOverflow);
        observer.observe(rail);

        return () => observer.disconnect();
    }, []);

    const scrollRail = (direction: -1 | 1) => {
        const rail = railRef.current;
        if (!rail) return;

        rail.scrollBy({
            left: direction * Math.min(360, rail.clientWidth * 0.75),
            behavior: 'smooth',
        });
    };

    return (
        <Box
            sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.5,
                mb: 2,
            }}
        >
            {hasOverflow && (
                <IconButton
                    aria-label={t('pages.jobs.rail.scrollRight', 'Scroll categories right')}
                    onClick={() => scrollRail(1)}
                    size='small'
                    sx={{
                        display: { xs: 'none', md: 'inline-flex' },
                        flexShrink: 0,
                        width: 32,
                        height: 32,
                        bgcolor: 'background.paper',
                        border: '1px solid',
                        borderColor: 'divider',
                        boxShadow: 1,
                        '&:hover': { bgcolor: 'background.paper', borderColor: BRAND_GOLD },
                    }}
                >
                    <ChevronRightRounded fontSize='small' />
                </IconButton>
            )}
            <Box
                ref={railRef}
                role='group'
                aria-label={t('pages.jobs.rail.label', 'الأقسام')}
                sx={{
                    flex: 1,
                    minWidth: 0,
                    display: 'flex',
                    gap: 1,
                    py: 0.5,
                    overflowX: 'auto',
                    scrollSnapType: 'x proximity',
                    scrollbarWidth: { xs: 'none', md: 'thin' },
                    scrollbarColor: `${alpha(BRAND_GOLD, 0.65)} transparent`,
                    '&::-webkit-scrollbar': {
                        display: { xs: 'none', md: 'block' },
                        height: 6,
                    },
                    '&::-webkit-scrollbar-thumb': {
                        bgcolor: alpha(BRAND_GOLD, 0.65),
                        borderRadius: 999,
                    },
                    '&::-webkit-scrollbar-track': {
                        bgcolor: 'transparent',
                    },
                    maskImage:
                        'linear-gradient(to right, transparent, #000 20px, #000 calc(100% - 20px), transparent)',
                    px: { xs: 2, sm: 3, md: 0 },
                    mx: { xs: -2, sm: -3, md: 0 },
                    bgcolor: 'transparent',
                    '& > *': { outlineOffset: 2 },
                    color: (theme) => alpha(theme.palette.text.primary, 1),
                }}
            >
                <Pill
                    active={!value}
                    label={t('pages.jobs.rail.all', 'كل الأقسام')}
                    onClick={() => onChange(undefined)}
                />
                {JOB_CATEGORIES.map((o) => (
                    <Pill
                        key={o.value}
                        category={o.value}
                        active={value === o.value}
                        label={optLabel(t, 'categories', o)}
                        onClick={() =>
                            onChange(value === o.value ? undefined : o.value)
                        }
                    />
                ))}
            </Box>
            {hasOverflow && (
                <IconButton
                    aria-label={t('pages.jobs.rail.scrollLeft', 'Scroll categories left')}
                    onClick={() => scrollRail(-1)}
                    size='small'
                    sx={{
                        display: { xs: 'none', md: 'inline-flex' },
                        flexShrink: 0,
                        width: 32,
                        height: 32,
                        bgcolor: 'background.paper',
                        border: '1px solid',
                        borderColor: 'divider',
                        boxShadow: 1,
                        '&:hover': { bgcolor: 'background.paper', borderColor: BRAND_GOLD },
                    }}
                >
                    <ChevronLeftRounded fontSize='small' />
                </IconButton>
            )}
        </Box>
    );
};

export default CategoryRail;