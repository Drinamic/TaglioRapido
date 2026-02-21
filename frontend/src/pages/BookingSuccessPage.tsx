import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { bookingsApi, CheckBookingResponse } from '@/api/bookings';
import './BookingSuccessPage.css';

export const BookingSuccessPage = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');

  const [booking, setBooking] = useState<CheckBookingResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (token) {
      bookingsApi
        .checkBookingStatus(token)
        .then(setBooking)
        .catch(console.error)
        .finally(() => setIsLoading(false));
    }
  }, [token]);

  if (isLoading) {
    return (
      <div className="success-page success-page--loading">
        <div className="spinner" />
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="success-page success-page--loading">
        <div className="card success-page__error-card">
          <p className="success-page__error-text">Prenotazione non trovata</p>
          <Link to="/booking" className="success-page__back-link">
            Torna alla prenotazione
          </Link>
        </div>
      </div>
    );
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PENDING':
        return <span className="badge badge--pending badge--lg">⏳ In attesa</span>;
      case 'CONFIRMED':
        return <span className="badge badge--confirmed badge--lg">✅ Confermata</span>;
      case 'DECLINED':
        return <span className="badge badge--declined badge--lg">❌ Rifiutata</span>;
      default:
        return null;
    }
  };

  return (
    <div className="success-page">
      <div className="success-page__bg-deco" aria-hidden="true" />

      <div className="success-page__container">
        <div className="card card--lg success-page__card animate-fade-in">

          {/* Header */}
          <div className="success-page__header">
            <div className="success-page__check-icon">
              <span>✓</span>
            </div>
            <h1 className="success-page__title">Prenotazione ricevuta!</h1>
            <p className="success-page__desc">
              Ti contatteremo a breve per confermare l'appuntamento
            </p>
          </div>

          {/* Token */}
          <div className="success-page__token-box">
            <p className="success-page__token-label">Il tuo codice prenotazione</p>
            <div className="success-page__token">{booking.token}</div>
            <p className="success-page__token-hint">Salva questo codice per verificare lo stato</p>
          </div>

          {/* Details */}
          <div className="success-page__details">
            <div className="success-page__detail-row">
              <div className="success-page__detail">
                <span className="success-page__detail-label">Stato</span>
                <div className="success-page__detail-value">{getStatusBadge(booking.status)}</div>
              </div>
              <div className="success-page__detail">
                <span className="success-page__detail-label">Cliente</span>
                <span className="success-page__detail-value success-page__detail-value--bold">
                  {booking.clientName}
                </span>
              </div>
            </div>

            <div className="success-page__detail success-page__detail--wide">
              <span className="success-page__detail-label">Data e ora</span>
              <div className="success-page__datetime">
                <span className="success-page__datetime-icon">📅</span>
                <div>
                  <div className="success-page__datetime-date">{booking.date}</div>
                  <div className="success-page__datetime-time">{booking.startTime}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Info Banner */}
          <div className="success-page__info-banner">
            <span className="success-page__info-icon">💡</span>
            <div>
              <p className="success-page__info-title">Importante</p>
              <p className="success-page__info-text">
                Conserva il codice <strong className="success-page__token-inline">{booking.token}</strong>{' '}
                per verificare lo stato della tua prenotazione in qualsiasi momento.
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="success-page__actions">
            <Link
              to={`/booking/check?token=${booking.token}`}
              className="btn btn--primary btn--full"
            >
              <span>🔍</span>
              Verifica stato prenotazione
            </Link>
            <Link to="/booking" className="success-page__new-link">
              ← Nuova prenotazione
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};