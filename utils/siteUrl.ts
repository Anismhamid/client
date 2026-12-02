const DEFAULT_SITE_URL = 'https://client-qqq1.vercel.app';

export const SITE_URL = (
    import.meta.env.VITE_SITE_URL?.trim() || DEFAULT_SITE_URL
).replace(/\/+$/, '');

export const absoluteSiteUrl = (path: string): string =>
    new URL(path.startsWith('/') ? path : `/${path}`, `${SITE_URL}/`).toString();
