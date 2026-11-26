import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import ToastContainer from './components/Toast';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import AcademicOverview from './pages/AcademicOverview';
import Portfolio from './pages/Portfolio';
import Assessments from './pages/Assessments';
import PredictionLab from './pages/PredictionLab';
import ActionPlan from './pages/ActionPlan';
import PredictionHistory from './pages/PredictionHistory';
import AdminAnalytics from './pages/AdminAnalytics';
import Profile from './pages/Profile';
import NotFound from './pages/NotFound';

// Layout with persistent top navigation for protected platform pages
function AppLayout() {
  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#18181B] flex flex-col font-sans">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <Routes>
            {/* Public Auth Routes */}
            <Route path="/login" element={<Login />} />

            {/* Protected Routes (All 9 Blueprint Screens) */}
            <Route
              element={
                <ProtectedRoute>
                  <AppLayout />
                </ProtectedRoute>
              }
            >
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/academics" element={<AcademicOverview />} />
              <Route path="/portfolio" element={<Portfolio />} />
              <Route path="/assessments" element={<Assessments />} />
              <Route path="/predictions" element={<PredictionLab />} />
              <Route path="/action-plan" element={<ActionPlan />} />
              <Route path="/history" element={<PredictionHistory />} />
              <Route path="/admin" element={<AdminAnalytics />} />
              <Route path="/profile" element={<Profile />} />
            </Route>

            {/* Default Route Redirect */}
            <Route path="/" element={<Navigate to="/dashboard" replace />} />

            {/* 404 Catch-All */}
            <Route path="*" element={<NotFound />} />
          </Routes>

          {/* Toast Notification Container */}
          <ToastContainer />
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
