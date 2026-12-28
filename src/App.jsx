
import React, { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Home from '@/pages/Home';
import { SettingsProvider } from '@/context/SettingsContext';
import { trackVisitor, trackVisit } from '@/lib/tracking';
import { useEffect } from 'react';

// Admin pages load only when opened, so public visitors don't download them
const Login = lazy(() => import('@/pages/admin/Login'));
const Dashboard = lazy(() => import('@/pages/admin/Dashboard'));
const Analytics = lazy(() => import('@/pages/admin/Analytics'));
const WhatsAppClicks = lazy(() => import('@/pages/admin/WhatsAppClicks'));
const Reviews = lazy(() => import('@/pages/admin/Reviews'));
const Users = lazy(() => import('@/pages/admin/Users'));
const Settings = lazy(() => import('@/pages/admin/Settings'));
const Profile = lazy(() => import('@/pages/admin/Profile'));
const AdminLayout = lazy(() => import('@/components/admin/layout/AdminLayout'));

function App() {
  useEffect(() => {
    trackVisitor();
    return trackVisit();
  }, []);

  return (
    <Router>
      <SettingsProvider>
        <Suspense fallback={null}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/admin/login" element={<Login />} />

          {/* Admin Routes wrapped in AdminLayout */}
          {/* Admin Routes */}
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="inquiries" element={<WhatsAppClicks />} />
            <Route path="reviews" element={<Reviews />} />
            <Route path="users" element={<Users />} />
            <Route path="settings" element={<Settings />} />
            <Route path="profile" element={<Profile />} />
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Route>

          {/* Redirect unknown routes to home */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </Suspense>
      </SettingsProvider>
    </Router>
  );
}

export default App;