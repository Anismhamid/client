import api from './api';

/**
 * Market insights + wanted requests (Safqa ideas 2,3,4,5,8,9).
 * Server contract — keep field names exactly as returned by the API.
 */

/* ============================ Price insights ============================ */

export interface PriceInsightsParams {
    category?: string;
    subcategory?: string;
    location?: string;
    excludePostId?: string;
}

export interface PriceInsights {
    sampleCount: number;
    average: number | null;
    median: number | null;
    min: number | null;
    max: number | null;
    p25: number | null;
    p75: number | null;
    currency: 'ILS' | string;
    scope?: string;
}

interface PriceInsightsResponse extends PriceInsights {
    success: boolean;
}

export const getPriceInsights = async (
    params: PriceInsightsParams,
    signal?: AbortSignal,
): Promise<PriceInsights> => {
    const { data } = await api.get<PriceInsightsResponse>(
        '/market-insights/price',
        { params: cleanParams(params), signal },
    );
    return data;
};

/* ================================ Nearby ================================ */

export interface NearbyParams {
    category?: string;
    location?: string;
    radiusKm?: number;
    limit?: number;
}

export interface GeoPoint {
    lat: number;
    lng: number;
}

export interface NearbyCenter extends GeoPoint {
    name?: string;
    /** Always true: city-level approximation, never an exact address. */
    approximate: boolean;
}

export interface NearbyPostImage {
    url?: string;
    alt?: string;
    publicId?: string;
}

export interface NearbyItem {
    _id: string;
    product_name?: string;
    title?: string;
    price?: number;
    sale?: boolean;
    discount?: number;
    category?: string;
    subcategory?: string;
    location?: string;
    city?: string;
    image?: NearbyPostImage | string;
    images?: Array<NearbyPostImage | string>;
    coordinates?: GeoPoint | [number, number] | null;
    distanceKm?: number | null;
    seller?: {
        _id?: string;
        slug?: string;
        name?: string | { first?: string; last?: string };
        image?: NearbyPostImage | string;
    };
    /** Some payloads nest the post; tolerate both shapes. */
    post?: Omit<NearbyItem, 'post'>;
    [key: string]: unknown;
}

export interface NearbyResult {
    center: NearbyCenter | null;
    items: NearbyItem[];
    /** Accepted listings whose city is outside the known-city list. */
    unknownItems: NearbyItem[];
    unknownCount: number;
}

export interface KnownCity {
    name: string;
    lat: number;
    lng: number;
}

/** The only cities the nearby map can centre on. */
export const getKnownCities = async (): Promise<KnownCity[]> => {
    const { data } = await api.get<{ cities?: KnownCity[] }>(
        '/market-insights/nearby/cities',
    );
    return Array.isArray(data.cities) ? data.cities : [];
};

interface NearbyResponse {
    success: boolean;
    center?: NearbyCenter | null;
    items?: NearbyItem[];
    unknownItems?: NearbyItem[];
    unknownCount?: number;
}

export const getNearbyDeals = async (
    params: NearbyParams,
    signal?: AbortSignal,
): Promise<NearbyResult> => {
    const { data } = await api.get<NearbyResponse>('/market-insights/nearby', {
        params: cleanParams(params),
        signal,
    });
    return {
        center: data.center ?? null,
        items: data.items ?? [],
        unknownItems: data.unknownItems ?? [],
        unknownCount: data.unknownCount ?? 0,
    };
};

/** Flatten a possibly-nested nearby item and normalise its coordinates. */
export const normalizeNearbyItem = (
    item: NearbyItem,
): NearbyItem & { point: GeoPoint | null } => {
    const flat: NearbyItem = item.post
        ? ({
              ...item.post,
              city: item.city ?? item.post.city,
              coordinates: item.coordinates ?? item.post.coordinates,
              distanceKm: item.distanceKm ?? item.post.distanceKm,
          } as NearbyItem)
        : item;
    return { ...flat, point: toGeoPoint(flat.coordinates) };
};

export const toGeoPoint = (
    coordinates: NearbyItem['coordinates'],
): GeoPoint | null => {
    if (!coordinates) return null;
    if (Array.isArray(coordinates)) {
        // GeoJSON order: [lng, lat]
        const [lng, lat] = coordinates;
        return isFiniteNumber(lat) && isFiniteNumber(lng) ? { lat, lng } : null;
    }
    const { lat, lng } = coordinates;
    return isFiniteNumber(lat) && isFiniteNumber(lng) ? { lat, lng } : null;
};

/* ============================== Seller trust ============================= */

export interface SellerTrust {
    score: number;
    level: string;
    isTrusted: boolean;
    ratingAverage: number | null;
    ratingCount: number;
    activeListings: number;
    soldListings: number;
    totalListings: number;
    memberSince?: string | null;
    accountAgeDays?: number | null;
    responseRate: number | null;
    medianResponseMinutes: number | null;
    responseSampleCount: number;
    reasons: string[];
}

interface TrustResponse {
    success: boolean;
    trust: SellerTrust;
}

export const getSellerTrust = async (
    identifier: string,
    signal?: AbortSignal,
): Promise<SellerTrust> => {
    const { data } = await api.get<TrustResponse>(
        `/market-insights/trust/${encodeURIComponent(identifier)}`,
        { signal },
    );
    return data.trust;
};

/* =========================== AI listing suggestion =========================== */

export interface ListingSuggestionParams {
    imageUrl: string;
    imageName?: string;
    hint?: string;
    language?: string;
}

export interface ListingSuggestion {
    title: string;
    category: string;
    subcategory?: string;
    description: string;
    suggestedPrice: number | null;
    priceRange?: { min: number; max: number } | [number, number] | null;
    confidence: number | null;
    source?: string;
    /** Always true: the seller must review before publishing. */
    needsReview: boolean;
}

interface ListingSuggestionResponse {
    success: boolean;
    suggestion: ListingSuggestion;
}

export const getAiListingSuggestion = async (
    params: ListingSuggestionParams,
    signal?: AbortSignal,
): Promise<ListingSuggestion> => {
    const { data } = await api.post<ListingSuggestionResponse>(
        '/ai/listing-suggestion',
        params,
        { signal },
    );
    return data.suggestion;
};

/* ============================= Wanted requests ============================= */

export type WantedStatus = 'open' | 'closed' | string;

export interface WantedOwner {
    _id: string;
    name?: string | { first?: string; last?: string };
    slug?: string;
    image?: NearbyPostImage | string;
}

export interface WantedRequest {
    _id: string;
    title: string;
    description?: string;
    category?: string;
    subcategory?: string;
    location?: string;
    city?: string;
    budget?: number | null;
    budgetMin?: number | null;
    budgetMax?: number | null;
    status: WantedStatus;
    owner?: WantedOwner;
    createdAt?: string;
    updatedAt?: string;
    [key: string]: unknown;
}

export interface WantedListParams {
    category?: string;
    location?: string;
    q?: string;
    status?: WantedStatus;
    page?: number;
    limit?: number;
}

export interface WantedListResult {
    items: WantedRequest[];
    page: number;
    totalPages?: number;
    total?: number;
}

export interface WantedPayload {
    title: string;
    description: string;
    category: string;
    subcategory?: string;
    location: string;
    budgetMin?: number | null;
    budgetMax?: number | null;
    status?: WantedStatus;
}

interface WantedListResponse {
    success: boolean;
    items?: WantedRequest[];
    requests?: WantedRequest[];
    data?: WantedRequest[];
    page?: number;
    totalPages?: number;
    total?: number;
    pagination?: { page?: number; totalPages?: number; total?: number };
}

interface WantedItemResponse {
    success: boolean;
    item?: WantedRequest;
    request?: WantedRequest;
    data?: WantedRequest;
}

const toWantedList = (data: WantedListResponse, page: number): WantedListResult => ({
    items: data.items ?? data.requests ?? data.data ?? [],
    page: data.page ?? data.pagination?.page ?? page,
    totalPages: data.totalPages ?? data.pagination?.totalPages,
    total: data.total ?? data.pagination?.total,
});

const toWantedItem = (data: WantedItemResponse): WantedRequest =>
    (data.item ?? data.request ?? data.data) as WantedRequest;

export const listWantedRequests = async (
    params: WantedListParams = {},
    signal?: AbortSignal,
): Promise<WantedListResult> => {
    const { data } = await api.get<WantedListResponse>('/wanted-requests', {
        params: cleanParams(params),
        signal,
    });
    return toWantedList(data, params.page ?? 1);
};

export const listMyWantedRequests = async (
    params: Pick<WantedListParams, 'page' | 'limit' | 'status'> = {},
    signal?: AbortSignal,
): Promise<WantedListResult> => {
    const { data } = await api.get<WantedListResponse>('/wanted-requests/mine', {
        params: cleanParams(params),
        signal,
    });
    return toWantedList(data, params.page ?? 1);
};

export const createWantedRequest = async (
    payload: WantedPayload,
): Promise<WantedRequest> => {
    const { data } = await api.post<WantedItemResponse>(
        '/wanted-requests',
        payload,
    );
    return toWantedItem(data);
};

export const updateWantedRequest = async (
    id: string,
    payload: Partial<WantedPayload>,
): Promise<WantedRequest> => {
    const { data } = await api.patch<WantedItemResponse>(
        `/wanted-requests/${encodeURIComponent(id)}`,
        payload,
    );
    return toWantedItem(data);
};

export const closeWantedRequest = (id: string): Promise<WantedRequest> =>
    updateWantedRequest(id, { status: 'closed' });

export const deleteWantedRequest = async (id: string): Promise<void> => {
    await api.delete(`/wanted-requests/${encodeURIComponent(id)}`);
};

/* ================================ Helpers ================================ */

const isFiniteNumber = (value: unknown): value is number =>
    typeof value === 'number' && Number.isFinite(value);

function cleanParams<T extends object>(params: T): Record<string, unknown> {
    return Object.fromEntries(
        Object.entries(params).filter(
            ([, value]) => value !== undefined && value !== null && value !== '',
        ),
    );
}

/** Display name for an owner/seller whose name may be a string or {first,last}. */
export const personDisplayName = (
    name: WantedOwner['name'],
): string => {
    if (!name) return '';
    if (typeof name === 'string') return name.trim();
    return `${name.first ?? ''} ${name.last ?? ''}`.trim();
};

export const personImageUrl = (
    image: WantedOwner['image'],
): string | undefined => {
    if (!image) return undefined;
    return typeof image === 'string' ? image : image.url;
};
