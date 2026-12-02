import React, {
    FunctionComponent,
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
} from 'react';

import {
    Box,
    Button,
    Chip,
    Collapse,
    Container,
    Pagination,
    Paper,
    Stack,
    Tab,
    Tabs,
    Typography,
} from '@mui/material';
import FilterListRounded from '@mui/icons-material/FilterListRounded';
import RestartAltRounded from '@mui/icons-material/RestartAltRounded';
import WorkOutlineRounded from '@mui/icons-material/WorkOutlineRounded';
import PersonAddAlt1Rounded from '@mui/icons-material/PersonAddAlt1Rounded';

import { useTranslation } from 'react-i18next';

import JobsFilters from '../../../components/jobs/JobsFilters';

import {
    Job,
    JobsFilters as JobsFiltersType,
} from '../../../interfaces/jobs.types';

import { searchJobs } from '../../../services/jobsService';
import CreateJob from './CreateJob';
import CreateJobSeeker from './Createjobseeker';
import JobSeekersSection from './JobSeekersSection';
import { BRAND_GOLD, BRAND_GRADIENT } from './jobsBrand';
import JobsGrid from '../../jobs/JobsGrid';
import { LoadErrorState, TicketsSkeleton } from '../../jobs/ticketParts';
import CategoryRail from './CategoryRail';
import { absoluteSiteUrl } from '../../../../utils/siteUrl';

type JobsTab = 'jobs' | 'seekers' | 'create' | 'seekerCreate';

const DEFAULT_FILTERS: JobsFiltersType = {
    page: 1,
    limit: 20,
};

const NON_FILTER_KEYS = ['page', 'limit'];

const JobsPage: FunctionComponent = () => {
    const { t, i18n } = useTranslation();

    const [jobs, setJobs] = useState<Job[]>([]);
    const [filters, setFilters] = useState<JobsFiltersType>(DEFAULT_FILTERS);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState(false);
    const loadRequestId = useRef(0);
    const [totalPages, setTotalPages] = useState(1);
    const [totalResults, setTotalResults] = useState<number | null>(null);
    const [activeTab, setActiveTab] = useState<JobsTab>('jobs');
    const [filtersOpen, setFiltersOpen] = useState(false);
    const [selectedJobId, setSelectedJobId] = useState<string | null>(null);

    const activeFiltersCount = useMemo(
        () =>
            Object.entries(filters as unknown as Record<string, unknown>).filter(
                ([key, value]) =>
                    !NON_FILTER_KEYS.includes(key) &&
                    value !== undefined &&
                    value !== null &&
                    value !== '' &&
                    value !== false,
            ).length,
        [filters],
    );

    const loadJobs = useCallback(async (currentFilters: JobsFiltersType) => {
        const requestId = ++loadRequestId.current;

        try {
            setLoading(true);
            setLoadError(false);

            const response = await searchJobs(currentFilters);

            if (requestId !== loadRequestId.current) return;
            setJobs(response.jobs);
            setTotalPages(response.pagination?.pages ?? 1);
            setTotalResults(
                response.pagination?.total ??
                    response.count ??
                    response.jobs.length,
            );
        } catch (error) {
            if (requestId !== loadRequestId.current) return;
            console.error('Failed to load jobs:', error);
            setLoadError(true);
        } finally {
            if (requestId === loadRequestId.current) setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (activeTab === 'jobs') {
            void Promise.resolve().then(() => loadJobs(filters));
        }
    }, [filters, loadJobs, activeTab]);

    const handleSearch = (nextFilters: JobsFiltersType) => {
        setFilters({ ...nextFilters, page: 1 });
        setSelectedJobId(null);
        setFiltersOpen(false);
    };

    const handleReset = () => {
        setFilters({ ...DEFAULT_FILTERS });
        setSelectedJobId(null);
        setFiltersOpen(false);
    };

    const handlePageChange = (_: React.ChangeEvent<unknown>, page: number) => {
        setFilters((prev) => ({ ...prev, page }));
        setSelectedJobId(null);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <Container maxWidth='xl' sx={{ py: { xs: 3, md: 4 } }}>
            <title>{`${t('pages.jobs.title')} | صفقة`}</title>
            <meta name='description' content={t('pages.jobs.description')} />
            <link rel='canonical' href={absoluteSiteUrl('/jobs')} />
            <meta
                property='og:title'
                content={`${t('pages.jobs.title')} | صفقة`}
            />
            <meta
                property='og:description'
                content={t('pages.jobs.description')}
            />
            <meta property='og:url' content={absoluteSiteUrl('/jobs')} />
            {/* Header */}
            <Stack
                direction={{ xs: 'column', md: 'row' }}
                alignItems={{ xs: 'stretch', md: 'center' }}
                justifyContent='space-between'
                spacing={2}
                sx={{ mb: 3 }}
            >
                <Box sx={{ minWidth: 0 }}>
                    <Typography
                        variant='h4'
                        component='h1'
                        fontWeight={800}
                        sx={{ lineHeight: 1.25 }}
                    >
                        {t('pages.jobs.title')}
                    </Typography>

                    <Typography
                        variant='body2'
                        color='text.secondary'
                        sx={{ mt: 1, maxWidth: 430, lineHeight: 1.7 }}
                    >
                        {t('pages.jobs.description')}
                    </Typography>

                    <Box
                        sx={{
                            width: 56,
                            height: 4,
                            borderRadius: 2,
                            mt: 1,
                            background: BRAND_GRADIENT,
                        }}
                    />
                </Box>

                <Stack
                    spacing={1.25}
                    alignItems={{ xs: 'stretch', md: 'flex-end' }}
                    sx={{ minWidth: 0 }}
                >
                    <Tabs
                        value={
                            activeTab === 'jobs' || activeTab === 'seekers'
                                ? activeTab
                                : false
                        }
                        onChange={(_, value: 'jobs' | 'seekers') =>
                            setActiveTab(value)
                        }
                        aria-label={t('pages.jobs.browseLabel')}
                        variant='scrollable'
                        scrollButtons={false}
                        TabIndicatorProps={{ style: { display: 'none' } }}
                        sx={{
                            maxWidth: '100%',
                            minHeight: 44,
                            p: 0.5,
                            borderRadius: 999,
                            bgcolor: 'action.hover',
                            '& .MuiTab-root': {
                                minHeight: 36,
                                px: 2.5,
                                borderRadius: 999,
                                textTransform: 'none',
                                fontWeight: 600,
                                whiteSpace: 'nowrap',
                                color: 'text.secondary',
                                transition:
                                    'color 0.2s ease, background 0.2s ease',
                            },
                            '& .MuiTab-root.Mui-selected': {
                                color: '#fff',
                                background: BRAND_GRADIENT,
                            },
                        }}
                    >
                        <Tab value='jobs' label={t('pages.jobs.tabs.jobs', 'وظائف')} />
                        <Tab
                            value='seekers'
                            label={t('pages.jobs.tabs.seekers', 'باحثون عن عمل')}
                        />
                    </Tabs>

                    <Stack
                        direction='row'
                        spacing={1}
                        sx={{ width: { xs: '100%', md: 'auto' } }}
                    >
                        <Button
                            variant={
                                activeTab === 'seekerCreate'
                                    ? 'outlined'
                                    : 'contained'
                            }
                            disableElevation
                            startIcon={<WorkOutlineRounded />}
                            onClick={() => setActiveTab('create')}
                            aria-pressed={activeTab === 'create'}
                            sx={{
                                flex: { xs: 1, md: 'initial' },
                                minHeight: 42,
                                px: 2,
                                borderRadius: 999,
                                textTransform: 'none',
                                fontWeight: 700,
                                ...(activeTab === 'seekerCreate'
                                    ? {
                                          color: 'text.primary',
                                          borderColor: 'divider',
                                      }
                                    : {
                                          color: '#fff',
                                          background: BRAND_GRADIENT,
                                      }),
                                '&:hover':
                                    activeTab === 'seekerCreate'
                                        ? {
                                              borderColor: BRAND_GOLD,
                                              bgcolor: 'action.hover',
                                          }
                                        : {
                                              background: BRAND_GRADIENT,
                                              filter: 'brightness(0.94)',
                                          },
                            }}
                        >
                            {t('pages.jobs.tabs.create', 'نزّل وظيفة')}
                        </Button>
                        <Button
                            variant={
                                activeTab === 'seekerCreate'
                                    ? 'contained'
                                    : 'outlined'
                            }
                            disableElevation
                            startIcon={<PersonAddAlt1Rounded />}
                            onClick={() => setActiveTab('seekerCreate')}
                            aria-pressed={activeTab === 'seekerCreate'}
                            sx={{
                                flex: { xs: 1, md: 'initial' },
                                minHeight: 42,
                                px: 2,
                                borderRadius: 999,
                                textTransform: 'none',
                                fontWeight: 700,
                                ...(activeTab === 'seekerCreate'
                                    ? {
                                          color: '#fff',
                                          background: BRAND_GRADIENT,
                                      }
                                    : {
                                          color: 'text.primary',
                                          borderColor: 'divider',
                                      }),
                                '&:hover': {
                                    borderColor: BRAND_GOLD,
                                    ...(activeTab === 'seekerCreate'
                                        ? {
                                              background: BRAND_GRADIENT,
                                              filter: 'brightness(0.94)',
                                          }
                                        : { bgcolor: 'transparent' }),
                                },
                            }}
                        >
                            {t(
                                'pages.jobs.tabs.seekerCreate',
                                'بدور على شغل',
                            )}
                        </Button>
                    </Stack>
                </Stack>
            </Stack>

            {activeTab === 'create' && (
                <Paper
                    variant='outlined'
                    sx={{ p: { xs: 2, md: 4 }, borderRadius: 3, maxWidth: 840, mx: 'auto' }}
                >
                    <CreateJob embedded />
                </Paper>
            )}

            {activeTab === 'seekerCreate' && (
                <Paper
                    variant='outlined'
                    sx={{ p: { xs: 2, md: 4 }, borderRadius: 3, maxWidth: 840, mx: 'auto' }}
                >
                    <CreateJobSeeker onCreated={() => setActiveTab('seekers')} />
                </Paper>
            )}

            {activeTab === 'seekers' && (
                <JobSeekersSection onCreate={() => setActiveTab('seekerCreate')} />
            )}

            {activeTab === 'jobs' && (
                <>
                    <CategoryRail
                        value={filters.category}
                        onChange={(category) => {
                            setSelectedJobId(null);
                            setFilters((prev) => ({ ...prev, category, page: 1 }))
                        }}
                    />

                    {/* Filters toolbar */}
                    <Box
                        sx={{
                            display: 'flex',
                            flexWrap: 'wrap',
                            alignItems: 'center',
                            gap: 1,
                            mb: 2,
                        }}
                    >
                        <Button
                            variant='outlined'
                            onClick={() => setFiltersOpen((prev) => !prev)}
                            aria-expanded={filtersOpen}
                            startIcon={<FilterListRounded />}
                            sx={{
                                gap: 0.5,
                                borderRadius: 999,
                                px: 2.5,
                                textTransform: 'none',
                                fontWeight: 600,
                                color: 'text.primary',
                                borderColor:
                                    filtersOpen || activeFiltersCount > 0
                                        ? BRAND_GOLD
                                        : 'divider',
                                '&:hover': {
                                    borderColor: BRAND_GOLD,
                                    bgcolor: 'transparent',
                                },
                            }}
                        >
                            {t('pages.jobs.filters.title', 'Filters')}

                            {activeFiltersCount > 0 && (
                                <Box
                                    component='span'
                                    sx={{
                                        minWidth: 20,
                                        height: 20,
                                        px: 0.5,
                                        display: 'inline-grid',
                                        placeItems: 'center',
                                        borderRadius: 999,
                                        fontSize: 12,
                                        color: '#fff',
                                        background: BRAND_GRADIENT,
                                    }}
                                >
                                    {activeFiltersCount}
                                </Box>
                            )}
                        </Button>

                        {activeFiltersCount > 0 && (
                            <Button
                                onClick={handleReset}
                                startIcon={<RestartAltRounded />}
                                sx={{
                                    gap: 0.5,
                                    textTransform: 'none',
                                    color: 'text.secondary',
                                }}
                            >
                                {t('pages.jobs.filters.reset', 'Reset')}
                            </Button>
                        )}

                        {!loading && !loadError && totalResults !== null && (
                            <Chip
                                size='small'
                                variant='outlined'
                                label={
                                    <>
                                        <bdi>
                                            {totalResults.toLocaleString(
                                                i18n.language,
                                            )}
                                        </bdi>{' '}
                                        {t('pages.jobs.resultsLabel')}
                                    </>
                                }
                                sx={{
                                    marginInlineStart: 'auto',
                                    borderColor: 'divider',
                                    fontWeight: 600,
                                }}
                            />
                        )}
                    </Box>

                    <Collapse in={filtersOpen} unmountOnExit>
                        <Paper
                            variant='outlined'
                            sx={{ p: 2, mb: 3, borderRadius: 3 }}
                        >
                            <JobsFilters
                                filters={filters}
                                onSearch={handleSearch}
                                onReset={handleReset}
                            />
                        </Paper>
                    </Collapse>

                    {loadError ? (
                        <LoadErrorState
                            title={t('pages.jobs.errors.loadListingsTitle')}
                            message={t('pages.jobs.errors.loadListings')}
                            retryLabel={t('pages.jobs.actions.retry')}
                            onRetry={() => void loadJobs(filters)}
                        />
                    ) : loading ? (
                        <TicketsSkeleton layout='split' count={5} />
                    ) : (
                        <>
                            <JobsGrid
                                jobs={jobs}
                                onCreate={() => setActiveTab('create')}
                                layout='split'
                                selectedJobId={selectedJobId}
                                onSelectJob={setSelectedJobId}
                            />

                            {totalPages > 1 && (
                                <Box
                                    sx={{
                                        display: 'flex',
                                        justifyContent: 'center',
                                        mt: 4,
                                    }}
                                >
                                    <Pagination
                                        count={totalPages}
                                        page={filters.page ?? 1}
                                        onChange={handlePageChange}
                                        sx={{
                                            '& .MuiPaginationItem-root.Mui-selected':
                                                {
                                                    background: BRAND_GRADIENT,
                                                    color: '#fff',
                                                },
                                        }}
                                    />
                                </Box>
                            )}
                        </>
                    )}
                </>
            )}
        </Container>
    );
};

export default JobsPage;