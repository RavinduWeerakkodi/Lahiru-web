// Pure helpers shared by the visit tracker and the Analytics page. No imports, so Node can test them.

const DAY_MS = 86400000;
const SRI_LANKA_MS = 5.5 * 3600000;
const LIVE_MS = 5 * 60000;

export const VISIT_IDLE_MS = 30 * 60000;

export const sriLankaDay = (ms) => new Date(ms + SRI_LANKA_MS).toISOString().slice(0, 10);

/** Midnight in Sri Lanka at the start of a range of `days` that ends today. */
export const rangeStart = (days, now) => Date.parse(`${sriLankaDay(now - (days - 1) * DAY_MS)}T00:00:00+05:30`);

export const detectDevice = (ua) => {
    if (/iPad|Tablet|Kindle|Silk/i.test(ua) || (/Android/i.test(ua) && !/Mobile/i.test(ua))) return "tablet";
    return /Mobi|iPhone|iPod|Android/i.test(ua) ? "mobile" : "desktop";
};

// Order matters: most browsers also claim to be Chrome or Safari
export const detectBrowser = (ua) => {
    if (/Edg(?:e|A|iOS)?\//i.test(ua)) return "edge";
    if (/OPR\/|Opera|OPiOS/i.test(ua)) return "opera";
    if (/SamsungBrowser/i.test(ua)) return "samsung";
    if (/Firefox\/|FxiOS/i.test(ua)) return "firefox";
    if (/Chrome\/|CriOS/i.test(ua)) return "chrome";
    return /Safari/i.test(ua) ? "safari" : "other";
};

const breakdown = (visits, key) => {
    const counts = {};
    visits.forEach((v) => { counts[v[key]] = (counts[v[key]] || 0) + 1; });
    return Object.entries(counts)
        .map(([name, count]) => ({ name, count, percent: Math.round((count / visits.length) * 100) }))
        .sort((a, b) => b.count - a.count);
};

/**
 * Builds the Analytics page figures. Times are in milliseconds; `prev` is the day of the browser's
 * previous visit, or "". A browser is counted once per period: on the visit whose `prev` is before it.
 */
export const buildReport = (allVisits, days, now) => {
    const start = rangeStart(days, now);
    const visits = allVisits.filter((v) => v.startedAt >= start);
    const summarise = (list, firstDay) => ({
        visits: list.length,
        visitors: list.filter((v) => v.prev < firstDay).length,
        whatsapp: list.reduce((sum, v) => sum + v.whatsapp, 0)
    });

    const hourly = days === 1;
    const slotOf = (ms) => (hourly ? new Date(ms + SRI_LANKA_MS).getUTCHours() : sriLankaDay(ms));
    const slots = hourly
        ? Array.from({ length: 24 }, (_, hour) => hour)
        : Array.from({ length: days }, (_, i) => sriLankaDay(start + i * DAY_MS));
    const bySlot = new Map(slots.map((slot) => [slot, []]));
    visits.forEach((v) => bySlot.get(slotOf(v.startedAt))?.push(v));

    const clicked = visits.filter((v) => v.whatsapp > 0).length;
    return {
        ...summarise(visits, sriLankaDay(start)),
        returning: visits.filter((v) => v.prev).length,
        whatsappRate: visits.length ? Math.round((clicked / visits.length) * 1000) / 10 : 0,
        live: visits.filter((v) => now - v.lastActiveAt < LIVE_MS).sort((a, b) => b.lastActiveAt - a.lastActiveAt),
        trend: slots.map((slot) => ({
            label: hourly ? `${String(slot).padStart(2, "0")}:00` : slot.slice(5),
            ...summarise(bySlot.get(slot), hourly ? sriLankaDay(start) : slot)
        })),
        countries: breakdown(visits, "country"),
        devices: breakdown(visits, "device"),
        browsers: breakdown(visits, "browser")
    };
};
