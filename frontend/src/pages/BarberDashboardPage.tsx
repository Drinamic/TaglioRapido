import { useState, useEffect } from 'react';
import { format, startOfWeek } from 'date-fns';
import { bookingsApi, Booking, BookingStatus } from '@/api/bookings';
import { slotsApi } from '@/api/slots';
import './BarberDashboardPage.css';

export const BarberDashboardPage = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<BookingStatus | 'ALL'>(BookingStatus.PENDING);
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [confirmingBookingId, setConfirmingBookingId] = useState<string | null>(null);
  const [selectedDuration, setSelectedDuration] = useState<number>(30);

  useEffect(() => {
    fetchBookings();
  }, [filter]);

  const fetchBookings = async () => {
    setIsLoading(true);
    try {
      const data = await bookingsApi.getBarberBookings(
        filter === 'ALL' ? undefined : filter
      );
      setBookings(data);
    } catch (error) {
      console.error('Error fetching bookings:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateSlots = async () => {
    try {
      await slotsApi.generateSlots({ date: selectedDate });
      alert(`Slot generati per ${selectedDate}`);
    } catch (error: any) {
      alert(error.response?.data?.message || 'Errore nella generazione slot');
    }
  };

	const handleGenerateSlotsWeek = async () => {
		const weekStart = format(startOfWeek(new Date(selectedDate), { weekStartsOn: 1 }), 'yyyy-MM-dd');
		try {
			await slotsApi.generateSlotsForWeek(weekStart);
			alert(`Slot generati per la settimana dal ${weekStart}`);
		} catch (error: any) {
			alert(error.response?.data?.message || 'Errore nella generazione slot');
		}
	};

  const handleConfirmClick = (bookingId: string) => {
    setConfirmingBookingId(bookingId);
    setSelectedDuration(30);
  };

  const handleConfirmBooking = async (bookingId: string) => {
    try {
      await bookingsApi.updateBookingStatus(bookingId, BookingStatus.CONFIRMED, selectedDuration);
      setConfirmingBookingId(null);
      fetchBookings();
      alert('Prenotazione confermata');
    } catch (error: any) {
      alert(error.response?.data?.message || 'Errore aggiornamento');
    }
  };

  const handleDeclineBooking = async (bookingId: string) => {
    try {
      await bookingsApi.updateBookingStatus(bookingId, BookingStatus.DECLINED);
      fetchBookings();
      alert('Prenotazione rifiutata');
    } catch (error: any) {
      alert(error.response?.data?.message || 'Errore aggiornamento');
    }
  };

  const getStatusBadge = (status: BookingStatus) => {
    switch (status) {
      case BookingStatus.PENDING:
        return <span className="badge badge--pending">⏳ In attesa</span>;
      case BookingStatus.CONFIRMED:
        return <span className="badge badge--confirmed">✅ Confermata</span>;
      case BookingStatus.DECLINED:
        return <span className="badge badge--declined">❌ Rifiutata</span>;
    }
  };

  const filterLabels: Record<string, string> = {
    ALL: '🔍 Tutti',
    [BookingStatus.PENDING]: '⏳ In Attesa',
    [BookingStatus.CONFIRMED]: '✅ Confermate',
    [BookingStatus.DECLINED]: '❌ Rifiutate',
  };

  return (
    <div className="dashboard">
      <div className="dashboard__container">

        {/* Page Header */}
        <div className="dashboard__header">
          <div>
            <h1 className="dashboard__title">Dashboard</h1>
            <p className="dashboard__subtitle">Gestisci prenotazioni e orari</p>
          </div>
          <div className="dashboard__counter">
            <span className="dashboard__counter-label">Prenotazioni</span>
            <span className="dashboard__counter-value">{bookings.length}</span>
          </div>
        </div>

        {/* Generate Slots Card */}
        <div className="card dashboard__slot-card">
          <div className="section-header">
            <div className="section-header__icon">⚙️</div>
            <div>
              <div className="section-header__title">Genera Slot</div>
              <div className="section-header__subtitle">Crea gli slot di disponibilità per una data o una settimana</div>
            </div>
          </div>
          <div className="dashboard__slot-row">
            <div className="dashboard__slot-input-wrap">
              <label className="form-label">Seleziona Data</label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="input dashboard__date-input"
              />
            </div>
						<button onClick={handleGenerateSlots} className="btn btn--primary dashboard__slot-btn">
							<span>✨</span> Genera Giorno
						</button>
						<button onClick={handleGenerateSlotsWeek} className="btn btn--secondary dashboard__slot-btn">
							<span>📅</span> Genera Settimana
						</button>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="card dashboard__filter-card">
          <div className="dashboard__filter-header">
            <span className="dashboard__filter-label">Filtra prenotazioni</span>
            <span className="dashboard__filter-count">{bookings.length} risultati</span>
          </div>
          <div className="dashboard__filter-btns">
            {(['ALL', BookingStatus.PENDING, BookingStatus.CONFIRMED, BookingStatus.DECLINED] as const).map((status) => (
              <button
                key={status}
                onClick={() => setFilter(status)}
                className={`dashboard__filter-btn ${filter === status ? 'dashboard__filter-btn--active' : ''}`}
              >
                {filterLabels[status]}
              </button>
            ))}
          </div>
        </div>

        {/* Bookings List */}
        <div className="card dashboard__list-card">
          <div className="dashboard__list-header">
            <div className="section-header" style={{ marginBottom: 0 }}>
              <div className="section-header__icon">📋</div>
              <div>
                <div className="section-header__title">
                  Prenotazioni {filter !== 'ALL' && `— ${filter}`}
                </div>
              </div>
            </div>
          </div>

          {isLoading ? (
            <div className="dashboard__empty">
              <div className="spinner" />
              <p className="dashboard__empty-text">Caricamento prenotazioni...</p>
            </div>
          ) : bookings.length === 0 ? (
            <div className="dashboard__empty">
              <div className="dashboard__empty-icon">🔭</div>
              <p className="dashboard__empty-text">Nessuna prenotazione</p>
              <p className="dashboard__empty-hint">
                {filter !== 'ALL' ? 'Prova a cambiare filtro' : 'Le prenotazioni appariranno qui'}
              </p>
            </div>
          ) : (
            <div className="dashboard__bookings">
              {bookings.map((booking) => (
                <div key={booking.id} className="dashboard__booking-item">
                  <div className="dashboard__booking-content">
                    {/* Avatar + Name */}
                    <div className="dashboard__booking-info">
                      <div className="dashboard__booking-avatar">
                        {booking.clientName.charAt(0).toUpperCase()}
                      </div>
                      <div className="dashboard__booking-main">
                        <div className="dashboard__booking-name">{booking.clientName}</div>
                        {getStatusBadge(booking.status)}
                      </div>
                    </div>

                    {/* Meta */}
                    <div className="dashboard__booking-meta">
                      <div className="dashboard__booking-meta-item">
                        <span>📱</span>
                        <span>{booking.clientPhone}</span>
                      </div>
                      <div className="dashboard__booking-meta-item">
												<div className="flex_calendar">
													<span>📅 {booking.slot?.date}</span>
													<span>{booking.slot?.startTime}</span>
												</div>
                      </div>
                      {booking.notes && (
                        <div className="dashboard__booking-meta-item">
                          <span>📝</span>
                          <em>{booking.notes}</em>
                        </div>
                      )}
                      <div className="dashboard__booking-meta-item dashboard__booking-meta-item--token">
                        <span>🔖</span>
                        <span>Codice: <code className="dashboard__booking-token">{booking.token}</code></span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  {booking.status === BookingStatus.PENDING && (
                    <div className="dashboard__booking-actions">
                      {confirmingBookingId === booking.id ? (
                        <div className="dashboard__confirm-panel">
                          <p className="dashboard__confirm-label">Durata taglio</p>
                          <select
                            value={selectedDuration}
                            onChange={(e) => setSelectedDuration(Number(e.target.value))}
                            className="input dashboard__duration-select"
                          >
                            <option value={15}>15 min</option>
                            <option value={30}>30 min</option>
                            <option value={45}>45 min</option>
                            <option value={60}>1 ora</option>
                            <option value={90}>1h 30min</option>
                            <option value={120}>2 ore</option>
                          </select>
                          <div className="dashboard__confirm-btns">
                            <button
                              onClick={() => handleConfirmBooking(booking.id)}
                              className="btn btn--success btn--sm"
                            >
                              ✓ Conferma
                            </button>
                            <button
                              onClick={() => setConfirmingBookingId(null)}
                              className="btn btn--ghost btn--sm"
                            >
                              ✕ Annulla
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <button
                            onClick={() => handleConfirmClick(booking.id)}
                            className="btn btn--success"
                          >
                            <span>✓</span> Conferma
                          </button>
                          <button
                            onClick={() => handleDeclineBooking(booking.id)}
                            className="btn btn--danger"
                          >
                            <span>✕</span> Rifiuta
                          </button>
                        </>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};