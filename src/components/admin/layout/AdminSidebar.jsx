import React, { useState, useEffect } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Link, useLocation } from "react-router-dom";
import { Activity, LayoutDashboard, Menu, MessageCircle, Settings, Star, UserCheck, Users, X } from "lucide-react";
import { auth, db } from "@/lib/firebase";
import { doc, getDoc } from "firebase/firestore";

// `short` is the label in the mobile tab bar
const NAV_ITEMS = [
    { id: "dashboard", name: "Dashboard", short: "Home", path: "/admin", icon: LayoutDashboard, group: "Overview" },
    { id: "analytics", name: "Analytics", short: "Analytics", path: "/admin/analytics", icon: Activity, group: "Overview" },
    { id: "inquiries", name: "WhatsApp Clicks", short: "WhatsApp", path: "/admin/inquiries", icon: MessageCircle, group: "Overview" },
    { id: "reviews", name: "Reviews", short: "Reviews", path: "/admin/reviews", icon: Star, group: "Website" },
    { id: "settings", name: "Settings", short: "Settings", path: "/admin/settings", icon: Settings, group: "Website" },
    { id: "users", name: "Users & Roles", short: "Users", path: "/admin/users", icon: Users, group: "Account" },
    { id: "profile", name: "Profile Settings", short: "Profile", path: "/admin/profile", icon: UserCheck, group: "Account" },
];
// Every signed-in member may open these. Analytics uses the dashboard permission in firestore.rules.
const ALWAYS_ALLOWED = ["dashboard", "analytics", "profile"];

function NavLinks({ items, pathname, onNavigate }) {
    return ["Overview", "Website", "Account"].map((group) => {
        const links = items.filter((item) => item.group === group);
        if (links.length === 0) return null;
        return (
            <div key={group} className="space-y-1 border-t border-zinc-200 pt-4 first:border-0 first:pt-0">
                <p className="px-3 pb-1 text-sm font-semibold uppercase tracking-wider text-brand-muted">{group}</p>
                {links.map(({ path, name, icon: Icon }) => {
                    const active = pathname === path;
                    return (
                        <Link
                            key={path}
                            to={path}
                            onClick={onNavigate}
                            aria-current={active ? "page" : undefined}
                            className={`flex min-h-[44px] items-center gap-3 rounded-xl px-3 text-base md:text-sm transition-colors ${active
                                ? "bg-zinc-900 font-semibold text-brand-bg shadow-sm"
                                : "font-medium text-brand-body hover:bg-zinc-100 hover:text-brand-text"
                                }`}
                        >
                            <Icon size={17} aria-hidden="true" className={active ? "text-brand-highlight" : "text-brand-muted"} />
                            {name}
                            {active && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-brand-highlight" />}
                        </Link>
                    );
                })}
            </div>
        );
    });
}

function Tab({ item }) {
    const Icon = item.icon;
    return (
        <Link to={item.path} className="flex min-h-[44px] min-w-0 flex-1 flex-col items-center justify-center gap-1 text-brand-body">
            <Icon size={19} aria-hidden="true" />
            <span className="text-xs">{item.short}</span>
        </Link>
    );
}

export default function AdminSidebar() {
    const { pathname } = useLocation();
    const [menuOpen, setMenuOpen] = useState(false);
    const [userRole, setUserRole] = useState(null);
    const [userPermissions, setUserPermissions] = useState([]);

    useEffect(() => {
        const unsubscribe = auth.onAuthStateChanged(async (currentUser) => {
            if (currentUser) {
                try {
                    const snapshot = await getDoc(doc(db, "users", currentUser.uid));
                    if (snapshot.exists()) {
                        const userData = snapshot.data();
                        setUserRole(userData.role);
                        setUserPermissions(userData.permissions || []);
                    }
                } catch (err) {
                    console.error(err);
                }
            } else {
                setUserRole(null);
            }
        });
        return () => unsubscribe();
    }, []);

    // The menu sheet is mobile only: close it if the window grows to desktop width
    useEffect(() => {
        const desktop = window.matchMedia("(min-width: 768px)");
        const close = () => setMenuOpen(false);
        desktop.addEventListener("change", close);
        return () => desktop.removeEventListener("change", close);
    }, []);

    const isAdmin = userRole === "superadmin" || userRole === "admin";
    const items = NAV_ITEMS.filter(({ id }) => ALWAYS_ALLOWED.includes(id)
        || isAdmin
        || (userRole === "editor" && userPermissions.includes(id)));

    // The open page sits in the raised centre circle, with up to three other tabs around it
    const active = items.find((item) => item.path === pathname) || items[0];
    const sideTabs = items.slice(0, 4).filter((item) => item !== active).slice(0, 3);
    const ActiveIcon = active.icon;

    return (
        <>
            <aside className="hidden md:block w-64 shrink-0 sticky top-16 h-[calc(100dvh-4rem)] overflow-y-auto border-r border-zinc-200 bg-brand-surface p-4">
                <nav aria-label="Admin" className="space-y-4">
                    <NavLinks items={items} pathname={pathname} />
                </nav>
            </aside>

            <Dialog.Root open={menuOpen} onOpenChange={setMenuOpen}>
                <nav
                    aria-label="Admin tabs"
                    className="md:hidden fixed inset-x-0 bottom-0 z-[60] flex h-[calc(4rem+env(safe-area-inset-bottom,0px))] items-center border-t border-zinc-200 bg-brand-surface/95 px-1 pb-[env(safe-area-inset-bottom,0px)] shadow-[0_-4px_20px_rgba(0,0,0,0.06)] backdrop-blur-xl"
                >
                    {sideTabs.slice(0, 2).map((item) => <Tab key={item.id} item={item} />)}
                    <Link to={active.path} aria-current="page" className="-mt-6 flex min-w-0 flex-1 flex-col items-center">
                        <span className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-brand-surface bg-zinc-900 text-brand-highlight shadow-lg ring-2 ring-brand-highlight">
                            <ActiveIcon size={21} aria-hidden="true" />
                        </span>
                        <span className="mt-1 text-xs font-bold">{active.short}</span>
                    </Link>
                    {sideTabs.slice(2).map((item) => <Tab key={item.id} item={item} />)}
                    <Dialog.Trigger className="flex min-h-[44px] flex-1 flex-col items-center justify-center gap-1 text-brand-body">
                        <Menu size={19} aria-hidden="true" />
                        <span className="text-xs">More</span>
                    </Dialog.Trigger>
                </nav>

                <Dialog.Portal>
                    <Dialog.Overlay className="md:hidden fixed inset-0 z-[100] bg-zinc-900/60" />
                    <Dialog.Content
                        aria-describedby={undefined}
                        className="md:hidden fixed inset-x-0 bottom-0 z-[101] flex max-h-[88dvh] flex-col rounded-t-[28px] border-t border-zinc-200 bg-brand-surface font-sans text-brand-text shadow-2xl outline-none data-[state=open]:animate-in data-[state=open]:slide-in-from-bottom motion-reduce:animate-none"
                    >
                        <div className="flex items-center justify-between border-b border-zinc-200 py-3 pl-5 pr-3">
                            <Dialog.Title className="text-base font-semibold">Menu</Dialog.Title>
                            <Dialog.Close aria-label="Close menu" className="flex h-11 w-11 items-center justify-center rounded-full text-brand-body hover:bg-zinc-100">
                                <X size={18} aria-hidden="true" />
                            </Dialog.Close>
                        </div>
                        <nav aria-label="All admin pages" className="space-y-4 overflow-y-auto overscroll-contain p-4 pb-[calc(1rem+env(safe-area-inset-bottom,0px))]">
                            <NavLinks items={items} pathname={pathname} onNavigate={() => setMenuOpen(false)} />
                        </nav>
                    </Dialog.Content>
                </Dialog.Portal>
            </Dialog.Root>
        </>
    );
}
