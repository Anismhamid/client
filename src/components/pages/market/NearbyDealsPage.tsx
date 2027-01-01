import {
    FunctionComponent,
    Suspense,
    lazy,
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

// Leaflet loads only on this page.
const NearbyMap = lazy(() => import('./NearbyMap'));

const RADII = [5, 10, 25, 50, 100];

interface PinCluster {
    key: string;
    lat: number;
    lng: number;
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

    // One pin per city centre; listings in the same city cluster.
    const clusters = useMemo<PinCluster[]>(() => {
        const buckets = new Map<string, PinCluster>();
        for (const item of items) {
            if (!item.point) continue;
            const key = `${item.point.lat.toFixed(3)}:${item.point.lng.toFixed(3)}`;
            const existing = buckets.get(key);
            if (existing) existing.items.push(item);
            else
                buckets.set(key, {
                    key,
                    lat: item.point.lat,
                    lng: item.point.lng,
                    items: [item],
                });
        }
        return [...buckets.values()];
    }, [items]);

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
                    {/* ---------- Leaflet + OpenStreetMap ---------- */}
                    <Box
                        sx={{
                            border: `1px solid ${BRAND.border}`,
                            borderRadius: `${BRAND.radius.lg}px`,
                            overflow: 'hidden',
                            position: { md: 'sticky' },
                            top: { md: 88 },
                            bgcolor: 'background.paper',
                        }}
                    >
                        <Suspense
                            fallback={
                                <Stack direction='row' spacing={1} alignItems='center' sx={{ p: 2 }}>
                                    <CircularProgress size={18} />
                                    <Typography variant='body2'>
                                        {t('ideas.common.loading')}
                                    </Typography>
                                </Stack>
                            }
                        >
                            <NearbyMap
                                center={center}
                                pins={clusters.map((cluster) => ({
                                    key: cluster.key,
                                    lat: cluster.lat,
                                    lng: cluster.lng,
                                    count: cluster.items.length,
                                    label:
                                        cluster.items.length > 1
                                            ? t('ideas.nearby.cluster', {
                                                  count: cluster.items.length,
                                              })
                                            : itemTitle(cluster.items[0]),
                                    selected: cluster.items.some(
                                        (item) => item._id === selectedId,
                                    ),
                                    onClick: () => onClusterClick(cluster),
                                }))}
                            />
                        </Suspense>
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
