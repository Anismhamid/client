
import api from './api';

export interface SavedSearchInput {
    name: string;
    keyword?: string;
    category?: string;
    subCategory?: string;
    minPrice?: number;
    maxPrice?: number;
    location?: string;
    notificationsEnabled?: boolean;
}

export interface SavedSearch extends SavedSearchInput {
    _id: string;
    createdAt?: string;
    updatedAt?: string;
    /** عدد الإعلانات المطابقة حاليًا (يضيفه الخادم لقائمة البحث المحفوظ). */
    matchCount?: number;
    /** تاريخ أحدث إعلان مطابق، إن وُجد. */
    lastMatchedAt?: string | null;
}

/** إعلان مطابق لبحث محفوظ — الحقول اختيارية لأن الخادم قد يرسل نسخة مختصرة. */
export interface SavedSearchMatch {
    _id?: string;
    product_name?: string;
    title?: string;
    price?: number;
    location?: string;
    category?: string;
    subcategory?: string;
    subCategory?: string;
    createdAt?: string;
    image?: { url?: string } | string;
    imageUrl?: string;
    seller?: { slug?: string } | string | null;
}

export interface SavedSearchMatchesResult {
    matches: SavedSearchMatch[];
    matchCount?: number;
    lastMatchedAt?: string | null;
}

interface SavedSearchMatchesResponse {
    matches?: SavedSearchMatch[];
    posts?: SavedSearchMatch[];
    results?: SavedSearchMatch[];
    data?:
        | SavedSearchMatch[]
        | {
              matches?: SavedSearchMatch[];
              posts?: SavedSearchMatch[];
              results?: SavedSearchMatch[];
              matchCount?: number;
              lastMatchedAt?: string | null;
          };
    matchCount?: number;
    lastMatchedAt?: string | null;
}

const normalizeMatches = (
    data: SavedSearchMatchesResponse | SavedSearchMatch[],
): SavedSearchMatchesResult => {
    if (Array.isArray(data)) return { matches: data };

    const nested =
        data.data && !Array.isArray(data.data) ? data.data : undefined;
    const matches =
        data.matches ??
        data.posts ??
        data.results ??
        (Array.isArray(data.data) ? data.data : undefined) ??
        nested?.matches ??
        nested?.posts ??
        nested?.results ??
        [];

    return {
        matches: Array.isArray(matches) ? matches : [],
        matchCount: data.matchCount ?? nested?.matchCount,
        lastMatchedAt: data.lastMatchedAt ?? nested?.lastMatchedAt,
    };
};

/**
 * Latest posts matching a saved search (preview on demand).
 * Backend endpoint: GET /saved-searches/:id/matches
 */
export const getSavedSearchMatches = async (
    searchId: string,
): Promise<SavedSearchMatchesResult> => {
    const response = await api.get<
        SavedSearchMatchesResponse | SavedSearchMatch[]
    >(`/saved-searches/${encodeURIComponent(searchId)}/matches`);

    return normalizeMatches(response.data);
};

interface SavedSearchListResponse {
    savedSearches?: SavedSearch[];
    data?: SavedSearch[];
}

const normalizeList = (
    data: SavedSearchListResponse | SavedSearch[],
): SavedSearch[] => {
    if (Array.isArray(data)) return data;
    if (Array.isArray(data.savedSearches)) return data.savedSearches;
    if (Array.isArray(data.data)) return data.data;
    return [];
};

/**
 * Get the current user's saved searches.
 * Backend endpoint: GET /saved-searches
 */
export const getSavedSearches = async (): Promise<SavedSearch[]> => {
    const response = await api.get<SavedSearchListResponse | SavedSearch[]>(
        '/saved-searches',
    );

    return normalizeList(response.data);
};

/**
 * Save a new product search.
 * Backend endpoint: POST /saved-searches
 */
export const createSavedSearch = async (
    input: SavedSearchInput,
): Promise<SavedSearch> => {
    const response = await api.post<SavedSearch>('/saved-searches', {
        ...input,
        notificationsEnabled: input.notificationsEnabled ?? true,
    });

    return response.data;
};

/**
 * Delete a saved search owned by the current user.
 * Backend endpoint: DELETE /saved-searches/:id
 */
export const deleteSavedSearch = async (
    searchId: string,
): Promise<void> => {
    await api.delete(`/saved-searches/${encodeURIComponent(searchId)}`);
};

/**
 * Enable or disable notifications for a saved search.
 * Backend endpoint: PATCH /saved-searches/:id
 */
export const updateSavedSearch = async (
    searchId: string,
    updates: Partial<
        Pick<SavedSearchInput, 'notificationsEnabled' | 'maxPrice' | 'minPrice'>
    >,
): Promise<SavedSearch> => {
    const response = await api.patch<SavedSearch>(
        `/saved-searches/${encodeURIComponent(searchId)}`,
        updates,
    );

    return response.data;
};
