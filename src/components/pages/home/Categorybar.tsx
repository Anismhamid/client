import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
    Box,
    ButtonBase,
    Container,
    IconButton,
    Typography,
    useTheme,
} from '@mui/material';
import CategoryOutlinedIcon from '@mui/icons-material/CategoryOutlined';
import ApartmentOutlinedIcon from '@mui/icons-material/ApartmentOutlined';
import ChairOutlinedIcon from '@mui/icons-material/ChairOutlined';
import DirectionsCarOutlinedIcon from '@mui/icons-material/DirectionsCarOutlined';
import HandymanOutlinedIcon from '@mui/icons-material/HandymanOutlined';
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined';
import PhoneIphoneOutlinedIcon from '@mui/icons-material/PhoneIphoneOutlined';
import StorefrontOutlinedIcon from '@mui/icons-material/StorefrontOutlined';
import WorkOutlineOutlinedIcon from '@mui/icons-material/WorkOutlineOutlined';
import ChevronLeftRoundedIcon from '@mui/icons-material/ChevronLeftRounded';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';
import AppsRoundedIcon from '@mui/icons-material/AppsRounded';
import ChildCareOutlinedIcon from '@mui/icons-material/ChildCareOutlined';
import CleaningServicesOutlinedIcon from '@mui/icons-material/CleaningServicesOutlined';
import DirectionsBikeOutlinedIcon from '@mui/icons-material/DirectionsBikeOutlined';
import ElectricCarOutlinedIcon from '@mui/icons-material/ElectricCarOutlined';
import FitnessCenterOutlinedIcon from '@mui/icons-material/FitnessCenterOutlined';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import MusicNoteOutlinedIcon from '@mui/icons-material/MusicNoteOutlined';
import PaletteOutlinedIcon from '@mui/icons-material/PaletteOutlined';
import PetsOutlinedIcon from '@mui/icons-material/PetsOutlined';
import PhotoCameraOutlinedIcon from '@mui/icons-material/PhotoCameraOutlined';
import CheckroomOutlinedIcon from '@mui/icons-material/CheckroomOutlined';
import SpaOutlinedIcon from '@mui/icons-material/SpaOutlined';
import SportsEsportsOutlinedIcon from '@mui/icons-material/SportsEsportsOutlined';
import TwoWheelerOutlinedIcon from '@mui/icons-material/TwoWheelerOutlined';
import WatchOutlinedIcon from '@mui/icons-material/WatchOutlined';
import YardOutlinedIcon from '@mui/icons-material/YardOutlined';
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined';
import PrecisionManufacturingOutlinedIcon from '@mui/icons-material/PrecisionManufacturingOutlined';
import ConstructionOutlinedIcon from '@mui/icons-material/ConstructionOutlined';
import BusinessCenterOutlinedIcon from '@mui/icons-material/BusinessCenterOutlined';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import SealBadge from './SealBadge';
import { BRAND } from '../../navbar/theme/brand';
import { productsAndCategories } from '../../navbar/navCategoryies';

export interface CategoryItem {
    name: string;
    count: number;
}

interface CategoryBarProps {
    categories: CategoryItem[];
    selected: string | null;
    onSelect: (name: string | null) => void;
    total: number;
}

interface CategoryChip {
    key: string | null;
    label: string;
    count: number;
}

const CATEGORY_ICONS: Record<string, typeof CategoryOutlinedIcon> = {
    House: HomeOutlinedIcon,
    Garden: YardOutlinedIcon,
    Electronics: PhoneIphoneOutlinedIcon,
    Kids: ChildCareOutlinedIcon,
    Baby: ChildCareOutlinedIcon,
    Beauty: SpaOutlinedIcon,
    Cleaning: CleaningServicesOutlinedIcon,
    Health: FitnessCenterOutlinedIcon,
    Watches: WatchOutlinedIcon,
    MenClothes: CheckroomOutlinedIcon,
    WomenClothes: CheckroomOutlinedIcon,
    WomenBags: StorefrontOutlinedIcon,
    Cars: DirectionsCarOutlinedIcon,
    Motorcycles: TwoWheelerOutlinedIcon,
    Trucks: LocalShippingOutlinedIcon,
    Bikes: DirectionsBikeOutlinedIcon,
    ElectricVehicles: ElectricCarOutlinedIcon,
    Art: PaletteOutlinedIcon,
    Gaming: SportsEsportsOutlinedIcon,
    RealEstate: ApartmentOutlinedIcon,
    Pets: PetsOutlinedIcon,
    Furniture: ChairOutlinedIcon,
    Cameras: PhotoCameraOutlinedIcon,
    Books: MenuBookOutlinedIcon,
    MusicalInstruments: MusicNoteOutlinedIcon,
    ConstructionEquipment: ConstructionOutlinedIcon,
    IndustrialEquipment: PrecisionManufacturingOutlinedIcon,
    WeldingEquipment: HandymanOutlinedIcon,
    OfficeEquipment: BusinessCenterOutlinedIcon,
    Services: HandymanOutlinedIcon,
    Jobs: WorkOutlineOutlinedIcon,
    Business: StorefrontOutlinedIcon,
};

const CATEGORY_COLORS: Record<string, string> = {
    House: '#8A4B1F', Garden: '#3F6B3A', Electronics: '#38677D', Kids: '#A15C7A',
    Baby: '#B06A8A', Beauty: '#9A5B8F', Cleaning: '#2F6B5C', Health: '#4C7A4C',
    Watches: '#7A5C2E', MenClothes: '#5B6570', WomenClothes: '#9A5B6B', WomenBags: '#8B4513',
    Cars: '#8A6508', Motorcycles: '#6B5B73', Trucks: '#6F655B', Bikes: '#3E7B6A',
    ElectricVehicles: '#2E7D6B', Art: '#8A5A9E', Gaming: '#5B5F97', RealEstate: '#3F6B3A',
    Pets: '#A66A2C', Furniture: '#8A4B1F', Cameras: '#4A6572', Books: '#7A4E2D',
    MusicalInstruments: '#7A5C8E', ConstructionEquipment: '#B26A00',
    IndustrialEquipment: '#5F6B73', WeldingEquipment: '#A15C2E',
    OfficeEquipment: '#38677D', Services: '#2F6B5C', Jobs: '#8B4513', Business: '#B8860B',
};

const CategoryBar = ({
    categories,
    selected,
    onSelect,
    total,
}: CategoryBarProps) => {
    const { t, i18n } = useTranslation();
    const theme = useTheme();
    const navigate = useNavigate();
    const isRTL = theme.direction === 'rtl';

    const numberFormatter = useMemo(
        () =>
            new Intl.NumberFormat(i18n.resolvedLanguage || i18n.language, {
                notation: 'standard',
                maximumFractionDigits: 0,
            }),
        [i18n.language, i18n.resolvedLanguage],
    );

    const chips = useMemo<CategoryChip[]>(() => {
        // بس الفئات اللي فيها إعلانات فعلاً (مرتبة بالأكثر) + «كل
        // الفئات» دايماً. قبل هيك كل الفئات المعرفة بتنعرض وأغلبها 0
        // وبتزحم القسم. الفئة المختارة بتضل ظاهرة حتى لو صارت 0
        // بعد تحديث، عشان ما يضل فلتر شغال بدون chip يبينه.
        const allLabel =
            i18n.language?.startsWith('he')
                ? 'כל הקטגוריות'
                : i18n.language?.startsWith('en')
                  ? 'All categories'
                  : 'كل الفئات';
        const visible = categories
            .filter((c) => c.count > 0 || c.name === selected)
            .sort((a, b) => b.count - a.count);
        return [
            { key: null, label: allLabel, count: total },
            ...visible.map((c) => ({
                key: c.name,
                label: t(`categories.${c.name}.label`, {
                    defaultValue: c.name,
                }),
                count: c.count,
            })),
        ];
    }, [categories, total, selected, t, i18n.language]);

    const selectedDefinition = useMemo(
        () => productsAndCategories.find((c) => c.value === selected),
        [selected],
    );

    // ───────── Scroller logic ─────────
    const scrollerRef = useRef<HTMLDivElement>(null);
    const [edge, setEdge] = useState({ prev: false, next: false });
    const drag = useRef({ active: false, startX: 0, startScroll: 0, moved: false });

    const updateEdges = useCallback(() => {
        const el = scrollerRef.current;
        if (!el) return;
        const max = el.scrollWidth - el.clientWidth;
        const pos = Math.abs(el.scrollLeft); // يشتغل بـ LTR وRTL
        setEdge({ prev: pos > 2, next: pos < max - 2 });
    }, []);

    useEffect(() => {
        const el = scrollerRef.current;
        if (!el) return;
        updateEdges();
        el.addEventListener('scroll', updateEdges, { passive: true });
        const ro = new ResizeObserver(updateEdges);
        ro.observe(el);
        return () => {
            el.removeEventListener('scroll', updateEdges);
            ro.disconnect();
        };
    }, [updateEdges, chips]);

    // dir: 1 = نحو النهاية، -1 = نحو البداية
    const scrollByDir = (dir: 1 | -1) => {
        const el = scrollerRef.current;
        if (!el) return;
        el.scrollBy({
            left: dir * (isRTL ? -1 : 1) * el.clientWidth * 0.7,
            behavior: 'smooth',
        });
    };

    const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
        if (e.pointerType !== 'mouse' || e.button !== 0) return;
        const el = scrollerRef.current;
        if (!el) return;
        drag.current = {
            active: true,
            startX: e.clientX,
            startScroll: el.scrollLeft,
            moved: false,
        };
        el.style.scrollBehavior = 'auto';
    };

    const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
        const d = drag.current;
        const el = scrollerRef.current;
        if (!d.active || !el) return;
        const dx = e.clientX - d.startX;
        if (Math.abs(dx) > 5) d.moved = true;
        if (d.moved) el.scrollLeft = d.startScroll - dx;
    };

    const endDrag = () => {
        drag.current.active = false;
        if (scrollerRef.current) scrollerRef.current.style.scrollBehavior = 'smooth';
    };

    // إذا كان سحب، ما تفعّل الضغط على الـ chip
    const onClickCapture = (e: React.MouseEvent) => {
        if (drag.current.moved) {
            e.preventDefault();
            e.stopPropagation();
            drag.current.moved = false;
        }
    };

    // ما في إعلانات = ما في فلاتر تعرضها (بس «كل الفئات» لحالها زحمة)
    if (chips.length <= 1) return null;

    const eyebrow = t('categories.eyebrow', { defaultValue: 'تصفح حسب الفئة' });
    const sectionLabel = t('categories.filterBy', {
        defaultValue: 'تصفية الإعلانات حسب الفئة',
    });

    return (
        <Container
            maxWidth='lg'
            sx={{
                px: { xs: 1.5, sm: 3, md: 4 },
                pt: { xs: 2.5, md: 3.5 },
                pb: 0.5,
            }}
        >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, mb: 1.75 }}>
                <SealBadge size={30} rotate={-6} tone='outline'>
                    <CategoryOutlinedIcon sx={{ fontSize: 16, color: BRAND.brown }} />
                </SealBadge>

                <Box sx={{ minWidth: 0 }}>
                    <Typography
                        variant='overline'
                        sx={{
                            display: 'block',
                            fontWeight: 800,
                            fontSize: '0.76rem',
                            lineHeight: 1.7,
                            letterSpacing: isRTL ? 0 : 0.7,
                            color: 'text.secondary',
                        }}
                    >
                        {eyebrow}
                    </Typography>

                    <Typography
                        variant='body2'
                        sx={{
                            color: 'text.primary',
                            fontWeight: 700,
                            fontSize: { xs: '0.9rem', sm: '0.95rem' },
                        }}
                    >
                        {sectionLabel}
                    </Typography>
                </Box>
            </Box>

            <Box
                role='group'
                aria-label={sectionLabel}
                sx={{ position: 'relative', width: '100%', minWidth: 0 }}
            >
                {(['prev', 'next'] as const).map((side) => {
                    const visible = edge[side];
                    const isPrev = side === 'prev';
                    const pointsRight = isPrev ? isRTL : !isRTL;
                    return (
                        <Box
                            key={side}
                            sx={{
                                display: { xs: 'none', md: 'flex' },
                                position: 'absolute',
                                top: 0,
                                bottom: 0,
                                [isPrev ? 'insetInlineStart' : 'insetInlineEnd']: 0,
                                zIndex: 2,
                                alignItems: 'center',
                                width: 64,
                                justifyContent: isPrev ? 'flex-start' : 'flex-end',
                                pointerEvents: 'none',
                                opacity: visible ? 1 : 0,
                                transition: 'opacity 180ms ease',
                                background: `linear-gradient(to ${
                                    (isPrev ? isRTL : !isRTL) ? 'left' : 'right'
                                }, ${theme.palette.background.default} 35%, transparent)`,
                            }}
                        >
                            <IconButton
                                size='small'
                                aria-label={isPrev ? 'السابق' : 'التالي'}
                                tabIndex={visible ? 0 : -1}
                                onClick={() => scrollByDir(isPrev ? -1 : 1)}
                                sx={{
                                    pointerEvents: visible ? 'auto' : 'none',
                                    bgcolor: 'background.paper',
                                    border: '1px solid',
                                    borderColor: 'divider',
                                    boxShadow: `0 2px 8px ${BRAND.ledger(0.15)}`,
                                    '&:hover': {
                                        bgcolor: 'background.paper',
                                        borderColor: BRAND.brown,
                                    },
                                }}
                            >
                                {pointsRight ? (
                                    <ChevronRightRoundedIcon fontSize='small' />
                                ) : (
                                    <ChevronLeftRoundedIcon fontSize='small' />
                                )}
                            </IconButton>
                        </Box>
                    );
                })}

                <Box
                    ref={scrollerRef}
                    onPointerDown={onPointerDown}
                    onPointerMove={onPointerMove}
                    onPointerUp={endDrag}
                    onPointerLeave={endDrag}
                    onClickCapture={onClickCapture}
                    sx={{
                        display: 'flex',
                        flexDirection: 'row',
                        alignItems: 'center',
                        flexWrap: 'nowrap',
                        gap: { xs: 0.7, sm: 0.9 },
                        overflowX: 'auto',
                        overflowY: 'hidden',
                        py: 0.75,
                        px: 0.25,
                        scrollBehavior: 'smooth',
                        scrollSnapType: 'x proximity',
                        WebkitOverflowScrolling: 'touch',
                        overscrollBehaviorX: 'contain',
                        scrollbarWidth: 'none',
                        '&::-webkit-scrollbar': { display: 'none' },
                        cursor: 'grab',
                        '&:active': { cursor: 'grabbing' },
                        userSelect: 'none',
                    }}
                >
                    {chips.map(({ key, label, count }) => {
                        const active = selected === key;

                        return (
                            <ButtonBase
                                key={key ?? '__all'}
                                type='button'
                                aria-pressed={active}
                                aria-label={`${label} (${numberFormatter.format(count)})`}
                                onClick={() => {
                                    if (!active) onSelect(key);
                                }}
                                sx={{
                                    flex: '0 0 auto',
                                    scrollSnapAlign: 'start',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: 0.75,
                                    minHeight: 44,
                                    px: { xs: 1.1, sm: 1.4 },
                                    py: 0.55,
                                    borderRadius: '999px',
                                    border: '1px solid',
                                    borderColor: active ? BRAND.brown : 'divider',
                                    color: active ? '#fff' : 'text.primary',
                                    background: active ? BRAND.gradient : 'background.paper',
                                    boxShadow: active
                                        ? `0 3px 12px ${BRAND.ledger(0.15)}`
                                        : 'none',
                                    fontSize: '0.84rem',
                                    fontWeight: active ? 800 : 600,
                                    whiteSpace: 'nowrap',
                                    lineHeight: 1.5,
                                    transition:
                                        'background-color 180ms ease, border-color 180ms ease, box-shadow 180ms ease, transform 180ms ease',
                                    '&:hover': {
                                        borderColor: BRAND.brown,
                                        background: active
                                            ? BRAND.gradient
                                            : BRAND.ledger(0.06),
                                        boxShadow: `0 2px 8px ${BRAND.ledger(0.1)}`,
                                    },
                                    '&:active': { transform: 'scale(0.97)' },
                                    '&.Mui-focusVisible': {
                                        outline: `3px solid ${BRAND.brown}`,
                                        outlineOffset: 3,
                                    },
                                    '@media (prefers-reduced-motion: reduce)': {
                                        transition: 'none',
                                        '&:active': { transform: 'none' },
                                    },
                                }}
                            >
                                {(() => {
                                    const Icon = key ? CATEGORY_ICONS[key] ?? CategoryOutlinedIcon : AppsRoundedIcon;
                                    return (
                                        <Box
                                            component='span'
                                            aria-hidden
                                            sx={{
                                                display: 'inline-flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                width: 28,
                                                height: 28,
                                                flexShrink: 0,
                                                borderRadius: '50%',
                                                color: active ? '#fff' : (key ? (CATEGORY_COLORS[key] ?? BRAND.gold) : BRAND.saddle),
                                                backgroundColor: active ? 'rgba(255,255,255,0.18)' : 'rgba(184,134,11,0.12)',
                                            }}
                                        >
                                            <Icon sx={{ fontSize: 17 }} />
                                        </Box>
                                    );
                                })()}
                                <Box
                                    component='span'
                                    sx={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        minWidth: 0,
                                    }}
                                >
                                    {label}
                                </Box>

                                <Box
                                    component='span'
                                    sx={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        minWidth: 23,
                                        height: 23,
                                        px: 0.65,
                                        borderRadius: '999px',
                                        fontSize: '0.7rem',
                                        fontWeight: 800,
                                        fontVariantNumeric: 'tabular-nums',
                                        color: active ? '#fff' : 'text.secondary',
                                        backgroundColor: active
                                            ? 'rgba(255,255,255,0.18)'
                                            : 'action.hover',
                                    }}
                                >
                                    {numberFormatter.format(
                                        Number.isFinite(count) ? count : 0,
                                    )}
                                </Box>
                            </ButtonBase>
                        );
                    })}
                </Box>
            </Box>
            {selectedDefinition && selectedDefinition.subCategories.length > 0 && (
                <Box
                    role='group'
                    aria-label={t('categories.subCategories', { defaultValue: 'الفئات الفرعية' })}
                    sx={{
                        mt: 1.25,
                        p: { xs: 1.25, sm: 1.5 },
                        borderRadius: '20px',
                        border: '1px solid',
                        borderColor: 'divider',
                        bgcolor: 'background.paper',
                        boxShadow: '0 18px 45px -30px rgba(92,58,18,0.45)',
                    }}
                >
                    <Typography variant='subtitle2' fontWeight={850} sx={{ mb: 1 }}>
                        {t(selectedDefinition.labelKey)} · {t('categories.subCategories', { defaultValue: 'الفئات الفرعية' })}
                    </Typography>
                    <Box sx={{ display: 'flex', flexWrap: { xs: 'nowrap', sm: 'wrap' }, gap: 1, overflowX: { xs: 'auto', sm: 'visible' }, pb: { xs: 0.5, sm: 0 }, scrollbarWidth: 'none', '&::-webkit-scrollbar': { display: 'none' } }}>
                        <ButtonBase
                            type='button'
                            aria-pressed={true}
                            onClick={() => navigate(selectedDefinition.path)}
                            sx={{ flex: '0 0 auto', minHeight: 44, px: 2, borderRadius: '999px', color: '#fff', background: BRAND.gradient, fontWeight: 850, whiteSpace: 'nowrap' }}
                        >
                            {i18n.language?.startsWith('en') ? 'All' : i18n.language?.startsWith('he') ? 'הכול' : 'الكل'} · {t(selectedDefinition.labelKey)}
                        </ButtonBase>
                        {selectedDefinition.subCategories.map((sub) => (
                            <ButtonBase
                                key={sub.value}
                                type='button'
                                aria-pressed={false}
                                onClick={() => navigate(sub.path)}
                                sx={{
                                    flex: '0 0 auto', minHeight: 44, px: 2, borderRadius: '999px',
                                    border: '1px solid', borderColor: 'divider', bgcolor: 'background.default',
                                    color: 'text.primary', fontWeight: 700, whiteSpace: 'nowrap',
                                    '&:hover': { borderColor: BRAND.gold, bgcolor: 'rgba(184,134,11,0.10)' },
                                    '&.Mui-focusVisible': { outline: `3px solid ${BRAND.gold}`, outlineOffset: 2 },
                                }}
                            >
                                {t(sub.labelKey, { defaultValue: sub.value })}
                            </ButtonBase>
                        ))}
                    </Box>
                </Box>
            )}
        </Container>
    );
};

export default memo(CategoryBar);