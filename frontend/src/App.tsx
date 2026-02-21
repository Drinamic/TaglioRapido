import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { BookingPage } from './pages/BookingPage';
import { BookingSuccessPage } from './pages/BookingSuccessPage';
import { BookingCheckPage } from './pages/BookingCheckPage';
import { BarberLoginPage } from './pages/BarberLoginPage';
import { BarberDashboardPage } from './pages/BarberDashboardPage';
import { BarberSettingsPage } from './pages/BarberSettingsPage';
import { useAuthStore } from './hooks/useAuth';
import './App.css';

// Protected route per barbiere
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated } = useAuthStore();

  if (!isAuthenticated) {
    return <Navigate to="/barber/login" replace />;
  }

  return <>{children}</>;
};

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <Routes>
          {/* Route pubbliche */}
          <Route path="/" element={<Navigate to="/booking" replace />} />
          <Route path="/booking" element={<BookingPage />} />
          <Route path="/booking/success" element={<BookingSuccessPage />} />
          <Route path="/booking/check" element={<BookingCheckPage />} />

          {/* Route barbiere */}
          <Route path="/barber/login" element={<BarberLoginPage />} />
          <Route
            path="/barber/dashboard"
            element={
              <ProtectedRoute>
                <BarberDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/barber/settings"
            element={
              <ProtectedRoute>
                <BarberSettingsPage />
              </ProtectedRoute>
            }
          />

          {/* 404 */}
          <Route path="*" element={<Navigate to="/booking" replace />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;