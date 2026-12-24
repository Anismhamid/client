import { FunctionComponent, useEffect, useMemo, useState } from 'react';
import {
    Alert,
    Box,
    Chip,
    Skeleton,
    Stack,
    Typography,
} from '@mui/material';
import InsightsIcon from '@mui/icons-material/Insights';
import { useTranslation } from 'react-i18next';

import {
    getPriceInsights,
    PriceInsights,
} from '../../services/marketInsights';
import { BRAND } from '../navbar/theme/brand';

export interface PriceInsightsCardProps {
    category?: string;
    subcategory?: string;
    location?: string;
    excludePostId?: string;
    /** When set, shows how this price compares with the market median. */
    currentPrice?: number | null;
    /** Ready payload; when provided no request is made. */
    insights?: PriceInsights | null;
}

/**
 * Indicative price range from similar Safqa listings.
 * Explicitly not an official valuation.
 */
const PriceInsightsCard: FunctionComponent<PriceInsightsCardProps> = ({
    category,
    subcategory,
    location,
    excludePostId,
    currentPrice,
    insights: insightsProp,
}) => {
    const { t, i18n } = useTranslation();
    const [fetched, setFetched] = useState<PriceInsights | null>(null);
    const [loading, setLoading] = useState(false);
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        if (insightsProp || !category) return;
        const controller = new AbortController();
        // eslint-disable-next-line react-hooks/set-state-in-effect -- fetch lifecycle state
        setLoading(true);
        setFailed(false);
        getPriceInsights(
            { category, subcategory, location, excludePostId },
            controller.signal,
        )
            .then(setFetched)
            .catch(() => {
                if (!controller.signal.aborted) setFailed(true);
            })
            .finally(() => {
                if (!controller.signal.aborted) setLoading(false);
            });
        return () => controller.abort();
    }, [insightsProp, category, subcategory, location, excludePostId]);

    const insights = insightsProp ?? fetched;

    const money = useMemo(
        () =>
            new Intl.NumberFormat(i18n.language, {
                style: 'currency',
                currency: insights?.currency || 'ILS',
                maximumFractionDigits: 0,
            }),
        [i18n.language, insights?.currency],
    );
    const fmt = (value: number | null | undefined) =>
        value == null ? '—' : money.format(value);

    const shell = (children: React.ReactNode) => (
        <Box
            sx={{
                border: `1px solid ${BRAND.border}`,
                borderRadius: `${BRAND.radius.lg}px`,
                background: `linear-gradient(180deg, ${BRAND.cream} 0%, #fff 100%)`,
                boxShadow: BRAND.shadow,
                p: { xs: 2, sm: 2.5 },
            }}
        >
            <Stack direction='row' spacing={1} alignItems='center' mb={1.5}>
                <InsightsIcon sx={{ color: BRAND.goldDark }} />
                <Typography variant='subtitle1' fontWeight={800}>
                    {t('ideas.price.title')}
                </Typography>
                {insights && insights.sampleCount > 0 && (
                    <Chip
                        size='small'
                        label={t('ideas.price.sample', {
                            count: insights.sampleCount,
                        })}
                        sx={{ background: BRAND.creamDeep, fontWeight: 700 }}
                    />
                )}
            </Stack>
            {children}
        </Box>
    );

    if (loading && !insights) {
        return shell(
            <Stack spacing={1}>
                <Skeleton variant='rounded' height={28} />
                <Skeleton variant='rounded' height={14} />
                <Skeleton variant='rounded' height={14} width='70%' />
            </Stack>,
        );
    }
    if (failed) {
        return shell(
            <Alert severity='warning' variant='outlined'>
                {t('ideas.common.error')}
            </Alert>,
        );
    }
    if (!insights || insights.sampleCount === 0 || insights.median == null) {
        return shell(
            <Typography variant='body2' color='text.secondary'>
                {t('ideas.price.noData')}
            </Typography>,
        );
    }

    const { min, max, p25, p75, median } = insights;
    const span = min != null && max != null && max > min ? max - min : null;
    const pct = (value: number | null) =>
        span && value != null && min != null
            ? Math.min(100, Math.max(0, ((value - min) / span) * 100))
            : null;
    const bandStart = pct(p25);
    const bandEnd = pct(p75);
    const medianPct = pct(median);
    const currentPct =
        currentPrice != null && currentPrice > 0 ? pct(currentPrice) : null;
    const diffPct =
        currentPrice != null && currentPrice > 0 && median > 0
            ? Math.round(((currentPrice - median) / median) * 100)
            : null;

    const stats: Array<{ label: string; value: string }> = [
        { label: t('ideas.price.median'), value: fmt(median) },
        { label: t('ideas.price.average'), value: fmt(insights.average) },
        {
            label: t('ideas.price.typicalRange'),
            value: `${fmt(p25)} – ${fmt(p75)}`,
        },
        {
            label: t('ideas.price.fullRange'),
            value: `${fmt(min)} – ${fmt(max)}`,
        },
    ];

    return shell(
        <>
            <Box
                sx={{
                    display: 'grid',
                    gridTemplateColumns: {
                        xs: 'repeat(2, 1fr)',
                        sm: 'repeat(4, 1fr)',
                    },
                    gap: 1.5,
                }}
            >
                {stats.map((stat) => (
                    <Box key={stat.label}>
                        <Typography variant='caption' color='text.secondary'>
                            {stat.label}
                        </Typography>
                        <Typography variant='body1' fontWeight={800}>
                            {stat.value}
                        </Typography>
                    </Box>
                ))}
            </Box>

            {span && bandStart != null && bandEnd != null && (
                <Box dir='ltr' sx={{ position: 'relative', mt: 2.5, mb: 1 }}>
                    <Box
                        sx={{
                            height: 10,
                            borderRadius: 999,
                            background: BRAND.creamDeep,
                        }}
                    />
                    <Box
                        sx={{
                            position: 'absolute',
                            top: 0,
                            height: 10,
                            borderRadius: 999,
                            background: BRAND.gradient,
                            insetInlineStart: `${bandStart}%`,
                            width: `${Math.max(bandEnd - bandStart, 2)}%`,
                        }}
                    />
                    {medianPct != null && (
                        <Box
                            title={t('ideas.price.median')}
                            sx={{
                                position: 'absolute',
                                top: -4,
                                width: 3,
                                height: 18,
                                borderRadius: 2,
                                background: BRAND.brown,
                                insetInlineStart: `calc(${medianPct}% - 1px)`,
                            }}
                        />
                    )}
                    {currentPct != null && (
                        <Box
                            title={t('ideas.price.current')}
                            sx={{
                                position: 'absolute',
                                top: -7,
                                width: 14,
                                height: 14,
                                borderRadius: '50%',
                                background: '#fff',
                                border: `3px solid ${BRAND.saddle}`,
                                insetInlineStart: `calc(${currentPct}% - 7px)`,
                            }}
                        />
                    )}
                    <Stack
                        direction='row'
                        justifyContent='space-between'
                        mt={0.75}
                    >
                        <Typography variant='caption' color='text.secondary'>
                            {fmt(min)}
                        </Typography>
                        <Typography variant='caption' color='text.secondary'>
                            {fmt(max)}
                        </Typography>
                    </Stack>
                </Box>
            )}

            {diffPct != null && (
                <Typography variant='body2' fontWeight={700} mt={1}>
                    {diffPct === 0
                        ? t('ideas.price.atMedian')
                        : diffPct < 0
                          ? t('ideas.price.belowMedian', {
                                percent: Math.abs(diffPct),
                            })
                          : t('ideas.price.aboveMedian', {
                                percent: diffPct,
                            })}
                </Typography>
            )}

            <Typography
                variant='caption'
                color='text.secondary'
                display='block'
                mt={1}
            >
                {insights.scope
                    ? `${t(`ideas.price.scopes.${insights.scope}`, {
                          defaultValue: insights.scope,
                      })} · `
                    : ''}
                {t('ideas.price.disclaimer')}
            </Typography>
        </>,
    );
};

export default PriceInsightsCard;
