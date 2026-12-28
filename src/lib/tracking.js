
import { db } from "./firebase";
import { collection, addDoc, serverTimestamp, query, where, getDocs, writeBatch, Timestamp, doc, setDoc, updateDoc, increment } from "firebase/firestore";
import { VISIT_IDLE_MS, detectBrowser, detectDevice, sriLankaDay } from "./visitReport";

// Local and preview copies share the live database, so only the real site may record.
const isLiveSite = () => window.location.hostname === "lahiruenterprises.com";

/**
 * Tracks a WhatsApp click event in Firestore.
 * @param {Object} details - Additional details about the click (e.g., source, service).
 */
export const trackWhatsAppClick = async (details = {}) => {
    if (!isLiveSite()) return;
    if (countsAsVisitor()) recordVisit(1);
    try {
        const { sourcePage, serviceName, language } = details;

        // Basic device detection
        const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
        const deviceType = isMobile ? "mobile" : "desktop";

        await addDoc(collection(db, "inquiries"), {
            createdAt: serverTimestamp(),
            source: {
                page: sourcePage || window.location.pathname,
                device: deviceType,
                referrer: document.referrer || "Direct"
            },
            service: {
                type: serviceName || "General"
            },
            customer: {
                language: language || navigator.language.split('-')[0]
            }
        });
        console.log("WhatsApp click tracked");
    } catch (error) {
        console.error("Error tracking WhatsApp click:", error);
    }
};

/**
 * Deletes inquiries older than 10 days.
 */
export const cleanupOldData = async () => {
    try {
        const tenDaysAgo = new Date();
        tenDaysAgo.setDate(tenDaysAgo.getDate() - 10);

        const q = query(
            collection(db, "inquiries"),
            where("createdAt", "<", Timestamp.fromDate(tenDaysAgo))
        );

        const snapshot = await getDocs(q);

        if (snapshot.empty) {
            return;
        }

        const batch = writeBatch(db);
        snapshot.docs.forEach((doc) => {
            batch.delete(doc.ref);
        });

        await batch.commit();
        console.log(`Cleaned up ${snapshot.size} old records.`);
    } catch (error) {
        // Silent fail
    }
};

/**
 * Tracks unique daily visitors.
 * Should be called once per session/day.
 */
export const trackVisitor = async () => {
    if (!isLiveSite()) return;
    try {
        const today = new Date().toISOString().split('T')[0];
        const lastVisit = localStorage.getItem('last_visit_date');

        if (lastVisit === today) {
            return; // Already tracked for today
        }

        const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
        const deviceType = isMobile ? "mobile" : "desktop";

        const statsRef = doc(db, "daily_stats", today);

        await setDoc(statsRef, {
            date: today,
            visitors: increment(1),
            devices: {
                [deviceType]: increment(1)
            }
        }, { merge: true });

        localStorage.setItem('last_visit_date', today);
        console.log("Visitor tracked");
    } catch (error) {
        console.error("Error tracking visitor:", error);
    }
};

const VISIT_KEY = "visit";
const STAFF_KEY = "staff_browser";

/** Marks this browser as staff, so its visits to the public site are not counted. */
export const markStaffBrowser = () => {
    try { localStorage.setItem(STAFF_KEY, "1"); } catch { /* storage blocked */ }
};

const countsAsVisitor = () => {
    try {
        return isLiveSite()
            && !window.location.pathname.startsWith("/admin")
            && !localStorage.getItem(STAFF_KEY)
            && !navigator.webdriver
            && !/bot|crawl|spider|headless|lighthouse|pagespeed|preview/i.test(navigator.userAgent);
    } catch {
        return false; // storage blocked: visits could not be told apart
    }
};

// Cloudflare answers this path on every site it serves; only the country code is used.
const visitorCountry = async () => {
    try {
        const res = await fetch("/cdn-cgi/trace", { signal: AbortSignal.timeout(3000) });
        const code = /^loc=([A-Z]{2})$/m.exec(await res.text())?.[1];
        return code && code !== "XX" ? code : "unknown";
    } catch {
        return "unknown";
    }
};

// Starts a visit, or keeps the open one active. Queued so a quick click cannot start a second visit.
let visitQueue = Promise.resolve();
const recordVisit = (whatsapp = 0) => {
    visitQueue = visitQueue.then(async () => {
        try {
            let visit = JSON.parse(localStorage.getItem(VISIT_KEY)) || {};
            if (Date.now() - visit.active < VISIT_IDLE_MS) {
                await updateDoc(doc(db, "visits", visit.id), {
                    lastActiveAt: serverTimestamp(),
                    ...(whatsapp && { whatsapp: increment(1) })
                });
            } else {
                const ref = doc(collection(db, "visits"));
                await setDoc(ref, {
                    startedAt: serverTimestamp(),
                    lastActiveAt: serverTimestamp(),
                    prev: visit.day || "",
                    device: detectDevice(navigator.userAgent),
                    browser: detectBrowser(navigator.userAgent),
                    country: await visitorCountry(),
                    whatsapp
                });
                visit = { id: ref.id, day: sriLankaDay(Date.now()) };
            }
            localStorage.setItem(VISIT_KEY, JSON.stringify({ ...visit, active: Date.now() }));
        } catch (error) {
            console.error("Error recording visit:", error);
        }
    });
};

/**
 * Records this visit for the Analytics page. Call once when the site opens; returns a cleanup function.
 */
export const trackVisit = () => {
    if (!countsAsVisitor()) return undefined;

    let used = false;
    let beats = 0;
    const markUsed = () => { used = true; };
    const events = ["pointerdown", "scroll", "keydown"];
    events.forEach((event) => window.addEventListener(event, markUsed, { passive: true }));

    // The delay skips people and bots that leave at once
    const start = setTimeout(recordVisit, 3000);
    // Tabs that are hidden or forgotten send nothing
    const heartbeat = setInterval(() => {
        if (!used || beats >= 5 || document.visibilityState !== "visible" || !countsAsVisitor()) return;
        used = false;
        beats += 1;
        recordVisit();
    }, 180000);

    return () => {
        clearTimeout(start);
        clearInterval(heartbeat);
        events.forEach((event) => window.removeEventListener(event, markUsed));
    };
};
