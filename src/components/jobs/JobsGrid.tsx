import { FunctionComponent } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import {
    alpha,
    Avatar,
    Box,
    Button,
    Chip,
    Divider,
    Paper,
    Stack,
    Typography,
    useMediaQuery,
    useTheme,
} from '@mui/material';
import {
    BusinessOutlined,
    CheckRounded,
    LocationOnOutlined,
    PaymentsOutlined,
    WorkOutline,
} from '@mui/icons-material';

import { Job } from '../../interfaces/jobs.types';
import { path } from '../../routes/routes';
import {
    BRAND_BROWN,
    BRAND_GOLD,
    BRAND_GRADIENT,
} from '../pages/Jobs/jobsBrand';
import { CategoryIcon } from '../pages/Jobs/jobsIcons';
import {
    JOB_CATEGORIES,
    labelOf,
    timeAgo,
} from '../pages/Jobs/Jobsoptions';
import {
    ArrowFab,
    EmptyState,
    isRecent,
    NewBadge,
    Reveal,
    SalaryTag,
    JOB_SPLIT_GRID_SX,
    Ticket,
    TicketBand,
    TICKETS_GRID_SX,
} from './ticketParts';
import { DISPLAY_FONT } from '../pages/Jobs/jobBrand';

// ─── Ticket ────────────────────────────────────────────────

const JobTicket: FunctionComponent<{
    job: Job;
    selected?: boolean;
    onSelect?: () => void;
}> = ({ job, selected = false, onSelect }) => {
    const { t, i18n } = useTranslation();

    const badge = t('pages.jobs.offerBadge', 'وظيفة شاغرة');
    const category = labelOf(t, 'categories', JOB_CATEGORIES, job.category);

    const salaryText =
        [job.salaryMin, job.salaryMax]
            .filter((n): n is number => n !== undefined && n !== null)
            .map((n) => n.toLocaleString(i18n.language))
            .join(' - ') || null;

    const posted = timeAgo(job.createdAt, i18n.language);
    const requirements = (job.requirements ?? []).slice(0, 2);
    const initial = (job.companyName || job.jobTitle || '?')
        .trim()
        .charAt(0)
        .toUpperCase();

    return (
        <Ticket
            tone='offer'
            selected={selected}
            paperProps={
                onSelect
                    ? {
                          component: 'button',
                          type: 'button',
                          onClick: onSelect,
                          'aria-pressed': selected,
                          'aria-label': job.jobTitle,
                      }
                    : {
                          component: RouterLink,
                          to: `${path.jobs}/${job._id}`,
                      }
            }
            band={
                <TicketBand
                    tone='offer'
                    icon={<CategoryIcon category={job.category} />}
                    label={category || badge}
                    trailing={category ? badge : undefined}
                />
            }
            footer={
                <Stack
                    direction='row'
                    alignItems='center'
                    justifyContent='space-between'
                    spacing={1}
                >
                    <Box sx={{ minWidth: 0 }}>
                        <SalaryTag
                            amount={salaryText}
                            period={
                                job.salaryPeriod
                                    ? t(
                                          `pages.jobs.salaryPeriods.${job.salaryPeriod}`,
                                      )
                                    : undefined
                            }
                        />
                        <Stack
                            direction='row'
                            spacing={0.75}
                            alignItems='center'
                            sx={{ mt: 0.25 }}
                        >
                            {posted && (
                                <Typography
                                    variant='caption'
                                    color='text.secondary'
                                    noWrap
                                >
                                    {posted}
                                </Typography>
                            )}
                            {isRecent(job.createdAt) && <NewBadge />}
                        </Stack>
                    </Box>
                    <ArrowFab />
                </Stack>
            }
        >
            <Stack direction='row' spacing={1.75} alignItems='flex-start'>
                <Avatar
                    variant='rounded'
                    src={job.seller?.image?.url}
                    alt={job.companyName}
                    sx={{
                        width: 52,
                        height: 52,
                        flexShrink: 0,
                        borderRadius: '14px',
                        fontFamily: DISPLAY_FONT,
                        fontWeight: 800,
                        color: BRAND_BROWN,
                        bgcolor: alpha(BRAND_GOLD, 0.14),
                    }}
                >
                    {initial}
                </Avatar>

                <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography
                        component='h3'
                        sx={{
                            fontFamily: DISPLAY_FONT,
                            fontWeight: 700,
                            fontSize: '1.1rem',
                            lineHeight: 1.4,
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                        }}
                    >
                        {job.jobTitle}
                    </Typography>

                    {job.companyName && (
                        <Typography
                            color='text.secondary'
                            variant='body2'
                            noWrap
                            sx={{ mt: 0.25 }}
                        >
                            {job.companyName}
                        </Typography>
                    )}

                    {job.location && (
                        <Stack
                            direction='row'
                            spacing={0.5}
                            alignItems='center'
                            sx={{ mt: 0.25, color: 'text.secondary' }}
                        >
                            <LocationOnOutlined sx={{ fontSize: 17 }} />
                            <Typography variant='body2' noWrap>
                                {job.location}
                            </Typography>
                        </Stack>
                    )}
                </Box>
            </Stack>

            <Stack direction='row' flexWrap='wrap' gap={0.75} sx={{ mt: 2 }}>
                <Chip
                    size='small'
                    icon={<WorkOutline sx={{ color: '#fff !important' }} />}
                    label={t(`pages.jobs.types.${job.type}`)}
                    sx={{
                        background: BRAND_GRADIENT,
                        color: '#fff',
                        fontWeight: 600,
                    }}
                />
                {job.experienceLevel && (
                    <Chip
                        size='small'
                        variant='outlined'
                        label={t(
                            `pages.jobs.experienceLevels.${job.experienceLevel}`,
                        )}
                    />
                )}
                {job.remote && (
                    <Chip
                        size='small'
                        variant='outlined'
                        label={t('pages.jobs.remote')}
                        sx={{ borderColor: BRAND_GOLD }}
                    />
                )}
            </Stack>

            {requirements.length > 0 && (
                <Stack spacing={0.5} sx={{ mt: 1.5 }}>
                    {requirements.map((item, i) => (
                        <Stack
                            key={i}
                            direction='row'
                            spacing={0.75}
                            alignItems='flex-start'
                        >
                            <CheckRounded
                                sx={{ fontSize: 16, mt: '3px', color: BRAND_GOLD }}
                            />
                            <Typography
                                variant='body2'
                                color='text.secondary'
                                noWrap
                            >
                                {item}
                            </Typography>
                        </Stack>
                    ))}
                </Stack>
            )}
        </Ticket>
    );
};

const JobListItem: FunctionComponent<{
    job: Job;
    selected: boolean;
    onSelect: () => void;
}> = ({ job, selected, onSelect }) => {
    const { t } = useTranslation();
    const companyName = job.companyName || job.seller?.name?.first;
    const initial = (companyName || job.jobTitle || '?')
        .trim()
        .charAt(0)
        .toUpperCase();

    return (
        <Paper
            component='button'
            type='button'
            variant='outlined'
            onClick={onSelect}
            aria-pressed={selected}
            sx={{
                width: '100%',
                p: 2,
                borderRadius: 2.5,
                textAlign: 'start',
                font: 'inherit',
                color: 'text.primary',
                borderColor: selected ? BRAND_GOLD : 'divider',
                bgcolor: selected
                    ? alpha(BRAND_GOLD, 0.07)
                    : 'background.paper',
                boxShadow: selected
                    ? `0 6px 22px ${alpha(BRAND_GOLD, 0.12)}`
                    : 'none',
                transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
                '&:hover': {
                    borderColor: BRAND_GOLD,
                    bgcolor: alpha(BRAND_GOLD, 0.05),
                },
                '&:focus-visible': {
                    outline: `2px solid ${BRAND_GOLD}`,
                    outlineOffset: 2,
                },
            }}
        >
            <Stack direction='row' spacing={1.5} alignItems='flex-start'>
                <Avatar
                    variant='rounded'
                    src={job.seller?.image?.url}
                    alt={companyName}
                    sx={{
                        width: 48,
                        height: 48,
                        flexShrink: 0,
                        borderRadius: 1.75,
                        fontFamily: DISPLAY_FONT,
                        fontWeight: 800,
                        color: BRAND_BROWN,
                        bgcolor: alpha(BRAND_GOLD, 0.14),
                    }}
                >
                    {initial}
                </Avatar>

                <Stack spacing={0.75} sx={{ flex: 1, minWidth: 0 }}>
                    <Typography
                        component='h3'
                        variant='subtitle1'
                        fontWeight={750}
                        sx={{
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                        }}
                    >
                        {job.jobTitle}
                    </Typography>
                    {companyName && (
                        <Typography
                            variant='body2'
                            color='text.secondary'
                            noWrap
                        >
                            {companyName}
                        </Typography>
                    )}
                    <Stack
                        direction='row'
                        spacing={0.5}
                        alignItems='center'
                        sx={{ color: 'text.secondary' }}
                    >
                        {job.location && (
                            <>
                                <LocationOnOutlined sx={{ fontSize: 16 }} />
                                <Typography variant='caption' noWrap>
                                    {job.location}
                                </Typography>
                            </>
                        )}
                    </Stack>
                    <Stack direction='row' flexWrap='wrap' gap={0.75}>
                        <Chip
                            size='small'
                            label={t(`pages.jobs.types.${job.type}`)}
                            sx={{
                                height: 24,
                                background: BRAND_GRADIENT,
                                color: '#fff',
                                fontWeight: 600,
                            }}
                        />
                    </Stack>
                </Stack>
            </Stack>
        </Paper>
    );
};

const JobPreview: FunctionComponent<{ job: Job }> = ({ job }) => {
    const { t, i18n } = useTranslation();
    const salaryText =
        [job.salaryMin, job.salaryMax]
            .filter((amount): amount is number => amount !== undefined && amount !== null)
            .map((amount) => amount.toLocaleString(i18n.language))
            .join(' - ') || null;
    const companyName = job.companyName || job.seller?.name?.first;
    const category = job.category
        ? labelOf(t, 'categories', JOB_CATEGORIES, job.category)
        : null;
    const requirements = (job.requirements ?? []).slice(0, 5);
    const benefits = (job.benefits ?? []).slice(0, 4);
    const posted = timeAgo(job.createdAt, i18n.language);
    const initial = (companyName || job.jobTitle || '?')
        .trim()
        .charAt(0)
        .toUpperCase();

    return (
        <Paper
            variant='outlined'
            sx={{
                position: { lg: 'sticky' },
                top: { lg: 88 },
                maxHeight: { lg: 'calc(100dvh - 104px)' },
                overflowY: { lg: 'auto' },
                borderRadius: 3,
                overflowX: 'hidden',
            }}
        >
            <Box sx={{ height: 5, background: BRAND_GRADIENT }} />
            <Stack spacing={2.5} sx={{ p: { xs: 2.5, md: 3 } }}>
                <Stack direction='row' spacing={2} alignItems='flex-start'>
                    <Avatar
                        variant='rounded'
                        src={job.seller?.image?.url}
                        alt={companyName}
                        sx={{
                            width: 64,
                            height: 64,
                            flexShrink: 0,
                            borderRadius: 2,
                            fontFamily: DISPLAY_FONT,
                            fontWeight: 800,
                            color: BRAND_BROWN,
                            bgcolor: alpha(BRAND_GOLD, 0.14),
                        }}
                    >
                        {initial}
                    </Avatar>

                    <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography
                            component='h2'
                            variant='h5'
                            fontWeight={800}
                            sx={{ lineHeight: 1.35, overflowWrap: 'anywhere' }}
                        >
                            {job.jobTitle}
                        </Typography>
                        {companyName && (
                            <Stack
                                direction='row'
                                spacing={0.75}
                                alignItems='center'
                                sx={{ mt: 0.5, color: 'text.secondary' }}
                            >
                                <BusinessOutlined sx={{ fontSize: 18 }} />
                                <Typography variant='body2' fontWeight={600}>
                                    {companyName}
                                </Typography>
                            </Stack>
                        )}
                        <Stack
                            direction='row'
                            spacing={0.75}
                            alignItems='center'
                            flexWrap='wrap'
                            sx={{ mt: 0.5, color: 'text.secondary' }}
                        >
                            {job.location && (
                                <>
                                    <LocationOnOutlined sx={{ fontSize: 17 }} />
                                    <Typography variant='body2'>
                                        {job.location}
                                    </Typography>
                                </>
                            )}
                            {posted && (
                                <Typography variant='caption' color='text.secondary'>
                                    {posted}
                                </Typography>
                            )}
                        </Stack>
                    </Box>
                </Stack>

                <Stack direction='row' flexWrap='wrap' gap={0.75}>
                    <Chip
                        size='small'
                        icon={<WorkOutline sx={{ color: '#fff !important' }} />}
                        label={t(`pages.jobs.types.${job.type}`)}
                        sx={{
                            background: BRAND_GRADIENT,
                            color: '#fff',
                            fontWeight: 600,
                        }}
                    />
                    {job.experienceLevel && (
                        <Chip
                            size='small'
                            variant='outlined'
                            label={t(
                                `pages.jobs.experienceLevels.${job.experienceLevel}`,
                            )}
                        />
                    )}
                    {category && (
                        <Chip size='small' variant='outlined' label={category} />
                    )}
                    {job.remote && (
                        <Chip
                            size='small'
                            variant='outlined'
                            label={t('pages.jobs.remote')}
                            sx={{ borderColor: BRAND_GOLD }}
                        />
                    )}
                </Stack>

                <Button
                    component={RouterLink}
                    to={`${path.jobs}/${job._id}`}
                    variant='contained'
                    disableElevation
                    startIcon={<WorkOutline />}
                    sx={{
                        minHeight: 44,
                        borderRadius: 2,
                        textTransform: 'none',
                        fontWeight: 700,
                        color: '#fff',
                        background: BRAND_GRADIENT,
                        '&:hover': {
                            background: BRAND_GRADIENT,
                            filter: 'brightness(0.94)',
                        },
                    }}
                >
                    {t('pages.jobs.preview.viewFullDetails')}
                </Button>

                <Divider />

                <Box>
                    <Typography
                        component='h3'
                        variant='h6'
                        fontWeight={700}
                        sx={{ mb: 1.5 }}
                    >
                        {t('pages.jobs.preview.overview')}
                    </Typography>
                    <Stack spacing={1.5}>
                        {salaryText && (
                            <Stack direction='row' spacing={1.25} alignItems='center'>
                                <PaymentsOutlined color='action' />
                                <Box>
                                    <Typography variant='caption' color='text.secondary'>
                                        {t('pages.jobs.form.salarySection')}
                                    </Typography>
                                    <Typography fontWeight={700}>
                                        <bdi>{salaryText}</bdi> ₪
                                        {job.salaryPeriod && (
                                            <Typography
                                                component='span'
                                                variant='body2'
                                                color='text.secondary'
                                            >
                                                {' / '}
                                                {t(
                                                    `pages.jobs.salaryPeriods.${job.salaryPeriod}`,
                                                )}
                                            </Typography>
                                        )}
                                    </Typography>
                                </Box>
                            </Stack>
                        )}
                        {job.industry && (
                            <Stack direction='row' spacing={1.25} alignItems='center'>
                                <BusinessOutlined color='action' />
                                <Box>
                                    <Typography variant='caption' color='text.secondary'>
                                        {t('pages.jobs.form.industry')}
                                    </Typography>
                                    <Typography fontWeight={600}>
                                        {job.industry}
                                    </Typography>
                                </Box>
                            </Stack>
                        )}
                    </Stack>
                </Box>

                {requirements.length > 0 && (
                    <Box>
                        <Typography
                            component='h3'
                            variant='subtitle1'
                            fontWeight={700}
                            sx={{ mb: 1 }}
                        >
                            {t('pages.jobs.requirements')}
                        </Typography>
                        <Stack component='ul' spacing={1} sx={{ m: 0, p: 0, listStyle: 'none' }}>
                            {requirements.map((item, index) => (
                                <Stack
                                    key={index}
                                    component='li'
                                    direction='row'
                                    spacing={1}
                                    alignItems='flex-start'
                                >
                                    <CheckRounded
                                        sx={{ fontSize: 18, mt: '2px', color: BRAND_GOLD }}
                                    />
                                    <Typography variant='body2' color='text.secondary'>
                                        {item}
                                    </Typography>
                                </Stack>
                            ))}
                        </Stack>
                    </Box>
                )}

                {benefits.length > 0 && (
                    <Box>
                        <Typography
                            component='h3'
                            variant='subtitle1'
                            fontWeight={700}
                            sx={{ mb: 1 }}
                        >
                            {t('pages.jobs.benefits')}
                        </Typography>
                        <Stack component='ul' spacing={1} sx={{ m: 0, p: 0, listStyle: 'none' }}>
                            {benefits.map((item, index) => (
                                <Stack
                                    key={index}
                                    component='li'
                                    direction='row'
                                    spacing={1}
                                    alignItems='flex-start'
                                >
                                    <CheckRounded
                                        sx={{ fontSize: 18, mt: '2px', color: BRAND_GOLD }}
                                    />
                                    <Typography variant='body2' color='text.secondary'>
                                        {item}
                                    </Typography>
                                </Stack>
                            ))}
                        </Stack>
                    </Box>
                )}
            </Stack>
        </Paper>
    );
};

const JobPreviewEmpty: FunctionComponent = () => {
    const { t } = useTranslation();

    return (
        <Paper
            variant='outlined'
            sx={{
                position: { lg: 'sticky' },
                top: { lg: 88 },
                minHeight: 320,
                borderRadius: 3,
                overflow: 'hidden',
            }}
        >
            <Box sx={{ height: 5, bgcolor: 'divider' }} />
            <Stack
                spacing={1.5}
                alignItems='center'
                justifyContent='center'
                sx={{ minHeight: 315, p: 4, textAlign: 'center' }}
            >
                <Box
                    sx={{
                        width: 64,
                        height: 64,
                        display: 'grid',
                        placeItems: 'center',
                        borderRadius: 2,
                        color: BRAND_BROWN,
                        bgcolor: alpha(BRAND_GOLD, 0.14),
                    }}
                >
                    <WorkOutline sx={{ fontSize: 32 }} />
                </Box>
                <Typography fontWeight={700} color='text.secondary'>
                    {t('pages.jobs.preview.selectPrompt')}
                </Typography>
            </Stack>
        </Paper>
    );
};

// ─── Grid ──────────────────────────────────────────────────

interface JobsGridProps {
    jobs: Job[];
    onCreate?: () => void;
    layout?: 'grid' | 'split';
    selectedJobId?: string | null;
    onSelectJob?: (jobId: string) => void;
}

const JobsGrid: FunctionComponent<JobsGridProps> = ({
    jobs,
    onCreate,
    layout = 'grid',
    selectedJobId,
    onSelectJob,
}) => {
    const { t } = useTranslation();
    const theme = useTheme();
    const isDesktop = useMediaQuery(theme.breakpoints.up('lg'));
    const selectedJob = jobs.find((job) => job._id === selectedJobId);

    if (jobs.length === 0) {
        return (
            <EmptyState
                icon={<WorkOutline fontSize='inherit' />}
                title={t('pages.jobs.empty', 'ما في وظائف هون')}
                hint={t(
                    'pages.jobs.emptyHint',
                    'جرّب قسم تاني، أو غيّر الفلاتر.',
                )}
                actionLabel={
                    onCreate ? t('pages.jobs.tabs.create', 'نزّل وظيفة') : undefined
                }
                onAction={onCreate}
            />
        );
    }

    if (layout === 'split' && isDesktop) {
        return (
            <Box sx={JOB_SPLIT_GRID_SX}>
                <Stack spacing={1.5} sx={{ minWidth: 0 }}>
                    {jobs.map((job, i) => (
                        <Reveal key={job._id} index={i}>
                            <JobListItem
                                job={job}
                                selected={job._id === selectedJobId}
                                onSelect={() => onSelectJob?.(job._id)}
                            />
                        </Reveal>
                    ))}
                </Stack>
                {selectedJob ? (
                    <JobPreview job={selectedJob} />
                ) : (
                    <JobPreviewEmpty />
                )}
            </Box>
        );
    }

    return (
        <Box sx={TICKETS_GRID_SX}>
            {jobs.map((job, i) => (
                <Reveal key={job._id} index={i}>
                    <JobTicket job={job} />
                </Reveal>
            ))}
        </Box>
    );
};

export default JobsGrid;