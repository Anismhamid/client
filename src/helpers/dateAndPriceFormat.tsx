import dayjs from 'dayjs';

/**
 *
 * @param date
 * @returns formated date to local ILS
 */
export const formatDate = (date: string) => {
    return dayjs(date).format('HH:mm - DD/MM/YYYY');
};

/**
 *
 * @param price
 * @returns formated price to local ILS
 */
export const formatPrice = (price: number) => {
    if (price === undefined || price === null || isNaN(price)) {
        return '—';
    }

    return price.toLocaleString('he-IL', {
        style: 'currency',
        currency: 'ILS',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    });
};

/** A price is displayable only when it is a finite, positive amount. */
export const hasValidPrice = (price?: number | null): price is number =>
    typeof price === 'number' && Number.isFinite(price) && price > 0;

/**
 * Returns a usable discount percentage, or 0 when the sale data is missing
 * or invalid. A zero/invalid base price can never carry a discount badge.
 */
export const getValidDiscount = (
    price?: number | null,
    sale?: boolean | null,
    discount?: number | null,
): number => {
    if (!hasValidPrice(price) || !sale) return 0;
    if (
        typeof discount !== 'number' ||
        !Number.isFinite(discount) ||
        discount <= 0 ||
        discount >= 100
    ) {
        return 0;
    }
    return discount;
};

/** Final customer-facing price after a valid discount, otherwise base price. */
export const getFinalPrice = (
    price?: number | null,
    sale?: boolean | null,
    discount?: number | null,
): number => {
    if (!hasValidPrice(price)) return 0;
    const validDiscount = getValidDiscount(price, sale, discount);
    return validDiscount
        ? price - (price * validDiscount) / 100
        : price;
};
