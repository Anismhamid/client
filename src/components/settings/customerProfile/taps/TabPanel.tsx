import { Box } from '@mui/material';
import { FunctionComponent } from 'react';

interface TabPanelProps {
    children?: React.ReactNode;
    index: number;
    value: number;
}

const TabPanel: FunctionComponent<TabPanelProps> = ({ children, value, index }) => {
    if (value !== index) return null;

    return (
        <Box
            role='tabpanel'
            id={`tabpanel-${index}`}
            aria-labelledby={`tab-${index}`}
            tabIndex={0}
        >
            <Box sx={{ py: { xs: 1.5, md: 2 } }}>{children}</Box>
        </Box>
    );
};

export default TabPanel;