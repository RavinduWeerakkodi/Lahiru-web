import React, { useEffect, useMemo, useState } from "react";
import { db } from "@/lib/firebase";
import { buildReport, rangeStart } from "@/lib/visitReport";
import { collection, getDocs, limit, onSnapshot, orderBy, query, Timestamp, where, writeBatch } from "firebase/firestore";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

const RANGES = [{ days: 1, label: "Today" }, ...[7, 14, 30, 90].map((days) => ({ days, label: `${days} days` }))];
const SERIES = [
    { key: "visitors", name: "Visitors", color: "#047857" },
    { key: "visits", name: "Visits", color: "#0369a1" },
    { key: "whatsapp", name: "WhatsApp clicks", color: "#b45309" }
];
// shortcut: reads every visit in the period, store daily totals once a period passes this many
const MAX_VISITS = 5000;
const CARD = "p-4 md:p-6 rounded-2xl bg-brand-surface border border-zinc-200 shadow-sm";

const regionNames = new Intl.DisplayNames(["en"], { type: "region" });
const countryName = (code) => (code === "unknown" ? "Unknown" : regionNames.of(code));
const titleCase = (text) => text.charAt(0).toUpperCase() + text.slice(1);
const minutes = (ms) => (ms < 60000 ? "under 1 min" : `${Math.floor(ms / 60000)} min`);

const deleteOldVisits = async () => {
    try {
        const cutoff = Timestamp.fromMillis(Date.now() - 91 * 86400000);
        const old = await getDocs(query(collection(db, "visits"), where("startedAt", "<", cutoff), limit(400)));
        if (old.empty) return;
        const batch = writeBatch(db);
        old.forEach((d) => batch.delete(d.ref));
        await batch.commit();
    } catch (error) {
        console.error("Error deleting old visits:", error);
    }
};

function Stat({ title, value, note }) {
    return (
        <div className={CARD}>
            <h2 className="text-sm font-medium text-brand-body">{title}</h2>
            <p className="mt-1 text-2xl md:text-3xl font-bold text-brand-text">{value}</p>
            <p className="mt-1 text-sm text-brand-muted">{note}</p>
        </div>
    );
}

function Breakdown({ title, rows, format }) {
    return (
        <section className={CARD}>
            <h2 className="text-lg font-semibold text-brand-text mb-4">{title}</h2>
            {rows.length === 0 && <p className="text-sm text-brand-muted">No visits in this period.</p>}
            <ul className="space-y-3">
                {rows.slice(0, 8).map((row) => (
                    <li key={row.name}>
                        <div className="flex justify-between gap-3 text-sm">
                            <span className="text-brand-text">{format(row.name)}</span>
                            <span className="text-brand-body whitespace-nowrap">{row.count} ({row.percent}%)</span>
                        </div>
                        <div className="mt-1.5 h-1.5 rounded-full bg-zinc-100">
                            <div className="h-full rounded-full bg-brand-accent" style={{ width: `${row.percent}%` }} />
                        </div>
                    </li>
                ))}
            </ul>
        </section>
    );
}

export default function Analytics() {
    const [days, setDays] = useState(7);
    const [visits, setVisits] = useState(null);
    const [failed, setFailed] = useState("");
    const [now, setNow] = useState(() => Date.now());

    useEffect(() => {
        deleteOldVisits();
        const timer = setInterval(() => setNow(Date.now()), 30000);
        return () => clearInterval(timer);
    }, []);

    const start = rangeStart(days, now);
    useEffect(() => {
        setVisits(null);
        setFailed("");
        const recent = query(
            collection(db, "visits"),
            where("startedAt", ">=", Timestamp.fromMillis(start)),
            orderBy("startedAt", "desc"),
            limit(MAX_VISITS)
        );
        return onSnapshot(recent, (snapshot) => {
            setNow(Date.now());
            setVisits(snapshot.docs.map((d) => {
                const data = d.data();
                return { ...data, id: d.id, startedAt: data.startedAt.toMillis(), lastActiveAt: data.lastActiveAt.toMillis() };
            }));
        }, (error) => {
            console.error("Error listening to visits:", error);
            setFailed(error.code === "permission-denied" ? "This account cannot read visits. Publish the latest firestore.rules, or ask an admin for access." : "Could not load analytics. Check your connection, then refresh the page.");
        });
    }, [start]);

    const report = useMemo(() => visits && buildReport(visits, days, now), [visits, days, now]);

    return (
        <div>
            <div className="mb-6 flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold text-brand-text tracking-tight">Analytics</h1>
                    <p className="text-brand-muted mt-1">Real visits to your website. Staff and known bots are not counted.</p>
                </div>
                <div role="group" aria-label="Period" className="grid grid-cols-5 gap-1 rounded-xl bg-brand-surface p-1 border border-zinc-200">
                    {RANGES.map((range) => (
                        <button
                            key={range.days}
                            type="button"
                            aria-pressed={days === range.days}
                            onClick={() => setDays(range.days)}
                            className={`min-h-[44px] rounded-lg px-1 sm:px-4 text-sm font-medium transition-colors ${days === range.days
                                ? "bg-brand-accent text-brand-bg"
                                : "text-brand-body hover:text-brand-text hover:bg-zinc-100"}`}
                        >
                            {range.label}
                        </button>
                    ))}
                </div>
            </div>

            {failed && <p role="alert" className={`${CARD} text-red-700`}>{failed}</p>}
            {!failed && !report && <p role="status" className={`${CARD} text-brand-body`}>Loading visits…</p>}

            {!failed && report && (
                <div className="space-y-4 md:space-y-6">
                    {visits.length === MAX_VISITS && (
                        <p className={`${CARD} text-sm text-brand-body`}>Showing the latest {MAX_VISITS} visits only. Choose a shorter period for exact totals.</p>
                    )}

                    <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 md:gap-6">
                        <Stat title="Visitors" value={report.visitors} note="Different browsers" />
                        <Stat title="Visits" value={report.visits} note="New after 30 min away" />
                        <Stat title="Returning visits" value={report.returning} note="Had visited before" />
                        <Stat title="WhatsApp clicks" value={report.whatsapp} note={`From ${report.whatsappRate}% of visits`} />
                    </div>

                    <section className={CARD}>
                        <h2 className="text-lg font-semibold text-brand-text">On the site now: {report.live.length}</h2>
                        {report.live.length === 0 && <p className="mt-1 text-sm text-brand-muted">Nobody active in the last 5 minutes.</p>}
                        <ul className="divide-y divide-zinc-200">
                            {report.live.slice(0, 20).map((v) => (
                                <li key={v.id} className="flex flex-wrap justify-between gap-x-4 gap-y-1 py-3 text-sm">
                                    <span className="text-brand-text">{countryName(v.country)}, {v.device}, {titleCase(v.browser)}</span>
                                    <span className="text-brand-body">
                                        {v.prev ? "Returning" : "New"}, {minutes(v.lastActiveAt - v.startedAt)}{v.whatsapp > 0 && ", clicked WhatsApp"}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </section>

                    <section className={CARD}>
                        <h2 className="text-lg font-semibold text-brand-text mb-4">{days === 1 ? "Today by hour" : "Visits by day"}</h2>
                        <div className="h-[280px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={report.trend} margin={{ left: -24, right: 8 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" vertical={false} />
                                    <XAxis dataKey="label" stroke="#5b5b64" fontSize={12} tickLine={false} axisLine={false} dy={8} minTickGap={16} />
                                    <YAxis stroke="#5b5b64" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
                                    <Tooltip contentStyle={{ backgroundColor: "#fcfcfd", border: "1px solid #e4e4e7", borderRadius: "8px", color: "#18181b" }} />
                                    <Legend wrapperStyle={{ paddingTop: "16px", fontSize: "14px" }} />
                                    {SERIES.map((s) => (
                                        <Line key={s.key} type="monotone" dataKey={s.key} name={s.name} stroke={s.color} strokeWidth={2} dot={false} activeDot={{ r: 5 }} />
                                    ))}
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    </section>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
                        <Breakdown title="Countries" rows={report.countries} format={countryName} />
                        <Breakdown title="Devices" rows={report.devices} format={titleCase} />
                        <Breakdown title="Browsers" rows={report.browsers} format={titleCase} />
                    </div>

                    <p className="text-sm text-brand-muted">Days follow Sri Lanka time. Visit records older than 90 days are deleted when this page opens.</p>
                </div>
            )}
        </div>
    );
}
