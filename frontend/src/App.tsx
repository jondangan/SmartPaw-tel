import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import AdminLoginPage from './pages/AdminLoginPage';
import RegisterOwnerPage from './pages/RegisterOwnerPage';
import RegisterSitterPage from './pages/RegisterSitterPage';
import DashboardLayout from './components/DashboardLayout';
import OwnerDashboard from './pages/dashboards/OwnerDashboard';
import SitterDashboard from './pages/dashboards/SitterDashboard';
import AdminDashboard from './pages/dashboards/AdminDashboard';
import MarketplacePage from './pages/dashboards/MarketplacePage';
import BookingTrackerPage from './pages/dashboards/BookingTrackerPage';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route path="/register/owner" element={<RegisterOwnerPage />} />
        <Route path="/register/sitter" element={<RegisterSitterPage />} />

        {/* Dashboard Routes - Owner */}
        <Route path="/owner" element={<DashboardLayout />}>
          <Route path="dashboard" element={<OwnerDashboard />} />
          <Route path="pets" element={<OwnerDashboard />} />
          <Route path="search" element={<OwnerDashboard />} />
          <Route path="bookings" element={<OwnerDashboard />} />
          <Route path="marketplace" element={<MarketplacePage />} />
          <Route path="booking-tracker" element={<BookingTrackerPage />} />
          <Route path="compatibility" element={<OwnerDashboard />} />
          <Route path="emergency" element={<OwnerDashboard />} />
          <Route path="messages" element={<OwnerDashboard />} />
          <Route path="reviews" element={<OwnerDashboard />} />
          <Route path="settings" element={<OwnerDashboard />} />
          <Route path="safety-updates" element={<OwnerDashboard />} />
          <Route path="" element={<Navigate to="dashboard" replace />} />
        </Route>

        {/* Dashboard Routes - Sitter */}
        <Route path="/sitter" element={<DashboardLayout />}>
          <Route path="dashboard" element={<SitterDashboard />} />
          <Route path="profile" element={<SitterDashboard />} />
          <Route path="availability" element={<SitterDashboard />} />
          <Route path="requests" element={<SitterDashboard />} />
          <Route path="assigned-pets" element={<SitterDashboard />} />
          <Route path="messages" element={<SitterDashboard />} />
          <Route path="reviews" element={<SitterDashboard />} />
          <Route path="settings" element={<SitterDashboard />} />
          <Route path="safety-logs" element={<SitterDashboard />} />
          <Route path="" element={<Navigate to="dashboard" replace />} />
        </Route>

        {/* Dashboard Routes - Admin */}
        <Route path="/admin" element={<DashboardLayout />}>
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="users" element={<AdminDashboard />} />
          <Route path="owners" element={<AdminDashboard />} />
          <Route path="sitters" element={<AdminDashboard />} />
          <Route path="pets" element={<AdminDashboard />} />
          <Route path="hotels" element={<AdminDashboard />} />
          <Route path="blood-donors" element={<AdminDashboard />} />
          <Route path="verifications" element={<AdminDashboard />} />
          <Route path="bookings" element={<AdminDashboard />} />
          <Route path="transactions-dashboard" element={<AdminDashboard />} />
          <Route path="payments" element={<AdminDashboard />} />
          <Route path="emergency" element={<AdminDashboard />} />
          <Route path="hotel-reservations" element={<AdminDashboard />} />
          <Route path="reports" element={<AdminDashboard />} />
          <Route path="reports/bookings" element={<AdminDashboard />} />
          <Route path="reports/revenue" element={<AdminDashboard />} />
          <Route path="reports/emergency" element={<AdminDashboard />} />
          <Route path="settings" element={<AdminDashboard />} />
          <Route path="" element={<Navigate to="dashboard" replace />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
