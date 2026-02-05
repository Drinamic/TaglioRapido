import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/hooks/useAuth';

export const Navbar = () => {
  const { isAuthenticated, user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/barber/login');
  };

  return (
    <nav className="bg-gray-800 text-white shadow-lg">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          <Link to="/" className="text-xl font-bold">
            💈 Barber PWA
          </Link>

          <div className="flex items-center gap-4">
            {isAuthenticated ? (
              <>
                <span className="text-sm text-gray-300">
                  Ciao, {user?.name}
                </span>
                <Link
                  to="/barber/dashboard"
                  className="text-sm hover:text-primary-400 transition"
                >
                  Dashboard
                </Link>
                <button
                  onClick={handleLogout}
                  className="text-sm bg-red-600 hover:bg-red-700 px-3 py-1 rounded transition"
                >
                  Logout
                </button>
              </>
            ) : (
              <Link
                to="/barber/login"
                className="text-sm bg-primary-600 hover:bg-primary-700 px-3 py-1 rounded transition"
              >
                Login Barbiere
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};