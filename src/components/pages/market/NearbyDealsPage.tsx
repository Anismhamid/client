import {
    FunctionComponent,
    useEffect,
    useMemo,
    useRef,
    useState,
} from 'react';
import {
    Alert,
    Box,
    Button,
    Card,
    CardActionArea,
    CardContent,
    CardMedia,
    Chip,
    CircularProgress,
    Container,
    FormControl,
    InputLabel,
    MenuItem,
    Select,
    Stack,
    Typography,
} from '@mui/material';
import PlaceIcon from '@mui/icons-material/Place';
import MyLocationIcon from '@mui/icons-material/MyLocation';
import { Link as RouterLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import {
    getNearbyDeals,
    NearbyCenter,
    NearbyItem,
    normalizeNearbyItem,
    personImageUrl,
} from '../../../services/marketInsights';
import { getKnownCities } from '../../../services/marketInsights';
import { postsCategory, categoryLabels } from '../../../interfaces/postsCategoeis';
import { Category } from '../../../interfaces/categories';
import { productsPathes } from '../../../routes/routes';
import { BRAND } from '../../navbar/theme/brand';
import {
    getFinalPrice,
    getValidDiscount,
    hasValidPrice,
} from '../../../helpers/dateAndPriceFormat';

type NormalizedItem = ReturnType<typeof normalizeNearbyItem>;

const RADII = [5, 10, 25, 50, 100];
const MAP_W = 800;
const MAP_H = 520;
const PAD = 56;

interface PinCluster {
    key: string;
    x: number;
    y: number;
    items: NormalizedItem[];
}

const NearbyDealsPage: FunctionComponent = () => {
    const { t, i18n } = useTranslation();
    const [category, setCategory] = useState('');
    const [location, setLocation] = useState('');
    const [radiusKm, setRadiusKm] = useState(25);
    const [cities, setCities] = useState<string[]>([]);
    const [center, setCenter] = useState<NearbyCenter | null>(null);
    const [items, setItems] = useState<NormalizedItem[]>([]);
    const [unknownItems, setUnknownItems] = useState<NormalizedItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [failed, setFailed] = useState(false);
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [clusterIds, setClusterIds] = useState<string[] | null>(null);
    const cardRefs = useRef<Record<string, HTMLDivElement | null>>({});

    useEffect(() => {
        // Only the cities the map knows: offering every DB city let
        // users pick one the server then rejected as unknown.
        getKnownCities()
            .then((known) => setCities(known.map((city) => city.name)))
            .catch(() => setCities([]));
    }, []);

    useEffect(() => {
        const controller = new AbortController();
        // eslint-disable-next-line react-hooks/set-state-in-effect -- fetch lifecycle state
        setLoading(true);
        setFailed(false);
        getNearbyDeals(
            {
                category: category || undefined,
                location: location || undefined,
                radiusKm,
                limit: 60,
            },
            controller.signal,
        )
            .then((result) => {
                setCenter(result.center);
                setItems(result.items.map(normalizeNearbyItem));
                setUnknownItems(result.unknownItems.map(normalizeNearbyItem));
                setSelectedId(null);
                setClusterIds(null);
            })
            .catch(() => {
                if (!controller.signal.aborted) setFailed(true);
            })
            .finally(() => {
                if (!controller.signal.aborted) setLoading(false);
            });
        return () => controller.abort();
    }, [category, location, radiusKm]);

    const money = useMemo(
        () =>
            new Intl.NumberFormat(i18n.language, {
                style: 'currency',
                currency: 'ILS',
                maximumFractionDigits: 0,
            }),
        [i18n.language],
    );

    /** Project lat/lng onto the SVG viewBox (equirectangular, city scale). */
    const projection = useMemo(() => {
        const points = items
            .map((item) => item.point)
            .filter((p): p is NonNullable<typeof p> => p != null);
        if (center) points.push({ lat: center.lat, lng: center.lng });
        if (points.length === 0) return null;
        let minLat = Math.min(...points.map((p) => p.lat));
        let maxLat = Math.max(...points.map((p) => p.lat));
        let minLng = Math.min(...points.map((p) => p.lng));
        let maxLng = Math.max(...points.map((p) => p.lng));
        // Keep a minimum span so a single city does not fill the whole map.
        if (maxLat - minLat < 0.08) {
            minLat -= 0.04;
            maxLat += 0.04;
        }
        if (maxLng - minLng < 0.1) {
            minLng -= 0.05;
            maxLng += 0.05;
        }
        const project = (lat: number, lng: number) => ({
            x:
                PAD +
                ((lng - minLng) / (maxLng - minLng)) * (MAP_W - PAD * 2),
            y:
                MAP_H -
                PAD -
                ((lat - minLat) / (maxLat - minLat)) * (MAP_H - PAD * 2),
        });
        return { project };
    }, [items, center]);

    const clusters = useMemo<PinCluster[]>(() => {
        if (!projection) return [];
        const buckets = new Map<string, PinCluster>();
        for (const item of items) {
            if (!item.point) continue;
            const { x, y } = projection.project(item.point.lat, item.point.lng);
            // ~44px grid cells group overlapping pins into one cluster.
            const key = `${Math.round(x / 44)}:${Math.round(y / 44)}`;
            const existing = buckets.get(key);
            if (existing) {
                existing.items.push(item);
                existing.x =
                    existing.items.reduce(
                        (sum, i) =>
                            sum +
                            projection.project(i.point!.lat, i.point!.lng).x,
                        0,
                    ) / existing.items.length;
                existing.y =
                    existing.items.reduce(
                        (sum, i) =>
                            sum +
                            projection.project(i.point!.lat, i.point!.lng).y,
                        0,
                    ) / existing.items.length;
            } else {
                buckets.set(key, { key, x, y, items: [item] });
            }
        }
        return [...buckets.values()];
    }, [items, projection]);

    const visibleItems = clusterIds
        ? items.filter((item) => clusterIds.includes(item._id))
        : items;

    const selectItem = (id: string, scroll = false) => {
        setSelectedId(id);
        if (scroll) {
            cardRefs.current[id]?.scrollIntoView({
                behavior: 'smooth',
                block: 'nearest',
            });
        }
    };

    const onClusterClick = (cluster: PinCluster) => {
        if (cluster.items.length === 1) {
            setClusterIds(null);
            selectItem(cluster.items[0]._id, true);
        } else {
            setClusterIds(cluster.items.map((item) => item._id));
            setSelectedId(cluster.items[0]._id);
        }
    };

    const centerPoint =
        center && projection
            ? projection.project(center.lat, center.lng)
            : null;

    const itemTitle = (item: NearbyItem) =>
        item.product_name || item.title || t('ideas.nearby.untitled');
    const itemImage = (item: NearbyItem) =>
        personImageUrl(item.image) ??
        (item.images?.length ? personImageUrl(item.images[0]) : undefined);

    return (
        <Container maxWidth='lg' sx={{ py: { xs: 2.5, md: 4 } }}>
            <Typography variant='h4' fontWeight={900} gutterBottom>
                {t('ideas.nearby.title')}
            </Typography>
            <Typography color='text.secondary' mb={2.5}>
                {t('ideas.nearby.subtitle')}
            </Typography>

            <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={1.5}
                mb={2.5}
            >
                <FormControl size='small' sx={{ minWidth: 180, flex: 1 }}>
                    <InputLabel>{t('ideas.common.category')}</InputLabel>
                    <Select
                        label={t('ideas.common.category')}
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                    >
                        <MenuItem value=''>{t('ideas.common.all')}</MenuItem>
                        {postsCategory.map(({ id }) => (
                            <MenuItem key={id} value={id}>
                                {t(`categories.${id}.label`, {
                                    defaultValue:
                                        categoryLabels[id as Category] ?? id,
                                })}
                            </MenuItem>
                        ))}
                    </Select>
                </FormControl>
                <FormControl size='small' sx={{ minWidth: 180, flex: 1 }}>
                    <InputLabel>{t('ideas.common.city')}</InputLabel>
                    <Select
                        label={t('ideas.common.city')}
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                    >
                        <MenuItem value=''>
                            {t('ideas.nearby.defaultCity')}
                        </MenuItem>
                        {cities.map((city) => (
                            <MenuItem key={city} value={city}>
                                {city}
                            </MenuItem>
                        ))}
                    </Select>
                </FormControl>
                <FormControl size='small' sx={{ minWidth: 140 }}>
                    <InputLabel>{t('ideas.nearby.radius')}</InputLabel>
                    <Select
                        label={t('ideas.nearby.radius')}
                        value={radiusKm}
                        onChange={(e) => setRadiusKm(Number(e.target.value))}
                    >
                        {RADII.map((radius) => (
                            <MenuItem key={radius} value={radius}>
                                {t('ideas.nearby.radiusKm', { km: radius })}
                            </MenuItem>
                        ))}
                    </Select>
                </FormControl>
            </Stack>

            <Alert severity='info' variant='outlined' sx={{ mb: 2.5 }}>
                {t('ideas.nearby.privacy')}
                {center?.name
                    ? ` ${t('ideas.nearby.centeredOn', { city: center.name })}`
                    : ''}
            </Alert>

            {failed && !loading ? (
                <Alert severity='error' variant='outlined'>
                    {t('ideas.common.error')}
                </Alert>
            ) : (
                <Box
                    sx={{
                        display: 'grid',
                        gridTemplateColumns: { xs: '1fr', md: '1.15fr 1fr' },
                        gap: 2.5,
                        alignItems: 'start',
                    }}
                >
                    {/* ---------- Approximate SVG map (no external tiles) ---------- */}
                    <Box
                        dir='ltr'
                        sx={{
                            border: `1px solid ${BRAND.border}`,
                            borderRadius: `${BRAND.radius.lg}px`,
                            background: `linear-gradient(160deg, ${BRAND.cream} 0%, ${BRAND.creamDeep} 100%)`,
                            overflow: 'hidden',
                            position: { md: 'sticky' },
                            top: { md: 88 },
                        }}
                    >
                        <svg
                            viewBox={`0 0 ${MAP_W} ${MAP_H}`}
                            width='100%'
                            role='img'
                            aria-label={t('ideas.nearby.mapLabel')}
                            style={{ display: 'block' }}
                        >
                            {Array.from({ length: 9 }, (_, i) => (
                                <line
                                    key={`v${i}`}
                                    x1={(MAP_W / 8) * i}
                                    y1={0}
                                    x2={(MAP_W / 8) * i}
                                    y2={MAP_H}
                                    stroke={BRAND.border}
                                    strokeWidth={1}
                                />
                            ))}
                            {Array.from({ length: 7 }, (_, i) => (
                                <line
                                    key={`h${i}`}
                                    x1={0}
                                    y1={(MAP_H / 6) * i}
                                    x2={MAP_W}
                                    y2={(MAP_H / 6) * i}
                                    stroke={BRAND.border}
                                    strokeWidth={1}
                                />
                            ))}
                            {centerPoint &&
                                [70, 140, 210].map((r) => (
                                    <circle
                                        key={r}
                                        cx={centerPoint.x}
                                        cy={centerPoint.y}
                                        r={r}
                                        fill='none'
                                        stroke={BRAND.gold}
                                        strokeOpacity={0.35}
                                        strokeDasharray='5 6'
                                    />
                                ))}
                            {centerPoint && (
                                <g>
                                    <circle
                                        cx={centerPoint.x}
                                        cy={centerPoint.y}
                                        r={9}
                                        fill={BRAND.brown}
                                        stroke='#fff'
                                        strokeWidth={3}
                                    />
                                </g>
                            )}
                            {clusters.map((cluster) => {
                                const isSelected = cluster.items.some(
                                    (item) => item._id === selectedId,
                                );
                                const count = cluster.items.length;
                                return (
                                    <g
                                        key={cluster.key}
                                        transform={`translate(${cluster.x},${cluster.y})`}
                                        onClick={() => onClusterClick(cluster)}
                                        style={{ cursor: 'pointer' }}
                                        role='button'
                                        aria-label={
                                            count > 1
                                                ? t('ideas.nearby.cluster', {
                                                      count,
                                                  })
                                                : itemTitle(cluster.items[0])
                                        }
                                    >
                                        <circle
                                            r={count > 1 ? 20 : 15}
                                            fill={
                                                isSelected
                                                    ? BRAND.saddle
                                                    : BRAND.gold
                                            }
                                            stroke='#fff'
                                            strokeWidth={3}
                                        />
                                        {count > 1 ? (
                                            <text
                                                textAnchor='middle'
                                                dy='0.35em'
                                                fontSize={15}
                                                fontWeight={800}
                                                fill='#fff'
                                            >
                                                {count}
                                            </text>
                                        ) : (
                                            <circle r={5} fill='#fff' />
                                        )}
                                    </g>
                                );
                            })}
                            {centerPoint && center?.name && (
                                <text
                                    x={Math.min(
                                        Math.max(centerPoint.x, 72),
                                        MAP_W - 72,
                                    )}
                                    y={Math.max(centerPoint.y - 34, 22)}
                                    textAnchor='middle'
                                    fontSize={16}
                                    fontWeight={800}
                                    fill={BRAND.brown}
                                    stroke={BRAND.cream}
                                    strokeWidth={6}
                                    paintOrder='stroke'
                                    style={{ pointerEvents: 'none' }}
                                >
                                    {center.name}
                                </text>
                            )}
                        </svg>
                        {loading && (
                            <Stack
                                direction='row'
                                spacing={1}
                                alignItems='center'
                                sx={{ p: 1.5 }}
                            >
                                <CircularProgress size={18} />
                                <Typography variant='body2'>
                                    {t('ideas.common.loading')}
                                </Typography>
                            </Stack>
                        )}
                    </Box>

                    {/* ---------- Cards ---------- */}
                    <Box>
                        {clusterIds && (
                            <Stack
                                direction='row'
                                spacing={1}
                                alignItems='center'
                                mb={1.5}
                            >
                                <Chip
                                    label={t('ideas.nearby.cluster', {
                                        count: clusterIds.length,
                                    })}
                                    sx={{ background: BRAND.creamDeep }}
                                />
                                <Button
                                    size='small'
                                    onClick={() => setClusterIds(null)}
                                >
                                    {t('ideas.nearby.showAll')}
                                </Button>
                            </Stack>
                        )}
                        {!loading && visibleItems.length === 0 ? (
                            <Alert severity='info' variant='outlined'>
                                {t('ideas.nearby.empty')}
                            </Alert>
                        ) : (
                            <Stack spacing={1.5}>
                                {visibleItems.map((item) => (
                                    <Card
                                        key={item._id}
                                        ref={(el: HTMLDivElement | null) => {
                                            cardRefs.current[item._id] = el;
                                        }}
                                        onMouseEnter={() =>
                                            selectItem(item._id)
                                        }
                                        sx={{
                                            borderRadius: `${BRAND.radius.md}px`,
                                            border: `2px solid ${
                                                selectedId === item._id
                                                    ? BRAND.gold
                                                    : BRAND.border
                                            }`,
                                            boxShadow:
                                                selectedId === item._id
                                                    ? BRAND.shadowHover
                                                    : BRAND.shadow,
                                        }}
                                    >
                                        <CardActionArea
                                            component={RouterLink}
                                            to={`${productsPathes.postsDetails}/${item._id}`}
                                            sx={{
                                                display: 'flex',
                                                alignItems: 'stretch',
                                                justifyContent: 'flex-start',
                                            }}
                                        >
                                            {itemImage(item) && (
                                                <CardMedia
                                                    component='img'
                                                    image={itemImage(item)}
                                                    alt={itemTitle(item)}
                                                    sx={{
                                                        width: { xs: 96, sm: 128 },
                                                        objectFit: 'cover',
                                                    }}
                                                />
                                            )}
                                            <CardContent sx={{ flex: 1 }}>
                                                <Typography
                                                    fontWeight={800}
                                                    noWrap
                                                >
                                                    {itemTitle(item)}
                                                </Typography>
                                                {(() => {
                                                    const validDiscount =
                                                        getValidDiscount(
                                                            item.price,
                                                            item.sale,
                                                            item.discount,
                                                        );
                                                    const finalPrice =
                                                        getFinalPrice(
                                                            item.price,
                                                            item.sale,
                                                            item.discount,
                                                        );
                                                    return (
                                                        <Stack
                                                            direction='row'
                                                            alignItems='baseline'
                                                            spacing={1}
                                                            flexWrap='wrap'
                                                            useFlexGap
                                                        >
                                                            <Typography
                                                                fontWeight={900}
                                                                sx={{
                                                                    color: BRAND.goldDark,
                                                                }}
                                                            >
                                                                {hasValidPrice(
                                                                    item.price,
                                                                )
                                                                    ? money.format(
                                                                          finalPrice,
                                                                      )
                                                                    : t(
                                                                          'common.product.priceOnRequest',
                                                                          {
                                                                              defaultValue:
                                                                                  'السعر عند الاتفاق',
                                                                          },
                                                                      )}
                                                            </Typography>
                                                            {validDiscount >
                                                                0 && (
                                                                <>
                                                                    <Typography
                                                                        variant='caption'
                                                                        color='text.secondary'
                                                                        sx={{
                                                                            textDecoration:
                                                                                'line-through',
                                                                        }}
                                                                    >
                                                                        {money.format(
                                                                            item.price as number,
                                                                        )}
                                                                    </Typography>
                                                                    <Chip
                                                                        size='small'
                                                                        color='error'
                                                                        label={`-${validDiscount}%`}
                                                                        sx={{
                                                                            fontWeight: 800,
                                                                        }}
                                                                    />
                                                                </>
                                                            )}
                                                        </Stack>
                                                    );
                                                })()}
                                                <Stack
                                                    direction='row'
                                                    spacing={0.5}
                                                    alignItems='center'
                                                    flexWrap='wrap'
                                                    useFlexGap
                                                    mt={0.5}
                                                >
                                                    <PlaceIcon
                                                        sx={{
                                                            fontSize: 16,
                                                            color: 'text.secondary',
                                                        }}
                                                    />
                                                    <Typography
                                                        variant='body2'
                                                        color='text.secondary'
                                                    >
                                                        {item.city ||
                                                            item.location ||
                                                            ''}
                                                        {item.distanceKm !=
                                                            null &&
                                                            ` · ${t(
                                                                'ideas.nearby.distanceKm',
                                                                {
                                                                    km: item.distanceKm.toFixed(
                                                                        1,
                                                                    ),
                                                                },
                                                            )}`}
                                                    </Typography>
                                                    {item.category && (
                                                        <Chip
                                                            size='small'
                                                            label={t(
                                                                `categories.${item.category}.label`,
                                                                {
                                                                    defaultValue:
                                                                        item.category,
                                                                },
                                                            )}
                                                            sx={{
                                                                background:
                                                                    BRAND.creamDeep,
                                                            }}
                                                        />
                                                    )}
                                                </Stack>
                                            </CardContent>
                                        </CardActionArea>
                                    </Card>
                                ))}
                            </Stack>
                        )}
                        {!loading && items.length > 0 && (
                            <Stack
                                direction='row'
                                spacing={0.5}
                                alignItems='center'
                                mt={2}
                            >
                                <MyLocationIcon
                                    sx={{ fontSize: 16, color: BRAND.goldDark }}
                                />
                                <Typography
                                    variant='caption'
                                    color='text.secondary'
                                >
                                    {t('ideas.nearby.results', {
                                        count: items.length,
                                    })}
                                </Typography>
                            </Stack>
                        )}
                    </Box>
                </Box>
            )}

            {!loading && unknownItems.length > 0 && (
                <Box sx={{ mt: 4 }}>
                    <Typography variant='h6' fontWeight={900} gutterBottom>
                        {t('ideas.nearby.unknownTitle', {
                            count: unknownItems.length,
                        })}
                    </Typography>
                    <Alert severity='warning' variant='outlined' sx={{ mb: 2 }}>
                        {t('ideas.nearby.unknownNote')}
                    </Alert>
                    <Stack spacing={1.5}>
                        {unknownItems.map((item) => (
                            <Card
                                key={item._id}
                                sx={{
                                    borderRadius: `${BRAND.radius.md}px`,
                                    border: `1px solid ${BRAND.border}`,
                                }}
                            >
                                <CardActionArea
                                    component={RouterLink}
                                    to={`${productsPathes.postsDetails}/${item._id}`}
                                    sx={{
                                        display: 'flex',
                                        alignItems: 'stretch',
                                        justifyContent: 'flex-start',
                                        minHeight: 44,
                                    }}
                                >
                                    {itemImage(item) && (
                                        <CardMedia
                                            component='img'
                                            image={itemImage(item)}
                                            alt={itemTitle(item)}
                                            sx={{
                                                width: { xs: 80, sm: 112 },
                                                objectFit: 'cover',
                                            }}
                                        />
                                    )}
                                    <CardContent sx={{ flex: 1 }}>
                                        <Typography fontWeight={800} noWrap>
                                            {itemTitle(item)}
                                        </Typography>
                                        <Typography
                                            variant='body2'
                                            color='text.secondary'
                                        >
                                            {item.city || item.location || ''}
                                            {hasValidPrice(item.price)
                                                ? ` · ${money.format(item.price as number)}`
                                                : ''}
                                        </Typography>
                                    </CardContent>
                                </CardActionArea>
                            </Card>
                        ))}
                    </Stack>
                </Box>
            )}
        </Container>
    );
};

export default NearbyDealsPage;
