import { Grid, Box, Chip, Skeleton, Typography } from '@mui/material';
import { FunctionComponent } from 'react';
import { m } from 'framer-motion';
import { LocalOffer, WorkOutline } from '@mui/icons-material';
import { Job } from '../../../../interfaces/jobs.types';
import { User } from '../../../../interfaces/chat/usersMessages';
import { useTranslation } from 'react-i18next';
import JobsCard from '../../../jobs/JobsCard';

// هوية صفقة اللونية الموحدة
const BRAND_GOLD = '#B8860B';
const BRAND_BROWN = '#8B4513';
const BRAND_GRADIENT = `linear-gradient(90deg, ${BRAND_GOLD}, ${BRAND_BROWN})`;

interface JobsTabProps {
    jobs: Job[];
    user: User;
    loading: boolean;
}

// ملاحظة: التبويب (TabPanel) مغلَّف مرة واحدة فقط من الأب CustomerProfile
const JobsTab: FunctionComponent<JobsTabProps> = ({
    jobs,
    user,
    loading,
}) => {
    const { t } = useTranslation();

    return (
        <Box sx={{ px: { xs: 1.5, md: 3 }, pb: 2 }}>
            <Box
                display='flex'
                justifyContent='space-between'
                alignItems='center'
                mb={2}
                gap={1.5}
                flexWrap='wrap'
            >
                <Typography
                    aria-label={t('pages.jobs.postedBy', {
                        defaultValue: 'وظائف',
                    })}
                    data-testid='jobs-tab-title'
                    title={t('pages.jobs.postedBy', { defaultValue: 'وظائف' })}
                    variant='h5'
                    fontWeight='bold'
                    sx={{ position: 'relative' }}
                >
                    {t('pages.jobs.postedBy', { defaultValue: 'وظائف' })}{' '}
                    {user.name?.first}
                    <Box
                        sx={{
                            position: 'absolute',
                            bottom: -8,
                            insetInlineStart: 0,
                            width: 60,
                            height: 4,
                            background: BRAND_GRADIENT,
                            borderRadius: 2,
                        }}
                    />
                </Typography>

                {!loading && <Chip
                    aria-label={t('common.availablePosts', {
                        defaultValue: 'وظائف متاحة',
                    })}
                    title={t('common.availablePosts', {
                        defaultValue: 'وظائف متاحة',
                    })}
                    data-testid='available-posts-chip'
                    icon={<LocalOffer />}
                    label={`${jobs.length} ${t('common.availablePosts')}`}
                    variant='outlined'
                    sx={{
                        px: 1,
                        borderColor: BRAND_GOLD,
                        color: BRAND_BROWN,
                        fontWeight: 700,
                    }}
                />}
            </Box>

            {loading ? (
                <Grid container spacing={{ xs: 1.5, md: 2 }}>
                    {[0, 1, 2].map((item) => (
                        <Grid
                            size={{ xs: 12, sm: 6, md: 4 }}
                            key={item}
                        >
                            <Skeleton
                                variant='rounded'
                                height={250}
                                sx={{ borderRadius: 3 }}
                            />
                        </Grid>
                    ))}
                </Grid>
            ) : jobs.length > 0 ? (
                <Grid container spacing={{ xs: 1.5, md: 2 }}>
                    {jobs.map((job, index) => (
                        <Grid size={{ xs: 12, sm: 6, md: 4 }} key={job._id}>
                            <m.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{
                                    duration: 0.3,
                                    delay: index * 0.05,
                                }}
                            >
                                <JobsCard job={job} />
                            </m.div>
                        </Grid>
                    ))}
                </Grid>
            ) : (
                <Box textAlign='center' py={8}>
                    <WorkOutline
                        sx={{
                            fontSize: 80,
                            color: 'text.secondary',
                            mb: 2,
                        }}
                    />
                    <Typography
                        aria-label={t('pages.jobs.noJobs', {
                            defaultValue: 'ما في وظائف مضافة',
                        })}
                        data-testid='no-jobs-typography'
                        title={t('pages.jobs.noJobs', {
                            defaultValue: 'ما في وظائف مضافة',
                        })}
                        variant='h6'
                        color='text.secondary'
                        gutterBottom
                    >
                        {t('pages.jobs.noJobs', {
                            defaultValue: 'ما في وظائف مضافة',
                        })}
                    </Typography>
                    <Typography
                        variant='body2'
                        color='text.secondary'
                        aria-label={t('pages.jobs.noJobsYet', {
                            defaultValue: `${user.name?.first} لسا ما نشر أي وظيفة`,
                            name: user.name?.first,
                        })}
                        title={t('pages.jobs.noJobsYet', {
                            defaultValue: `${user.name?.first} لسا ما نشر أي وظيفة`,
                            name: user.name?.first,
                        })}
                    >
                        {t('pages.jobs.noJobsYet', {
                            defaultValue: `${user.name?.first} لسا ما نشر أي وظيفة`,
                            name: user.name?.first,
                        })}
                    </Typography>
                </Box>
            )}
        </Box>
    );
};

export default JobsTab;
