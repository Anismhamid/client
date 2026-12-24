// theme/brand.ts
// مصدر واحد لهوية صفقة — غيّر هون وبيتغير بكل الصفحات.
export const BRAND = {
    gold: '#B8860B',
    goldDark: '#8A6508',
    goldLight: '#F5D48A',
    brown: '#3C3A38',
    saddle: '#8B4513',
    cream: '#FBF6EC',
    creamDeep: '#F4EAD8',
    surface: '#FFFFFF',
    ink: '#2E2A26',
    muted: '#6F655B',
    border: 'rgba(139, 69, 19, 0.16)',
    gradient: 'linear-gradient(135deg, #B8860B 0%, #8B4513 100%)',
    gradientSoft:
        'linear-gradient(135deg, rgba(184,134,11,0.14) 0%, rgba(139,69,19,0.08) 100%)',
    shadow: '0 18px 45px -24px rgba(92, 58, 18, 0.35)',
    shadowHover: '0 24px 55px -24px rgba(92, 58, 18, 0.45)',
    radius: {
        sm: 12,
        md: 16,
        lg: 20,
        xl: 26,
        pill: 999,
    },
    // brown بشفافية، للخطوط والـ hover والظلال
    ledger: (alpha = 0.05) => `rgba(139,69,19,${alpha})`,
    // خطوط الدفتر الأفقية
    ledgerLines: (alpha = 0.05, gap = 26) =>
        `repeating-linear-gradient(rgba(139,69,19,${alpha}) 0px, rgba(139,69,19,${alpha}) 1px, transparent 1px, transparent ${gap}px)`,
} as const;
