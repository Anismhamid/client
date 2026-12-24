import {
    FormEvent,
    FunctionComponent,
    useCallback,
    useEffect,
    useMemo,
    useState,
} from 'react';
import {
    Alert,
    Avatar,
    Box,
    Button,
    Card,
    CardContent,
    Chip,
    CircularProgress,
    Collapse,
    Container,
    FormControl,
    InputLabel,
    MenuItem,
    Select,
    Stack,
    Tab,
    Tabs,
    TextField,
    Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import ChatBubbleIcon from '@mui/icons-material/ChatBubble';
import DeleteIcon from '@mui/icons-material/Delete';
import LockIcon from '@mui/icons-material/Lock';
import PlaceIcon from '@mui/icons-material/Place';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import {
    closeWantedRequest,
    createWantedRequest,
    deleteWantedRequest,
    listMyWantedRequests,
    listWantedRequests,
    personDisplayName,
    personImageUrl,
    updateWantedRequest,
    WantedRequest,
} from '../../../services/marketInsights';
import { getCities } from '../../../services/cities';
import { postsCategory, categoryLabels } from '../../../interfaces/postsCategoeis';
import { Category } from '../../../interfaces/categories';
import { categoriesLogic, CategoryValue } from '../../../interfaces/postLogicMap';
import { useUser } from '../../../hooks/useUSer';
import { useChatWindow } from '../../../context/ChatWindowContext';
import { showError, showSuccess } from '../../../atoms/toasts/ReactToast';
import { path } from '../../../routes/routes';
import { BRAND } from '../../navbar/theme/brand';

export const RETURN_TO_KEY = 'safqa:returnTo';
const PAGE_SIZE = 12;

const WantedRequestsPage: FunctionComponent = () => {
    const { t, i18n } = useTranslation();
    const navigate = useNavigate();
    const { auth, isAuthLoading } = useUser();
    const { openChat } = useChatWindow();
    const isLoggedIn = Boolean(auth?._id);

    const [tab, setTab] = useState<'browse' | 'mine'>('browse');
    const [items, setItems] = useState<WantedRequest[]>([]);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(false);
    const [loading, setLoading] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);
    const [failed, setFailed] = useState(false);

    const [query, setQuery] = useState('');
    const [debouncedQuery, setDebouncedQuery] = useState('');
    const [filterCategory, setFilterCategory] = useState('');
    const [filterLocation, setFilterLocation] = useState('');
    const [cities, setCities] = useState<string[]>([]);

    const [formOpen, setFormOpen] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [form, setForm] = useState({
        title: '',
        description: '',
        category: '',
        subcategory: '',
        location: '',
        budget: '',
    });

    useEffect(() => {
        getCities().then(setCities).catch(() => setCities([]));
    }, []);

    useEffect(() => {
        const timer = setTimeout(() => setDebouncedQuery(query.trim()), 400);
        return () => clearTimeout(timer);
    }, [query]);

    const load = useCallback(
        async (nextPage: number, append: boolean, signal?: AbortSignal) => {
            if (append) setLoadingMore(true);
            else setLoading(true);
            setFailed(false);
            try {
                const result =
                    tab === 'mine'
                        ? await listMyWantedRequests(
                              { page: nextPage, limit: PAGE_SIZE },
                              signal,
                          )
                        : await listWantedRequests(
                              {
                                  q: debouncedQuery || undefined,
                                  category: filterCategory || undefined,
                                  location: filterLocation || undefined,
                                  status: 'open',
                                  page: nextPage,
                                  limit: PAGE_SIZE,
                              },
                              signal,
                          );
                setItems((prev) =>
                    append ? [...prev, ...result.items] : result.items,
                );
                setPage(nextPage);
                setHasMore(
                    result.totalPages != null
                        ? nextPage < result.totalPages
                        : result.items.length === PAGE_SIZE,
                );
            } catch {
                if (!signal?.aborted) setFailed(true);
            } finally {
                if (!signal?.aborted) {
                    setLoading(false);
                    setLoadingMore(false);
                }
            }
        },
        [tab, debouncedQuery, filterCategory, filterLocation],
    );

    useEffect(() => {
        if (tab === 'mine' && !isLoggedIn) return;
        const controller = new AbortController();
        // eslint-disable-next-line react-hooks/set-state-in-effect -- fetch lifecycle state
        load(1, false, controller.signal);
        return () => controller.abort();
    }, [load, tab, isLoggedIn]);

    const money = useMemo(
        () =>
            new Intl.NumberFormat(i18n.language, {
                style: 'currency',
                currency: 'ILS',
                maximumFractionDigits: 0,
            }),
        [i18n.language],
    );

    const goLogin = () => {
        // Login currently lands on Home; AppRoutes honours this return target
        // once the session exists (and the query/state carry it too).
        try {
            sessionStorage.setItem(RETURN_TO_KEY, path.Wanted);
        } catch {
            /* storage unavailable */
        }
        navigate(`${path.Login}?redirect=${encodeURIComponent(path.Wanted)}`, {
            state: { from: path.Wanted },
        });
    };

    const subcategories = form.category
        ? Object.keys(
              categoriesLogic[form.category as CategoryValue] ?? {},
          )
        : [];

    const categoryLabel = (category?: string) =>
        category
            ? t(`categories.${category}.label`, {
                  defaultValue:
                      categoryLabels[category as Category] ?? category,
              })
            : '';
    const subcategoryLabel = (category?: string, subcategory?: string) =>
        category && subcategory
            ? t(`categories.${category}.subCategories.${subcategory}`, {
                  defaultValue: subcategory,
              })
            : '';

    const submitForm = async (event: FormEvent) => {
        event.preventDefault();
        if (!isLoggedIn) return goLogin();
        if (!form.title.trim() || !form.category || !form.location) {
            showError(t('ideas.wanted.formRequired'));
            return;
        }
        setSubmitting(true);
        try {
            const created = await createWantedRequest({
                title: form.title.trim(),
                description: form.description.trim(),
                category: form.category,
                subcategory: form.subcategory || undefined,
                location: form.location,
                budgetMax: form.budget ? Number(form.budget) : null,
            });
            showSuccess(t('ideas.wanted.created'));
            setForm({
                title: '',
                description: '',
                category: '',
                subcategory: '',
                location: '',
                budget: '',
            });
            setFormOpen(false);
            if (tab === 'mine') {
                setItems((prev) => [created, ...prev]);
            } else {
                setTab('mine');
            }
        } catch {
            showError(t('ideas.common.error'));
        } finally {
            setSubmitting(false);
        }
    };

    const contactOwner = (item: WantedRequest) => {
        if (!isLoggedIn) return goLogin();
        const owner = item.owner;
        if (!owner?._id) return;
        const name = personDisplayName(owner.name);
        const [first, ...rest] = name.split(' ');
        const budget = item.budget ?? item.budgetMax;
        const message =
            `${t('ideas.wanted.chatIntro', { title: item.title })}\n` +
            (budget != null
                ? `${t('ideas.wanted.budget')}: ${money.format(budget)}\n`
                : '') +
            t('ideas.wanted.chatOutro');
        openChat(
            {
                _id: owner._id,
                name: { first: first ?? '', last: rest.join(' ') },
                slug: owner.slug,
                image: personImageUrl(owner.image)
                    ? { url: personImageUrl(owner.image)!, alt: name }
                    : undefined,
            },
            message,
        );
    };

    const mutate = async (
        _item: WantedRequest,
        action: () => Promise<unknown>,
        successKey: string,
        apply: (prev: WantedRequest[]) => WantedRequest[],
    ) => {
        try {
            await action();
            setItems(apply);
            showSuccess(t(successKey));
        } catch {
            showError(t('ideas.common.error'));
        }
    };

    const budgetText = (item: WantedRequest) => {
        if (item.budget != null) return money.format(item.budget);
        if (item.budgetMin != null && item.budgetMax != null)
            return `${money.format(item.budgetMin)} – ${money.format(item.budgetMax)}`;
        if (item.budgetMax != null)
            return t('ideas.wanted.budgetUpTo', {
                amount: money.format(item.budgetMax),
            });
        return t('ideas.wanted.budgetOpen');
    };

    return (
        <Container maxWidth='lg' sx={{ py: { xs: 2.5, md: 4 } }}>
            <Stack
                direction={{ xs: 'column', sm: 'row' }}
                justifyContent='space-between'
                alignItems={{ sm: 'center' }}
                spacing={1.5}
                mb={1}
            >
                <Box>
                    <Typography variant='h4' fontWeight={900}>
                        {t('ideas.wanted.title')}
                    </Typography>
                    <Typography color='text.secondary'>
                        {t('ideas.wanted.subtitle')}
                    </Typography>
                </Box>
                <Button
                    variant='contained'
                    startIcon={isLoggedIn ? <AddIcon /> : <LockIcon />}
                    onClick={() =>
                        isLoggedIn ? setFormOpen((open) => !open) : goLogin()
                    }
                    sx={{
                        background: BRAND.gradient,
                        borderRadius: `${BRAND.radius.pill}px`,
                        fontWeight: 800,
                        flexShrink: 0,
                    }}
                >
                    {t('ideas.wanted.publish')}
                </Button>
            </Stack>

            {!isAuthLoading && !isLoggedIn && (
                <Alert severity='info' variant='outlined' sx={{ my: 2 }}>
                    {t('ideas.wanted.loginHint')}
                </Alert>
            )}

            <Collapse in={formOpen && isLoggedIn}>
                <Card
                    sx={{
                        my: 2,
                        borderRadius: `${BRAND.radius.lg}px`,
                        border: `1px solid ${BRAND.border}`,
                        background: `linear-gradient(180deg, ${BRAND.cream} 0%, #fff 100%)`,
                        boxShadow: BRAND.shadow,
                    }}
                >
                    <CardContent>
                        <Typography fontWeight={900} mb={2}>
                            {t('ideas.wanted.formTitle')}
                        </Typography>
                        <Box
                            component='form'
                            onSubmit={submitForm}
                            sx={{
                                display: 'grid',
                                gridTemplateColumns: {
                                    xs: '1fr',
                                    sm: '1fr 1fr',
                                },
                                gap: 2,
                            }}
                        >
                            <TextField
                                required
                                label={t('ideas.wanted.fieldTitle')}
                                value={form.title}
                                onChange={(e) =>
                                    setForm({ ...form, title: e.target.value })
                                }
                                inputProps={{ maxLength: 120 }}
                            />
                            <FormControl required>
                                <InputLabel>
                                    {t('ideas.common.category')}
                                </InputLabel>
                                <Select
                                    label={t('ideas.common.category')}
                                    value={form.category}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            category: e.target.value,
                                            subcategory: '',
                                        })
                                    }
                                >
                                    {postsCategory.map(({ id }) => (
                                        <MenuItem key={id} value={id}>
                                            {categoryLabel(id)}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                            <FormControl disabled={!form.category}>
                                <InputLabel>
                                    {t('ideas.common.subcategory')}
                                </InputLabel>
                                <Select
                                    label={t('ideas.common.subcategory')}
                                    value={form.subcategory}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            subcategory: e.target.value,
                                        })
                                    }
                                >
                                    <MenuItem value=''>
                                        {t('ideas.common.none')}
                                    </MenuItem>
                                    {subcategories.map((sub) => (
                                        <MenuItem key={sub} value={sub}>
                                            {subcategoryLabel(
                                                form.category,
                                                sub,
                                            )}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                            <FormControl required>
                                <InputLabel>{t('ideas.common.city')}</InputLabel>
                                <Select
                                    label={t('ideas.common.city')}
                                    value={form.location}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            location: e.target.value,
                                        })
                                    }
                                >
                                    {cities.map((city) => (
                                        <MenuItem key={city} value={city}>
                                            {city}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                            <TextField
                                type='number'
                                label={`${t('ideas.wanted.budget')} (₪)`}
                                value={form.budget}
                                onChange={(e) =>
                                    setForm({
                                        ...form,
                                        budget: e.target.value,
                                    })
                                }
                                inputProps={{ min: 0 }}
                            />
                            <TextField
                                label={t('ideas.wanted.fieldDescription')}
                                value={form.description}
                                onChange={(e) =>
                                    setForm({
                                        ...form,
                                        description: e.target.value,
                                    })
                                }
                                multiline
                                minRows={3}
                                sx={{ gridColumn: { sm: '1 / -1' } }}
                            />
                            <Stack
                                direction='row'
                                spacing={1}
                                sx={{ gridColumn: { sm: '1 / -1' } }}
                            >
                                <Button
                                    type='submit'
                                    variant='contained'
                                    disabled={submitting}
                                    sx={{
                                        background: BRAND.gradient,
                                        fontWeight: 800,
                                    }}
                                >
                                    {submitting
                                        ? t('ideas.common.loading')
                                        : t('ideas.wanted.publish')}
                                </Button>
                                <Button onClick={() => setFormOpen(false)}>
                                    {t('ideas.common.cancel')}
                                </Button>
                            </Stack>
                        </Box>
                    </CardContent>
                </Card>
            </Collapse>

            <Tabs
                value={tab}
                onChange={(_, value: 'browse' | 'mine') => {
                    if (value === 'mine' && !isLoggedIn) return goLogin();
                    setTab(value);
                }}
                sx={{ mt: 2, mb: 2 }}
            >
                <Tab value='browse' label={t('ideas.wanted.browse')} />
                <Tab value='mine' label={t('ideas.wanted.mine')} />
            </Tabs>

            {tab === 'browse' && (
                <Stack
                    direction={{ xs: 'column', sm: 'row' }}
                    spacing={1.5}
                    mb={2.5}
                >
                    <TextField
                        size='small'
                        label={t('ideas.wanted.search')}
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        sx={{ flex: 2 }}
                    />
                    <FormControl size='small' sx={{ flex: 1, minWidth: 160 }}>
                        <InputLabel>{t('ideas.common.category')}</InputLabel>
                        <Select
                            label={t('ideas.common.category')}
                            value={filterCategory}
                            onChange={(e) =>
                                setFilterCategory(e.target.value)
                            }
                        >
                            <MenuItem value=''>
                                {t('ideas.common.all')}
                            </MenuItem>
                            {postsCategory.map(({ id }) => (
                                <MenuItem key={id} value={id}>
                                    {categoryLabel(id)}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                    <FormControl size='small' sx={{ flex: 1, minWidth: 160 }}>
                        <InputLabel>{t('ideas.common.city')}</InputLabel>
                        <Select
                            label={t('ideas.common.city')}
                            value={filterLocation}
                            onChange={(e) =>
                                setFilterLocation(e.target.value)
                            }
                        >
                            <MenuItem value=''>
                                {t('ideas.common.all')}
                            </MenuItem>
                            {cities.map((city) => (
                                <MenuItem key={city} value={city}>
                                    {city}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                </Stack>
            )}

            {loading ? (
                <Stack alignItems='center' py={6} spacing={1.5}>
                    <CircularProgress sx={{ color: BRAND.goldDark }} />
                    <Typography color='text.secondary'>
                        {t('ideas.common.loading')}
                    </Typography>
                </Stack>
            ) : failed ? (
                <Alert severity='error' variant='outlined'>
                    {t('ideas.common.error')}
                </Alert>
            ) : items.length === 0 ? (
                <Alert severity='info' variant='outlined'>
                    {tab === 'mine'
                        ? t('ideas.wanted.emptyMine')
                        : t('ideas.wanted.empty')}
                </Alert>
            ) : (
                <>
                    <Box
                        sx={{
                            display: 'grid',
                            gridTemplateColumns: {
                                xs: '1fr',
                                sm: 'repeat(2, 1fr)',
                                lg: 'repeat(3, 1fr)',
                            },
                            gap: 2,
                        }}
                    >
                        {items.map((item) => {
                            const isMine =
                                isLoggedIn &&
                                item.owner?._id != null &&
                                String(item.owner._id) === String(auth._id);
                            const ownerName = personDisplayName(
                                item.owner?.name,
                            );
                            return (
                                <Card
                                    key={item._id}
                                    sx={{
                                        borderRadius: `${BRAND.radius.lg}px`,
                                        border: `1px solid ${BRAND.border}`,
                                        boxShadow: BRAND.shadow,
                                        display: 'flex',
                                        flexDirection: 'column',
                                    }}
                                >
                                    <CardContent
                                        sx={{
                                            flex: 1,
                                            display: 'flex',
                                            flexDirection: 'column',
                                            gap: 1,
                                        }}
                                    >
                                        <Stack
                                            direction='row'
                                            spacing={1}
                                            flexWrap='wrap'
                                            useFlexGap
                                        >
                                            <Chip
                                                size='small'
                                                label={t(
                                                    `ideas.wanted.status.${item.status}`,
                                                    {
                                                        defaultValue:
                                                            item.status,
                                                    },
                                                )}
                                                sx={{
                                                    fontWeight: 800,
                                                    color:
                                                        item.status === 'open'
                                                            ? '#fff'
                                                            : BRAND.brown,
                                                    background:
                                                        item.status === 'open'
                                                            ? BRAND.gradient
                                                            : BRAND.creamDeep,
                                                }}
                                            />
                                            {item.category && (
                                                <Chip
                                                    size='small'
                                                    label={
                                                        subcategoryLabel(
                                                            item.category,
                                                            item.subcategory,
                                                        ) ||
                                                        categoryLabel(
                                                            item.category,
                                                        )
                                                    }
                                                    sx={{
                                                        background:
                                                            BRAND.creamDeep,
                                                    }}
                                                />
                                            )}
                                        </Stack>
                                        <Typography
                                            variant='subtitle1'
                                            fontWeight={900}
                                        >
                                            {item.title}
                                        </Typography>
                                        {item.description && (
                                            <Typography
                                                variant='body2'
                                                color='text.secondary'
                                                sx={{
                                                    display: '-webkit-box',
                                                    WebkitLineClamp: 3,
                                                    WebkitBoxOrient: 'vertical',
                                                    overflow: 'hidden',
                                                }}
                                            >
                                                {item.description}
                                            </Typography>
                                        )}
                                        <Typography
                                            fontWeight={900}
                                            sx={{ color: BRAND.goldDark }}
                                        >
                                            {t('ideas.wanted.budget')}:{' '}
                                            {budgetText(item)}
                                        </Typography>
                                        <Stack
                                            direction='row'
                                            spacing={1}
                                            alignItems='center'
                                        >
                                            <Avatar
                                                src={personImageUrl(
                                                    item.owner?.image,
                                                )}
                                                alt={ownerName}
                                                sx={{
                                                    width: 30,
                                                    height: 30,
                                                    background: BRAND.gradient,
                                                    fontSize: 14,
                                                }}
                                            >
                                                {ownerName.charAt(0)}
                                            </Avatar>
                                            <Typography variant='body2'>
                                                {ownerName}
                                            </Typography>
                                            {(item.location || item.city) && (
                                                <Stack
                                                    direction='row'
                                                    spacing={0.3}
                                                    alignItems='center'
                                                >
                                                    <PlaceIcon
                                                        sx={{
                                                            fontSize: 15,
                                                            color: 'text.secondary',
                                                        }}
                                                    />
                                                    <Typography
                                                        variant='body2'
                                                        color='text.secondary'
                                                    >
                                                        {item.location ||
                                                            item.city}
                                                    </Typography>
                                                </Stack>
                                            )}
                                        </Stack>
                                        <Box sx={{ flexGrow: 1 }} />
                                        {tab === 'mine' || isMine ? (
                                            <Stack direction='row' spacing={1}>
                                                {item.status === 'open' ? (
                                                    <Button
                                                        size='small'
                                                        variant='outlined'
                                                        onClick={() =>
                                                            mutate(
                                                                item,
                                                                () =>
                                                                    closeWantedRequest(
                                                                        item._id,
                                                                    ),
                                                                'ideas.wanted.closed',
                                                                (prev) =>
                                                                    prev.map(
                                                                        (i) =>
                                                                            i._id ===
                                                                            item._id
                                                                                ? {
                                                                                      ...i,
                                                                                      status: 'closed',
                                                                                  }
                                                                                : i,
                                                                    ),
                                                            )
                                                        }
                                                    >
                                                        {t(
                                                            'ideas.wanted.close',
                                                        )}
                                                    </Button>
                                                ) : (
                                                    <Button
                                                        size='small'
                                                        variant='outlined'
                                                        onClick={() =>
                                                            mutate(
                                                                item,
                                                                () =>
                                                                    updateWantedRequest(
                                                                        item._id,
                                                                        {
                                                                            status: 'open',
                                                                        },
                                                                    ),
                                                                'ideas.wanted.reopened',
                                                                (prev) =>
                                                                    prev.map(
                                                                        (i) =>
                                                                            i._id ===
                                                                            item._id
                                                                                ? {
                                                                                      ...i,
                                                                                      status: 'open',
                                                                                  }
                                                                                : i,
                                                                    ),
                                                            )
                                                        }
                                                    >
                                                        {t(
                                                            'ideas.wanted.reopen',
                                                        )}
                                                    </Button>
                                                )}
                                                <Button
                                                    size='small'
                                                    color='error'
                                                    startIcon={<DeleteIcon />}
                                                    onClick={() => {
                                                        if (
                                                            window.confirm(
                                                                t(
                                                                    'ideas.wanted.deleteConfirm',
                                                                ),
                                                            )
                                                        ) {
                                                            mutate(
                                                                item,
                                                                () =>
                                                                    deleteWantedRequest(
                                                                        item._id,
                                                                    ),
                                                                'ideas.wanted.deleted',
                                                                (prev) =>
                                                                    prev.filter(
                                                                        (i) =>
                                                                            i._id !==
                                                                            item._id,
                                                                    ),
                                                            );
                                                        }
                                                    }}
                                                >
                                                    {t('ideas.wanted.delete')}
                                                </Button>
                                            </Stack>
                                        ) : (
                                            <Button
                                                variant='contained'
                                                startIcon={<ChatBubbleIcon />}
                                                disabled={!item.owner?._id}
                                                onClick={() =>
                                                    contactOwner(item)
                                                }
                                                sx={{
                                                    background: BRAND.gradient,
                                                    fontWeight: 800,
                                                    borderRadius: `${BRAND.radius.pill}px`,
                                                }}
                                            >
                                                {t('ideas.wanted.contact')}
                                            </Button>
                                        )}
                                    </CardContent>
                                </Card>
                            );
                        })}
                    </Box>
                    {hasMore && (
                        <Stack alignItems='center' mt={3}>
                            <Button
                                variant='outlined'
                                disabled={loadingMore}
                                onClick={() => load(page + 1, true)}
                            >
                                {loadingMore
                                    ? t('ideas.common.loading')
                                    : t('ideas.wanted.loadMore')}
                            </Button>
                        </Stack>
                    )}
                </>
            )}
        </Container>
    );
};

export default WantedRequestsPage;
