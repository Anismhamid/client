import { useEffect, useState } from 'react';
import axios from 'axios';

import {
    Box,
    CircularProgress,
    Typography,
    Chip,
    Stack,
    Card,
    CardMedia,
    CardContent,
    TextField,
    Button,
    InputAdornment,
    IconButton,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import ClearIcon from '@mui/icons-material/Clear';

import { Link, useSearchParams } from 'react-router-dom';

import { Posts } from '../interfaces/Posts';
import { productsPathes } from '../routes/routes';
import handleRTL from '../locales/handleRTL';
import { useTranslation } from 'react-i18next';
import { formatPrice } from '../helpers/dateAndPriceFormat';
import TopAdsSection from '../components/pages/ads/TopAdsSection';
import { getAllPosts } from '../services/postsServices';
import { CATEGORIES } from '../interfaces/categories';

const API_URL = import.meta.env.VITE_API_URL;

interface SearchFilters {
    query: string | null;
    brand: string | null;
    model: string | null;
    category: string | null;
    type: string | null;
    subcategory: string | null;
    storage: string | null;
    condition: string | null;
    fuel: string | null;
    maxPrice: number | null;
    minPrice: number | null;
    currency: string | null;
    location: string | null;
    nearMe: boolean | null;
}

interface SearchResponse {
    success: boolean;
    filters: SearchFilters;
    count: number;
    posts: Posts[];
}

const SearchPage = () => {
    const [searchParams, setSearchParams] = useSearchParams();

    const query = searchParams.get('q')?.trim() || '';

    interface SearchState {
        query: string;
        status: 'success' | 'error';
        results: Posts[];
        filters: SearchFilters | null;
    }

    const [searchState, setSearchState] = useState<SearchState | null>(null);
    const [input, setInput] = useState(query);
    const [latest, setLatest] = useState<Posts[]>([]);

    useEffect(() => { setInput(query); }, [query]);

    const submitSearch = (value = input) => {
        const q = value.trim();
        setSearchParams(q ? { q } : {});
    };
    const clearSearch = () => { setInput(''); setSearchParams({}); };

    const { t } = useTranslation();
    const direction = handleRTL();

    useEffect(() => {
        if (!query) return;

        const controller = new AbortController();

        const search = async () => {
            try {
                const response = await axios.post<SearchResponse>(
                    `${API_URL}/ai/search`,
                    { query },
                    {
                        signal: controller.signal,
                    },
                );

                if (controller.signal.aborted) return;

                console.log('🔎 SearchPage AI response:', response.data);

                setSearchState({
                    query,
                    status: 'success',
                    results: Array.isArray(response.data?.posts)
                        ? response.data.posts
                        : [],
                    filters: response.data?.filters ?? null,
                });
            } catch (err) {
                if (controller.signal.aborted) return;

                console.error('❌ SearchPage error:', err);

                setSearchState({
                    query,
                    status: 'error',
                    results: [],
                    filters: null,
                });
            }
        };

        search();

        return () => {
            controller.abort();
        };
    }, [query]);

    const needsSuggestions = !query || (searchState?.query === query && (searchState.status === 'error' || searchState.results.length === 0));
    useEffect(() => {
        if (!needsSuggestions || latest.length) return;
        let alive = true;
        getAllPosts(1, 8).then((posts) => { if (alive) setLatest(posts); }).catch(() => undefined);
        return () => { alive = false; };
    }, [needsSuggestions, latest.length]);

    const hasCurrentSearch = Boolean(query) && searchState?.query === query;

    const loading = Boolean(query) && !hasCurrentSearch;

    const error = hasCurrentSearch && searchState?.status === 'error';

    const results =
        hasCurrentSearch && searchState?.status === 'success'
            ? searchState.results
            : [];

    const filters =
        hasCurrentSearch && searchState?.status === 'success'
            ? searchState.filters
            : null;

    const getProductUrl = (post: Posts) => {
        return (
            `${productsPathes.postsDetails}/` +
            `${post.category}/` +
            `${post.brand}/` +
            `${post._id}`
        );
    };

    return (
        <Box
            component='div'
            className='page-main'
            dir={direction}
            sx={{
                width: '100%',
                maxWidth: 1400,
                mx: 'auto',
                px: {
                    xs: 2,
                    sm: 3,
                    md: 4,
                },
                py: 4,
            }}
        >
            {/* HEADER */}

            <Typography
                variant='h4'
                fontWeight={800}
                sx={{
                    mb: 1,
                }}
            >
                {t('searchPage.title')}
            </Typography>

            <Typography color='text.secondary' sx={{ mb: 3 }}>
                {t('searchPage.searchFor')}{' '}
                <Typography
                    component='span'
                    fontWeight={700}
                    color='text.primary'
                >
                    {query}
                </Typography>
            </Typography>

            <Box component='form' onSubmit={(e) => { e.preventDefault(); submitSearch(); }}
                sx={{ display: 'flex', gap: 1, mb: 3, maxWidth: 720 }}>
                <TextField fullWidth value={input} onChange={(e) => setInput(e.target.value)}
                    placeholder={t('searchPage.search.placeholder')} inputProps={{ 'aria-label': t('searchPage.search.button') }}
                    InputProps={{
                        startAdornment: (<InputAdornment position='start'><SearchIcon /></InputAdornment>),
                        endAdornment: input ? (<InputAdornment position='end'><IconButton aria-label={t('searchPage.search.clear')} onClick={clearSearch} edge='end' sx={{ minWidth: 44, minHeight: 44 }}><ClearIcon /></IconButton></InputAdornment>) : undefined,
                    }}
                    sx={{ '& .MuiInputBase-root': { minHeight: 52, borderRadius: 3 } }} />
                <Button type='submit' variant='contained' sx={{ minWidth: 88, minHeight: 52, borderRadius: 3 }}>
                    {t('searchPage.search.button')}
                </Button>
            </Box>
            {query && (
                <Button onClick={clearSearch} sx={{ mb: 2, minHeight: 44 }}>
                    {t('searchPage.search.clear')}
                </Button>
            )}

            {/* LOADING */}

            {loading && (
                <Box
                    sx={{
                        display: 'flex',
                        justifyContent: 'center',
                        py: 10,
                    }}
                >
                    <CircularProgress />
                </Box>
            )}

            {/* ERROR */}

            {!loading && error && (
                <Typography
                    color='error'
                    sx={{
                        py: 5,
                    }}
                >
                    {t('searchPage.error')}
                </Typography>
            )}

            {/* FILTERS */}

            {!loading && !error && filters && (
                <Box sx={{ mb: 4 }}>
                    <Typography
                        variant='subtitle1'
                        fontWeight={800}
                        sx={{
                            mb: 1.5,
                        }}
                    >
                        {t('searchPage.detectedFilters')}
                    </Typography>

                    <Stack
                        direction='row'
                        spacing={1}
                        flexWrap='wrap'
                        useFlexGap
                    >
                        {filters.category && (
                            <Chip
                                label={`${t('searchPage.filters.category')}: ${filters.category}`}
                            />
                        )}

                        {filters.type && (
                            <Chip
                                label={`${t('searchPage.filters.type')}: ${filters.type}`}
                            />
                        )}

                        {filters.brand && (
                            <Chip
                                label={`${t('searchPage.filters.brand')}: ${filters.brand}`}
                            />
                        )}

                        {filters.model && (
                            <Chip
                                label={`${t('searchPage.filters.model')}: ${filters.model}`}
                            />
                        )}

                        {filters.storage && (
                            <Chip
                                label={`${t('searchPage.filters.storage')}: ${filters.storage}`}
                            />
                        )}

                        {filters.condition && (
                            <Chip
                                label={`${t('searchPage.filters.condition')}: ${filters.condition}`}
                            />
                        )}

                        {filters.fuel && (
                            <Chip
                                label={`${t('searchPage.filters.fuel')}: ${filters.fuel}`}
                            />
                        )}

                        {filters.minPrice !== null && (
                            <Chip
                                label={`${t('searchPage.filters.minPrice')} ${filters.minPrice} ${t(
                                    'postCard.priceCurrency',
                                )}`}
                            />
                        )}

                        {filters.maxPrice !== null && (
                            <Chip
                                label={`${t('searchPage.filters.maxPrice')} ${filters.maxPrice} ${t(
                                    'postCard.priceCurrency',
                                )}`}
                            />
                        )}

                        {filters.location && (
                            <Chip
                                label={`${t('searchPage.filters.location')}: ${filters.location}`}
                            />
                        )}

                        {filters.nearMe && (
                            <Chip label={t('searchPage.filters.nearMe')} />
                        )}
                    </Stack>
                </Box>
            )}

            {/* TOP FEATURED ADS */}
            {!loading && !error && filters?.category && (
                <TopAdsSection category={filters.category} />
            )}

            {/* COUNT */}

            {!loading && !error && query && (
                <Typography
                    variant='h6'
                    fontWeight={800}
                    sx={{
                        mb: 2,
                    }}
                >
                    {t('searchPage.resultsCount', { count: results.length })}
                </Typography>
            )}

            {/* RESULTS */}

            {!loading && !error && results.length > 0 && (
                <Box
                    sx={{
                        display: 'grid',
                        gridTemplateColumns: {
                            xs: '1fr',
                            sm: 'repeat(2, 1fr)',
                            md: 'repeat(3, 1fr)',
                            lg: 'repeat(4, 1fr)',
                        },
                        gap: 2,
                    }}
                >
                    {results.map((post) => (
                        <Link
                            key={post._id}
                            to={getProductUrl(post)}
                            style={{
                                textDecoration: 'none',
                                color: 'inherit',
                            }}
                        >
                            <Card
                                sx={{
                                    height: '100%',
                                    borderRadius: 3,
                                    overflow: 'hidden',
                                    transition:
                                        'transform .2s ease, box-shadow .2s ease',

                                    '&:hover': {
                                        transform: 'translateY(-4px)',
                                        boxShadow: 5,
                                    },
                                }}
                            >
                                {post.image?.url?.trim() && (
                                    <CardMedia
                                        component='img'
                                        height='220'
                                        image={post.image.url}
                                        alt={
                                            post.product_name ||
                                            t('searchPage.product')
                                        }
                                        sx={{
                                            objectFit: 'cover',
                                        }}
                                    />
                                )}

                                <CardContent>
                                    <Typography
                                        variant='h6'
                                        fontWeight={800}
                                        noWrap
                                    >
                                        {formatPrice(post.price)}{' '}
                                        {t('postCard.priceCurrency')}
                                    </Typography>

                                    {post.description && (
                                        <Typography
                                            variant='body2'
                                            color='text.secondary'
                                            sx={{
                                                mt: 1,
                                                display: '-webkit-box',
                                                WebkitLineClamp: 2,
                                                WebkitBoxOrient: 'vertical',
                                                overflow: 'hidden',
                                            }}
                                        >
                                            {post.description}
                                        </Typography>
                                    )}

                                    {typeof post.price === 'number' &&
                                        Number.isFinite(post.price) && (
                                            <Typography
                                                variant='h6'
                                                fontWeight={900}
                                                sx={{
                                                    mt: 2,
                                                }}
                                            >
                                                {formatPrice(post.price)}
                                            </Typography>
                                        )}

                                    {post.location && (
                                        <Typography
                                            variant='body2'
                                            color='text.secondary'
                                            sx={{
                                                mt: 1,
                                            }}
                                        >
                                            📍 {post.location}
                                        </Typography>
                                    )}
                                </CardContent>
                            </Card>
                        </Link>
                    ))}
                </Box>
            )}

            {/* NO RESULTS / EMPTY / ERROR SUGGESTIONS */}
            {!loading && needsSuggestions && (
                <Box sx={{ py: 2 }}>
                    <Typography variant='h6' fontWeight={800} sx={{ mb: 1 }}>
                        {query ? t('searchPage.noResults') : t('searchPage.startSearch')}
                    </Typography>
                    <Typography color='text.secondary' sx={{ mb: 3 }}>
                        {query ? t('searchPage.tryDifferent') : t('searchPage.startSearchHint')}
                    </Typography>
                    <Typography variant='subtitle1' fontWeight={800} sx={{ mb: 1.5 }}>
                        {t('searchPage.browseCategories')}
                    </Typography>
                    <Stack direction='row' spacing={1} flexWrap='nowrap' useFlexGap
                        sx={{ overflowX: 'auto', pb: 1, mb: 3, scrollbarWidth: 'thin' }}>
                        {Object.keys(CATEGORIES).map((cat) => (
                            <Chip key={cat} component={Link} to={`/category/${cat}`} clickable
                                label={t(`categories.${cat}.label`, { defaultValue: cat })}
                                sx={{ flexShrink: 0, minHeight: 44 }} />
                        ))}
                    </Stack>
                    {latest.length > 0 && (
                        <>
                            <Typography variant='subtitle1' fontWeight={800} sx={{ mb: 1.5 }}>
                                {t('homePage.latestListings')}
                            </Typography>
                            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)', lg: 'repeat(4, 1fr)' }, gap: 2 }}>
                                {latest.map((post) => (
                                    <Link key={post._id} to={getProductUrl(post)} style={{ textDecoration: 'none', color: 'inherit' }}>
                                        <Card sx={{ height: '100%', borderRadius: 3, overflow: 'hidden' }}>
                                            {post.image?.url?.trim() && (
                                                <CardMedia component='img' height='180' image={post.image.url} alt={post.product_name || t('searchPage.product')} sx={{ objectFit: 'cover' }} />
                                            )}
                                            <CardContent>
                                                <Typography fontWeight={800} noWrap>{post.product_name || t('searchPage.product')}</Typography>
                                                <Typography variant='h6' fontWeight={900} sx={{ mt: 1 }}>
                                                    {formatPrice(post.price)} {t('postCard.priceCurrency')}
                                                </Typography>
                                                {post.location && <Typography variant='body2' color='text.secondary' sx={{ mt: 1 }}>📍 {post.location}</Typography>}
                                            </CardContent>
                                        </Card>
                                    </Link>
                                ))}
                            </Box>
                        </>
                    )}
                </Box>
            )}
        </Box>
    );
};

export default SearchPage;
