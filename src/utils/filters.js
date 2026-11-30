/* Filtering and sorting for the campground list. Pure functions, tested in tests/filters.test.js. */

export const averageRating = (campground) => {
    const ratings = (campground.reviews || []).map(r => r.rating).filter(r => typeof r === 'number');
    return ratings.length ? ratings.reduce((a, b) => a + b, 0) / ratings.length : null;
};

/** Straight-line distance between two [longitude, latitude] points, in kilometres. */
export const distanceKm = ([lng1, lat1], [lng2, lat2]) => {
    const rad = (deg) => (deg * Math.PI) / 180;
    const a = Math.sin(rad(lat2 - lat1) / 2) ** 2
        + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(rad(lng2 - lng1) / 2) ** 2;
    return 2 * 6371 * Math.asin(Math.sqrt(a));
};

const SORTS = {
    'price-asc':  (a, b) => a.price - b.price,
    'price-desc': (a, b) => b.price - a.price,
    rating:       (a, b) => (averageRating(b) ?? -1) - (averageRating(a) ?? -1),
    distance:     (a, b) => (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity),
};

export const filterCampgrounds = (campgrounds, {
    search = '', amenities = [], maxPrice = '', minRating = '', sort = '', origin = null, radiusKm = '',
} = {}) => {
    const query = search.trim().toLowerCase();

    const result = campgrounds
        .map(c => (origin && c.geometry?.coordinates?.length === 2
            ? { ...c, distanceKm: distanceKm(origin, c.geometry.coordinates) }
            : c))
        .filter(c => !query || c.title?.toLowerCase().includes(query) || c.location?.toLowerCase().includes(query))
        .filter(c => amenities.every(a => c.amenities?.includes(a)))
        .filter(c => maxPrice === '' || c.price <= Number(maxPrice))
        .filter(c => minRating === '' || (averageRating(c) ?? -1) >= Number(minRating))
        .filter(c => !origin || radiusKm === '' || c.distanceKm <= Number(radiusKm));

    return SORTS[sort] ? result.sort(SORTS[sort]) : result;
};
