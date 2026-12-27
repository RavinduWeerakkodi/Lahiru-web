
import React, { createContext, useContext, useEffect, useState } from 'react';
import { db } from "@/lib/firebase";
import { doc, onSnapshot } from "firebase/firestore";

const SettingsContext = createContext();

export const useSettings = () => useContext(SettingsContext);

export const SettingsProvider = ({ children }) => {
    // These defaults are what scripts/prerender.js writes into the page, so keep them matching the admin settings
    const [settings, setSettings] = useState({
        contactEmail: "lahiruenterprice@gmail.com",
        contactPhone1: "077 222 7556",
        contactPhone2: "075 222 7556",
        contactAddress: "No: 465,\nBiyagama Road,\nPethiyagoda, Sri Lanka",
        contactMapLink: "https://www.google.com/maps/place/Lahiru+Enterprises/@6.9553201,79.8988223,17z/data=!3m1!4b1!4m6!3m5!1s0x3ae25993b78743a1:0x718b894ac776d8ec!8m2!3d6.9553201!4d79.9013972",
        whatsappNumber: "94772227556",
        social: {
            facebook: "https://www.facebook.com/LahiruEnterprises",
            instagram: "",
            linkedin: ""
        },
        maintenanceMode: false
    });
    const [loading, setLoading] = useState(!import.meta.env.SSR);

    useEffect(() => {
        const docRef = doc(db, "settings", "general");
        const unsubscribe = onSnapshot(docRef, (docSnap) => {
            if (docSnap.exists()) {
                const data = docSnap.data();
                // Ensure defaults and structure
                setSettings(prev => ({
                    ...prev,
                    ...data,
                    social: { ...prev.social, ...(data.social || {}) }
                }));
            }
            setLoading(false);
        }, (error) => {
            console.error("Error listening to settings:", error);
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const getWhatsAppLink = (message = "") => {
        const number = settings.whatsappNumber.replace(/[^0-9]/g, '');
        const text = message ? `?text=${encodeURIComponent(message)}` : "";
        return `https://wa.me/${number}${text}`;
    };

    return (
        <SettingsContext.Provider value={{ settings, loading, getWhatsAppLink }}>
            {children}
        </SettingsContext.Provider>
    );
};
