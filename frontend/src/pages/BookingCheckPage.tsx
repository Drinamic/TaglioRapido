import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { bookingsApi, CheckBookingResponse } from '@/api/bookings';
import './BookingCheckPage.css';

export const BookingCheckPage = () => {
  const [searchParams] = useSearchParams();
  const urlToken = searchParams.get('token');

  const [token, setToken] = useState(urlToken || '');
  const [booking, setBooking] = useState<CheckBookingResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCheck = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setBooking(null);

    try {
      const data = await bookingsApi.checkBookingStatus(token.trim().toUpperCase());
      setBooking(data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Prenotazione non trovata');
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PENDING':
        return <span className="badge badge--pending badge--lg">⏳ In attesa di conferma</span>;
      case 'CONFIRMED':
        return <span className="badge badge--confirmed badge--lg">✅ Confermata</span>;
      case 'DECLINED':
        return <span className="badge badge--declined badge--lg">❌ Rifiutata</span>;
      default:
        return null;
    }
  };

  return (
    <div className="check-page">
      <div className="check-page__bg-deco" aria-hidden="true" />

      <div className="check-page__container">
        <div className="card card--lg check-page__card animate-fade-in">

          {/* Header */}
          <div className="check-page__header">
            <div className="check-page__icon">🔍</div>
            <h1 className="check-page__title">Verifica Prenotazione</h1>
            <p className="check-page__subtitle">
              Inserisci il codice ricevuto al momento della prenotazione
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleCheck} className="check-page__form">
            <div className="form-group">
              <label htmlFor="token" className="form-label">
                Codice Prenotazione
              </label>
              <input
                id="token"
                type="text"
                required
                value={token}
                onChange={(e) => setToken(e.target.value.toUpperCase())}
                placeholder="A7K3M9P2"
                maxLength={8}
                className="input input--mono check-page__code-input"
              />
              <p className="check-page__input-hint">
                8 caratteri — ti è stato fornito al momento della prenotazione
              </p>
            </div>

            <button
              type="submit"
              disabled={isLoading || token.length !== 8}
              className="btn btn--dark btn--full"
            >
              {isLoading ? (
                <>
                  <span className="spinner spinner--sm" />
                  Verifica in corso...
                </>
              ) : (
                <>
                  <span>🔍</span>
                  Verifica Stato
                </>
              )}
            </button>
          </form>

          {error && (
            <div className="alert alert--error animate-fade-in">
              <span className="alert__icon">⚠️</span>
              <p>{error}</p>
            </div>
          )}

          {booking && (
            <div className="check-page__result animate-fade-in">
              <div className="check-page__status-row">
                {getStatusBadge(booking.status)}
              </div>

              <div className="check-page__details">
                <div className="check-page__detail">
                  <span className="check-page__detail-label">Nome</span>
                  <span className="check-page__detail-value">{booking.clientName}</span>
                </div>

                <div className="check-page__detail">
                  <span className="check-page__detail-label">Data e ora</span>
                  <div className="check-page__datetime">
                    <span>📅</span>
                    <div>
                      <div className="check-page__datetime-date">{booking.date}</div>
                      <div className="check-page__datetime-time">{booking.startTime}</div>
                    </div>
                  </div>
                </div>
              </div>

              {booking.status === 'PENDING' && (
                <div className="check-page__status-info check-page__status-info--pending">
                  <span className="check-page__status-info-icon">⏳</span>
                  <div>
                    <p className="check-page__status-info-title">In attesa di conferma</p>
                    <p className="check-page__status-info-text">
                      La tua prenotazione è in attesa. Riceverai un messaggio WhatsApp quando verrà confermata dal barbiere.
                    </p>
                  </div>
                </div>
              )}

              {booking.status === 'CONFIRMED' && (
                <div className="check-page__status-info check-page__status-info--confirmed">
                  <span className="check-page__status-info-icon">✅</span>
                  <div>
                    <p className="check-page__status-info-title">Appuntamento confermato!</p>
                    <p className="check-page__status-info-text">
                      Perfetto! Ci vediamo il <strong>{booking.date}</strong> alle <strong>{booking.startTime}</strong>.
                    </p>
                  </div>
                </div>
              )}

              {booking.status === 'DECLINED' && (
                <div className="check-page__status-info check-page__status-info--declined">
                  <span className="check-page__status-info-icon">❌</span>
                  <div>
                    <p className="check-page__status-info-title">Prenotazione rifiutata</p>
                    <p className="check-page__status-info-text">
                      Spiacenti, questa prenotazione non può essere confermata. Prova a prenotare un altro orario.
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};