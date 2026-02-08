import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/hooks/useAuth';
import { useState } from 'react';

export const Navbar = () => {
  const { isAuthenticated, user, logout } = useAuthStore();
  const navigate = useNavigate();
  const [showMenu, setShowMenu] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/barber/login');
    setShowMenu(false);
  };

  return (
    <nav className="bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 text-white shadow-2xl border-b border-gray-700">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Icona sinistra */}
          <div className="flex items-center justify-center w-12 h-12 bg-gradient-to-br from-primary-400 to-primary-600 rounded-xl shadow-lg">
            <span className="text-2xl">💈</span>
          </div>

          {/* Titolo centrale */}
          <Link to="/" className="absolute left-1/2 transform -translate-x-1/2">
            <div className="text-center">
              <span className="text-2xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-300">
                Barber PWA
              </span>
              <p className="text-xs text-gray-400">Sistema prenotazioni</p>
            </div>
          </Link>

          {/* Menu destra */}
          <div className="flex items-center gap-2">
            {isAuthenticated ? (
              <>
                {/* Mobile: solo iniziale cliccabile */}
                <button
                  onClick={() => setShowMenu(!showMenu)}
                  className="md:hidden flex items-center justify-center w-10 h-10 bg-primary-500 rounded-full"
                >
                  <span className="text-sm font-bold">
                    {user?.name.charAt(0).toUpperCase()}
                  </span>
                </button>

                {/* Desktop: tutte le icone */}
                <div className="hidden md:flex items-center gap-2">
                  <div className="flex items-center justify-center w-10 h-10 bg-primary-500 rounded-full">
                    <span className="text-sm font-bold">
                      {user?.name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <Link
                    to="/barber/dashboard"
                    className="flex items-center justify-center w-10 h-10 rounded-lg hover:bg-gray-800 transition-colors"
                    title="Dashboard"
                  >
                    <span className="text-xl">📊</span>
                  </Link>
                  <Link
                    to="/barber/settings"
                    className="flex items-center justify-center w-10 h-10 rounded-lg hover:bg-gray-800 transition-colors"
                    title="Impostazioni"
                  >
                    <span className="text-xl">⚙️</span>
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="flex items-center justify-center w-10 h-10 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 rounded-lg transition-all"
                    title="Logout"
                  >
                    <span className="text-xl">🚪</span>
                  </button>
                </div>
              </>
            ) : (
              <Link
                to="/barber/login"
                className="flex items-center justify-center w-10 h-10 bg-gradient-to-r from-primary-600 to-primary-700 hover:from-primary-700 hover:to-primary-800 rounded-lg transition-all"
              >
                <span className="text-xl">🔐</span>
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Menu mobile dropdown */}
      {showMenu && isAuthenticated && (
        <>
          <div
            className="md:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
            onClick={() => setShowMenu(false)}
          />
          <div className="md:hidden absolute right-4 top-20 bg-gray-800 rounded-xl shadow-2xl border border-gray-700 z-50 overflow-hidden">
            <div className="p-4 border-b border-gray-700">
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-10 h-10 bg-primary-500 rounded-full">
                  <span className="text-sm font-bold">
                    {user?.name.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">{user?.name}</p>
                  <p className="text-xs text-gray-400">Barbiere</p>
                </div>
              </div>
            </div>
            <Link
              to="/barber/dashboard"
              onClick={() => setShowMenu(false)}
              className="flex items-center gap-3 px-4 py-3 hover:bg-gray-700 transition-colors"
            >
              <span className="text-xl">📊</span>
              <span className="text-sm font-semibold">Dashboard</span>
            </Link>
            <Link
              to="/barber/settings"
              onClick={() => setShowMenu(false)}
              className="flex items-center gap-3 px-4 py-3 hover:bg-gray-700 transition-colors"
            >
              <span className="text-xl">⚙️</span>
              <span className="text-sm font-semibold">Impostazioni</span>
            </Link>
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3 hover:bg-red-600 transition-colors text-left"
            >
              <span className="text-xl">🚪</span>
              <span className="text-sm font-semibold">Logout</span>
            </button>
          </div>
        </>
      )}
    </nav>
  );
};