import React, { useEffect, useState } from "react";
import * as Menu from "@radix-ui/react-dropdown-menu";
import { ChevronDown, Globe, LogOut, UserCheck } from "lucide-react";
import { auth } from "@/lib/firebase";
import { onAuthStateChanged } from "firebase/auth";
import { Link, useNavigate } from "react-router-dom";

const MENU_ITEM = "flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3 text-base md:text-sm font-medium cursor-pointer outline-none";

export default function AdminHeader() {
    const [user, setUser] = useState(null);
    const navigate = useNavigate();

    useEffect(() => onAuthStateChanged(auth, setUser), []);

    const handleLogout = async () => {
        try {
            await auth.signOut();
            navigate("/admin/login");
        } catch (error) {
            console.error("Logout error:", error);
        }
    };

    const name = user?.displayName || "Admin User";

    return (
        <header className="sticky top-0 z-[60] h-16 px-3 sm:px-6 flex items-center justify-between gap-3 bg-brand-surface/95 backdrop-blur-xl border-b border-zinc-200">
            <Link to="/admin" className="flex min-h-[44px] min-w-0 items-center gap-3">
                <img src="/logo.svg" alt="" width="182" height="151" className="h-9 w-auto shrink-0 rounded-lg" />
                <span className="truncate text-sm sm:text-base font-semibold tracking-tight">Lahiru Enterprises</span>
            </Link>

            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
                <a
                    href="/"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="View website (opens in a new tab)"
                    className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-xl border border-zinc-200 bg-zinc-100 px-3 text-sm font-medium text-brand-body transition-colors hover:bg-zinc-200"
                >
                    <Globe size={16} aria-hidden="true" className="text-brand-accent" />
                    <span className="hidden sm:inline">View website</span>
                </a>

                {user && (
                    <Menu.Root modal={false}>
                        <Menu.Trigger
                            aria-label="Account menu"
                            className="group flex min-h-[44px] items-center gap-2 rounded-xl border border-zinc-200 bg-zinc-100 px-2 text-sm font-medium transition-colors hover:bg-zinc-200 data-[state=open]:border-zinc-900 data-[state=open]:bg-zinc-900 data-[state=open]:text-brand-bg"
                        >
                            <span className="flex h-7 w-7 items-center justify-center overflow-hidden rounded-lg bg-zinc-900 text-xs font-bold text-brand-highlight">
                                {user.photoURL ? <img src={user.photoURL} alt="" className="h-full w-full object-cover" /> : name.charAt(0).toUpperCase()}
                            </span>
                            <span className="hidden md:inline max-w-[140px] truncate">{name}</span>
                            <ChevronDown size={14} aria-hidden="true" className="transition-transform group-data-[state=open]:rotate-180" />
                        </Menu.Trigger>
                        <Menu.Portal>
                            <Menu.Content
                                align="end"
                                sideOffset={8}
                                className="z-[70] w-72 max-w-[calc(100vw-1.5rem)] rounded-2xl border border-zinc-200 bg-brand-surface p-2 font-sans text-brand-text shadow-2xl"
                            >
                                <div className="mb-2 rounded-xl bg-zinc-900 p-4 text-brand-bg">
                                    <p className="truncate text-sm font-semibold">{name}</p>
                                    <p className="mt-0.5 truncate text-sm text-zinc-300">{user.email}</p>
                                </div>
                                <Menu.Item asChild className={`${MENU_ITEM} text-brand-body data-[highlighted]:bg-zinc-100`}>
                                    <Link to="/admin/profile"><UserCheck size={16} aria-hidden="true" /> Your profile</Link>
                                </Menu.Item>
                                <Menu.Item onSelect={handleLogout} className={`${MENU_ITEM} text-red-700 data-[highlighted]:bg-red-50`}>
                                    <LogOut size={16} aria-hidden="true" /> Sign out
                                </Menu.Item>
                            </Menu.Content>
                        </Menu.Portal>
                    </Menu.Root>
                )}
            </div>
        </header>
    );
}
