import React from "react";
import AuthGuard from "@/components/admin/AuthGuard";
import AdminSidebar from "./AdminSidebar";
import AdminHeader from "./AdminHeader";
import { Outlet } from "react-router-dom";
import { Toaster } from "@/components/ui/toaster";

export default function AdminLayout() {
    return (
        <AuthGuard>
            <div className="min-h-screen font-sans text-brand-text bg-brand-bg">
                <AdminHeader />
                {/* Bottom padding keeps content clear of the mobile tab bar */}
                <div className="flex pb-24 md:pb-0">
                    <AdminSidebar />
                    <main className="flex-1 min-w-0 w-full max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
                        <Outlet />
                    </main>
                </div>
                <Toaster />
            </div>
        </AuthGuard>
    );
}
