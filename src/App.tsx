import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { ToastProvider } from './context/ToastContext';
import { ProtectedRoute } from './components/ProtectedRoute';

// Public Pages
import { HomePage } from './pages/landing/HomePage';
import { AboutPage } from './pages/landing/AboutPage';
import { ContactPage } from './pages/landing/ContactPage';
import { ImpactPage } from './pages/landing/ImpactPage';
import { NotFoundPage } from './pages/landing/NotFoundPage';

// Auth Pages
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';

// Donor Module
import { DonorDashboard } from './pages/donor/DonorDashboard';
import { AddDonationPage } from './pages/donor/AddDonationPage';
import { MyDonationsPage } from './pages/donor/MyDonationsPage';
import { DonationDetailsPage } from './pages/donor/DonationDetailsPage';
import { DonorProfilePage } from './pages/donor/DonorProfilePage';

// Shelter Module
import { ShelterDashboard } from './pages/shelter/ShelterDashboard';
import { CreateRequestPage } from './pages/shelter/CreateRequestPage';
import { MyRequestsPage } from './pages/shelter/MyRequestsPage';
import { ShelterInventoryPage } from './pages/shelter/ShelterInventoryPage';
import { ShelterProfilePage } from './pages/shelter/ShelterProfilePage';

// Volunteer Module
import { VolunteerDashboard } from './pages/volunteer/VolunteerDashboard';
import { AvailableTasksPage } from './pages/volunteer/AvailableTasksPage';
import { MyTasksPage } from './pages/volunteer/MyTasksPage';
import { CompletedDeliveriesPage } from './pages/volunteer/CompletedDeliveriesPage';
import { VolunteerProfilePage } from './pages/volunteer/VolunteerProfilePage';

// Admin Module
import { AdminOverviewPage } from './pages/admin/AdminOverviewPage';
import { UserManagementPage } from './pages/admin/UserManagementPage';
import { DonationManagementPage } from './pages/admin/DonationManagementPage';
import { ShelterRequestsPage } from './pages/admin/ShelterRequestsPage';
import { TaskManagementPage } from './pages/admin/TaskManagementPage';
import { AdminAnalyticsPage } from './pages/admin/AdminAnalyticsPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <ToastProvider>
      <AppProvider>
        <BrowserRouter>
          <ScrollToTop />
          <Routes>
            {/* Public Website */}
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/impact" element={<ImpactPage />} />
            <Route path="/contact" element={<ContactPage />} />

            {/* Authentication */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />

            {/* Donor Routes */}
            <Route
              path="/donor"
              element={
                <ProtectedRoute allowedRoles={['DONOR']}>
                  <DonorDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/donor/add"
              element={
                <ProtectedRoute allowedRoles={['DONOR']}>
                  <AddDonationPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/donor/donations"
              element={
                <ProtectedRoute allowedRoles={['DONOR']}>
                  <MyDonationsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/donor/donations/:id"
              element={
                <ProtectedRoute allowedRoles={['DONOR', 'ADMIN']}>
                  <DonationDetailsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/donor/profile"
              element={
                <ProtectedRoute allowedRoles={['DONOR']}>
                  <DonorProfilePage />
                </ProtectedRoute>
              }
            />

            {/* Shelter Routes */}
            <Route
              path="/shelter"
              element={
                <ProtectedRoute allowedRoles={['SHELTER']}>
                  <ShelterDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/shelter/create-request"
              element={
                <ProtectedRoute allowedRoles={['SHELTER']}>
                  <CreateRequestPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/shelter/requests"
              element={
                <ProtectedRoute allowedRoles={['SHELTER']}>
                  <MyRequestsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/shelter/inventory"
              element={
                <ProtectedRoute allowedRoles={['SHELTER']}>
                  <ShelterInventoryPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/shelter/profile"
              element={
                <ProtectedRoute allowedRoles={['SHELTER']}>
                  <ShelterProfilePage />
                </ProtectedRoute>
              }
            />

            {/* Volunteer Routes */}
            <Route
              path="/volunteer"
              element={
                <ProtectedRoute allowedRoles={['VOLUNTEER']}>
                  <VolunteerDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/volunteer/available"
              element={
                <ProtectedRoute allowedRoles={['VOLUNTEER']}>
                  <AvailableTasksPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/volunteer/my-tasks"
              element={
                <ProtectedRoute allowedRoles={['VOLUNTEER']}>
                  <MyTasksPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/volunteer/completed"
              element={
                <ProtectedRoute allowedRoles={['VOLUNTEER']}>
                  <CompletedDeliveriesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/volunteer/profile"
              element={
                <ProtectedRoute allowedRoles={['VOLUNTEER']}>
                  <VolunteerProfilePage />
                </ProtectedRoute>
              }
            />

            {/* Admin Routes */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <AdminOverviewPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/users"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <UserManagementPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/donations"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <DonationManagementPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/requests"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <ShelterRequestsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/tasks"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <TaskManagementPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/analytics"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <AdminAnalyticsPage />
                </ProtectedRoute>
              }
            />

            {/* 404 Fallback */}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </BrowserRouter>
      </AppProvider>
    </ToastProvider>
  );
}
