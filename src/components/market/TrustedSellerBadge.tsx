import { FunctionComponent, useEffect, useState } from 'react';
import { Box, Chip, Skeleton, Stack, Tooltip, Typography } from '@mui/material';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import StarIcon from '@mui/icons-material/Star';
import BoltIcon from '@mui/icons-material/Bolt';
import { useTranslation } from 'react-i18next';

import { getSellerTrust, SellerTrust } from '../../services/marketInsights';
import { BRAND } from '../navbar/theme/brand';

export interface TrustedSellerBadgeProps {
    /** Ready trust payload; when provided no request is made. */
    trust?: SellerTrust | null;
    /** Seller id or slug; fetched lazily when `trust` is not provided. */
    identifier?: string;
    /** Chip only (level + score), without the detail rows. */
    compact?: boolean;
    /** Show the reasons list under the badge. */
    showReasons?: boolean;
}

/**
 * Trust signal derived from marketplace activity (ratings, sales, replies).
 * It is NOT identity verification and the copy says so explicitly.
 */
const TrustedSellerBadge: FunctionComponent<TrustedSellerBadgeProps> = ({
    trust: trustProp,
    identifier,
    compact = false,
    showReasons = false,
}) => {
    const { t } = useTranslation();
    const [fetched, setFetched] = useState<SellerTrust | null>(null);
    const [loading, setLoading] = useState(false);
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        if (trustProp || !identifier) return;
        const controller = new AbortController();
        // eslint-disable-next-line react-hooks/set-state-in-effect -- fetch lifecycle state
        setLoading(true);
        setFailed(false);
        getSellerTrust(identifier, controller.signal)
            .then(setFetched)
            .catch(() => {
                if (!controller.signal.aborted) setFailed(true);
            })
            .finally(() => {
                if (!controller.signal.aborted) setLoading(false);
            });
        return () => controller.abort();
    }, [trustProp, identifier]);

    const trust = trustProp ?? fetched;

    if (loading && !trust) {
        return <Skeleton variant='rounded' width={150} height={28} />;
    }
    // Stay silent on failure so profile/post layouts never break.
    if (!trust || failed) return null;

    const levelLabel = t(`ideas.trust.levels.${trust.level}`, {
        defaultValue: trust.level,
    });
    const score = Math.round(trust.score);
    const disclaimer = t('ideas.trust.disclaimer');

    const chip = (
        <Chip
            icon={<VerifiedUserIcon />}
            label={`${levelLabel} · ${score}`}
            size={compact ? 'small' : 'medium'}
            sx={{
                fontWeight: 700,
                color: trust.isTrusted ? '#fff' : BRAND.brown,
                background: trust.isTrusted ? BRAND.gradient : BRAND.creamDeep,
                border: `1px solid ${BRAND.border}`,
                '& .MuiChip-icon': {
                    color: trust.isTrusted ? '#fff' : BRAND.goldDark,
                },
            }}
        />
    );

    if (compact) {
        return <Tooltip title={disclaimer}>{chip}</Tooltip>;
    }

    const responseText =
        trust.responseRate != null
            ? t('ideas.trust.responseRate', {
                  rate: Math.round(
                      trust.responseRate <= 1
                          ? trust.responseRate * 100
                          : trust.responseRate,
                  ),
              })
            : null;
    const medianText =
        trust.medianResponseMinutes != null
            ? t('ideas.trust.medianResponse', {
                  minutes: Math.round(trust.medianResponseMinutes),
              })
            : null;

    return (
        <Box
            sx={{
                border: `1px solid ${BRAND.border}`,
                borderRadius: `${BRAND.radius.md}px`,
                background: BRAND.gradientSoft,
                p: 1.5,
            }}
        >
            <Stack
                direction='row'
                spacing={1}
                alignItems='center'
                flexWrap='wrap'
                useFlexGap
            >
                <Tooltip title={disclaimer}>{chip}</Tooltip>
                {trust.ratingAverage != null && trust.ratingCount > 0 && (
                    <Stack direction='row' spacing={0.4} alignItems='center'>
                        <StarIcon sx={{ fontSize: 17, color: BRAND.gold }} />
                        <Typography variant='body2' fontWeight={700}>
                            {trust.ratingAverage.toFixed(1)}
                        </Typography>
                        <Typography variant='body2' color='text.secondary'>
                            ({trust.ratingCount})
                        </Typography>
                    </Stack>
                )}
                {(responseText || medianText) && (
                    <Stack direction='row' spacing={0.4} alignItems='center'>
                        <BoltIcon sx={{ fontSize: 17, color: BRAND.goldDark }} />
                        <Typography variant='body2'>
                            {[responseText, medianText]
                                .filter(Boolean)
                                .join(' · ')}
                        </Typography>
                    </Stack>
                )}
            </Stack>

            <Typography variant='caption' color='text.secondary' display='block' mt={0.75}>
                {t('ideas.trust.summary', {
                    sold: trust.soldListings,
                    active: trust.activeListings,
                })}
                {' — '}
                {disclaimer}
            </Typography>

            {showReasons && trust.reasons.length > 0 && (
                <Box component='ul' sx={{ m: 0, mt: 0.75, ps: 2.5 }}>
                    {trust.reasons.map((reason) => (
                        <Typography
                            component='li'
                            variant='caption'
                            color='text.secondary'
                            key={reason}
                        >
                            {t(`ideas.trust.reasons.${reason}`, {
                                defaultValue: reason,
                            })}
                        </Typography>
                    ))}
                </Box>
            )}
        </Box>
    );
};

export default TrustedSellerBadge;
