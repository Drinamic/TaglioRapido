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
    <nav className="bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 text-white shadow-2xl border-b border-gray-700">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center space-x-3 group">
            <div className="flex items-center justify-center w-12 h-12 bg-gradient-to-br from-primary-400 to-primary-600 rounded-xl shadow-lg group-hover:scale-110 transition-transform">
              <span className="text-2xl">💈</span>
            </div>
            <div>
              <span className="text-2xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-300">
                Barber PWA
              </span>
              <p className="text-xs text-gray-400">Sistema prenotazioni</p>
            </div>
          </Link>

          <div className="flex items-center gap-4">
            {isAuthenticated ? (
              <>
                <div className="hidden md:flex items-center bg-gray-800 px-4 py-2 rounded-xl border border-gray-700">
                  <div className="flex items-center justify-center w-8 h-8 bg-primary-500 rounded-full mr-3">
                    <span className="text-sm font-bold">
                      {user?.name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">{user?.name}</p>
                    <p className="text-xs text-gray-400">Barbiere</p>
                  </div>
                </div>
                <Link
                  to="/barber/dashboard"
                  className="hidden md:flex items-center text-sm font-semibold hover:text-primary-400 transition-colors px-4 py-2 rounded-lg hover:bg-gray-800"
                >
                  <span className="mr-2">📊</span>
                  Dashboard
                </Link>
                <Link
                  to="/barber/settings"
                  className="hidden md:flex items-center text-sm font-semibold hover:text-primary-400 transition-colors px-4 py-2 rounded-lg hover:bg-gray-800"
                >
                  <span className="mr-2">⚙️</span>
                  Impostazioni
                </Link>
                <button
                  onClick={handleLogout}
                  className="flex items-center text-sm bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 px-4 py-2 rounded-xl font-semibold transition-all shadow-lg hover:shadow-xl"
                >
                  <span className="mr-2">🚪</span>
                  Logout
                </button>
              </>
            ) : (
              <Link
                to="/barber/login"
                className="flex items-center text-sm bg-gradient-to-r from-primary-600 to-primary-700 hover:from-primary-700 hover:to-primary-800 px-5 py-2.5 rounded-xl font-bold transition-all shadow-lg hover:shadow-xl"
              >
                <span className="mr-2">🔐</span>
                Area Barbiere
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};