import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '@/hooks/useAuth';
import './BarberLoginPage.css';

export const BarberLoginPage = () => {
  const navigate = useNavigate();
  const { login, error, isLoading } = useAuthStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      await login(email, password);
      navigate('/barber/dashboard');
    } catch (err) {
      // Errore gestito da useAuthStore
    }
  };

  return (
    <div className="login-page">
      {/* Decorative split background */}
      <div className="login-page__bg-left" aria-hidden="true">
        <div className="login-page__brand-mark">
          <span className="login-page__brand-icon">💈</span>
          <div className="login-page__brand-name">Barber<span>Pro</span></div>
          <p className="login-page__brand-tagline">Il tuo gestionale professionale</p>
          <div className="login-page__brand-dots">
            <span /><span /><span />
          </div>
        </div>
      </div>

      <div className="login-page__right">
        <div className="login-page__form-wrap">
          <div className="login-page__header">
            <div className="gold-line" />
            <h1 className="login-page__title">Accesso Barbiere</h1>
            <p className="login-page__subtitle">Inserisci le tue credenziali per accedere alla dashboard</p>
          </div>

          <form onSubmit={handleSubmit} className="login-page__form">
            <div className="form-group">
              <label htmlFor="email" className="form-label">Email</label>
              <div className="login-page__input-wrap">
                <span className="input-icon">📧</span>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="mario@barber.com"
                  className="input input--with-icon"
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="password" className="form-label">Password</label>
              <div className="login-page__input-wrap">
                <span className="input-icon">🔒</span>
                <input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="input input--with-icon"
                />
              </div>
            </div>

            {error && (
              <div className="alert alert--error animate-fade-in">
                <span className="alert__icon">⚠️</span>
                <p>{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="btn btn--primary btn--full login-page__submit"
            >
              {isLoading ? (
                <>
                  <span className="spinner spinner--sm" />
                  Accesso in corso...
                </>
              ) : (
                <>
                  <span>🔓</span>
                  Accedi
                </>
              )}
            </button>
          </form>

          <div className="login-page__footer">
            <Link to="/booking" className="login-page__back-link">
              ← Torna alle prenotazioni
            </Link>
            <p className="login-page__access-note">Accesso riservato al personale autorizzato</p>
          </div>
        </div>
      </div>
    </div>
  );
};