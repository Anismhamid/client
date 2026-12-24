// Logo component with variants
import { useState } from 'react';
import {
    Box,
    CardMedia,
    Typography,
    useMediaQuery,
    useTheme,
} from '@mui/material';
import { m } from 'framer-motion';

interface SafqaLogoProps {
    onClick?: () => void;
}

const SafqaLogo = ({ onClick }: SafqaLogoProps) => {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const [isHovered, setIsHovered] = useState(false);

    return (
        <Box
            component={m.div}
            whileHover={{ scale: 1.045, y: -1 }}
            whileTap={{ scale: 0.98 }}
            onHoverStart={() => setIsHovered(true)}
            onHoverEnd={() => setIsHovered(false)}
            onClick={onClick}
            sx={{
                display: 'inline-flex',
                alignItems: 'center',
                cursor: 'pointer',
                gap: 1,
                textDecoration: 'none',
            }}
        >
            {/* Animated Icon */}
            <Box
                component={m.div}
                animate={{
                    rotate: isHovered ? [0, -5, 5, 0] : 0,
                    borderRadius: isHovered ? '20px' : '16px',
                }}
                transition={{ duration: 0.3 }}
                sx={{
                    width: { xs: 36, sm: 70 },
                    height: { xs: 36, sm: 70 },
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    textDecoration: 'none',
                    filter: isHovered
                        ? 'drop-shadow(0 14px 22px rgba(139,69,19,0.38))'
                        : 'drop-shadow(0 8px 16px rgba(139,69,19,0.24))',
                    background: 'linear-gradient(145deg, rgba(245,212,138,0.34), rgba(255,255,255,0.08))',
                    border: '1px solid rgba(184,134,11,0.22)',
                    overflow: 'hidden',
                    transition: 'filter 0.3s ease',
                }}
            >
                <CardMedia
                    component='img'
                    image='/d3.png'
                    alt='صفقة | Safqa'
                    sx={{ width: '100%', height: '100%' }}
                />
            </Box>

            {/* Text (hidden on very small screens) */}
            {!isMobile && (
                <Box>
                    <Typography
                        variant='h6'
                        sx={{
                            fontWeight: 900,
                            fontSize: '1.45rem',
                            letterSpacing: '-0.03em',
                            lineHeight: 1.2,
                            background: `linear-gradient(135deg, ${theme.palette.text.primary}, ${theme.palette.primary.main})`,
                            backgroundClip: 'text',
                            WebkitBackgroundClip: 'text',
                            color: 'transparent',
                        }}
                    >
                        صفقة
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 0.5 }}>
                        <Typography
                            variant='caption'
                            sx={{ color: 'text.secondary', fontWeight: 500 }}
                        >
                            SAFQA
                        </Typography>
                        <Typography
                            variant='caption'
                            sx={{ color: 'text.disabled' }}
                        >
                            ספקה
                        </Typography>
                    </Box>
                </Box>
            )}
        </Box>
    );
};
export default SafqaLogo;
