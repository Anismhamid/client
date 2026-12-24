import { Tabs as MuiTabs, Tab, alpha } from '@mui/material';
import { FunctionComponent, SyntheticEvent } from 'react';
import {
    Storefront,
    Star,
    ChatBubbleTwoTone,
    WorkOutlined,
} from '@mui/icons-material';
import { useTranslation } from 'react-i18next';

const BRAND_GOLD = '#B8860B';
const BRAND_BROWN = '#8B4513';

interface TabsProps {
    tabValue: number;
    handleTabChange: (event: SyntheticEvent, newValue: number) => void;
}

const CustomTabs: FunctionComponent<TabsProps> = ({
    handleTabChange,
    tabValue,
}) => {
    const { t } = useTranslation();

    return (
        <MuiTabs
            value={tabValue}
            onChange={handleTabChange}
            variant='scrollable'
            scrollButtons='auto'
            aria-label={t('profile.title')}
            sx={(theme) => ({
                m: { xs: 1.25, md: 2 },
                p: 0.75,
                borderRadius: 999,
                bgcolor: alpha(theme.palette.text.primary, 0.045),
                border: `1px solid ${alpha(BRAND_GOLD, 0.18)}`,
                '& .MuiTabs-flexContainer': { gap: 0.5 },
                '& .MuiTab-root': {
                    fontWeight: 800,
                    minHeight: 50,
                    borderRadius: 999,
                    textTransform: 'none',
                    color: 'text.secondary',
                    transition: 'all .22s ease',
                },
                '& .Mui-selected': {
                    color: '#fff !important',
                    background: `linear-gradient(135deg, ${BRAND_GOLD}, ${BRAND_BROWN})`,
                    boxShadow: `0 12px 26px -14px ${alpha(BRAND_BROWN, 0.85)}`,
                    '& svg': { color: '#fff !important' },
                },
                '& .MuiTabs-indicator': { display: 'none' },
            })}
        >
            <Tab
                id='tab-0'
                aria-controls='tabpanel-0'
                label={t('common.tabs.posts')}
                icon={<Storefront sx={{ color: BRAND_GOLD }} />}
                iconPosition='end'
                sx={{ gap: 1 }}
            />
            <Tab
                id='tab-1'
                aria-controls='tabpanel-1'
                label={t('common.tabs.jobs')}
                icon={<WorkOutlined sx={{ color: BRAND_BROWN }} />}
                iconPosition='end'
                sx={{ gap: 1 }}
            />
            <Tab
                id='tab-2'
                aria-controls='tabpanel-2'
                label={t('common.tabs.ratings')}
                icon={<Star sx={{ color: BRAND_GOLD }} />}
                iconPosition='end'
                sx={{ gap: 1 }}
            />

            <Tab
                id='tab-3'
                aria-controls='tabpanel-3'
                label={t('common.tabs.contact')}
                icon={<ChatBubbleTwoTone sx={{ color: BRAND_BROWN }} />}
                iconPosition='end'
                sx={{ gap: 1 }}
            />
        </MuiTabs>
    );
};

export default CustomTabs;
