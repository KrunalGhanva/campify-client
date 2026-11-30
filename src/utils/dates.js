/* Booking dates are plain YYYY-MM-DD strings, so no time zone can shift them. */
const DAY = 24 * 60 * 60 * 1000;
const toUtc = (day) => Date.parse(`${day}T00:00:00Z`);

export const localToday = () => {
    const now = new Date();
    return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};

export const nextDay = (day) => new Date(toUtc(day) + DAY).toISOString().slice(0, 10);

export const nightsBetween = (checkIn, checkOut) =>
    (checkIn && checkOut ? Math.round((toUtc(checkOut) - toUtc(checkIn)) / DAY) : 0);

/** Accepts "2026-12-05" or a full ISO timestamp. */
export const formatDay = (value) => new Date(`${value.slice(0, 10)}T00:00:00Z`)
    .toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
