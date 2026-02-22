import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { format } from 'date-fns';
import { Slot } from '@/api/slots';
import { bookingsApi } from '@/api/bookings';
import { barberApi } from '@/api/barber';
import { useSlots } from '@/hooks/useSlots';
import { BarberCalendar } from '@/components/BarberCalendar';
import { SlotList } from '@/components/SlotList';
import { BookingForm } from '@/components/BookingForm';
import './BookingPage.css';

export const BookingPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [barberId, setBarberId] = useState<string>(searchParams.get('barberId') || '');
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedSlot, setSelectedSlot] = useState<Slot | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!barberId) {
      barberApi.getPublicBarber().then((b) => setBarberId(b.id)).catch(console.error);
    }
  }, []);

  const { slots, isLoading, refetch } = useSlots(barberId, format(selectedDate, 'yyyy-MM-dd'));

  const handleDateChange = (date: Date) => {
    setSelectedDate(date);
    setSelectedSlot(null);
  };

  const handleSubmitBooking = async (data: {
    clientName: string;
    clientPhone: string;
    notes?: string;
  }) => {
    if (!selectedSlot) return;

    setIsSubmitting(true);
    setError(null);

    try {
      const response = await bookingsApi.createBooking({
        slotId: selectedSlot.id,
        ...data,
      });

      navigate(`/booking/success?token=${response.token}`);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Errore durante la prenotazione');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="booking-page">
      <div className="booking-page__bg-pattern" aria-hidden="true" />

      <div className="booking-page__container">
        <div className="booking-page__hero">
          <div className="booking-page__hero-icon">✂️</div>
          <h1 className="booking-page__title">Prenota il tuo taglio</h1>
          <p className="booking-page__subtitle">
            Scegli data e orario che preferisci. È facile e veloce.
          </p>
          <Link to="/booking/check" className="booking-page__check-link">
            <span>🔍</span>
            Verifica stato prenotazione
          </Link>
        </div>

        {error && (
          <div className="alert alert--error animate-fade-in">
            <span className="alert__icon">⚠️</span>
            <p>{error}</p>
          </div>
        )}

        <div className="booking-page__content">
          <div className="card booking-page__card">
            <div className="section-header">
              <div className="section-header__icon">📅</div>
              <div>
                <div className="section-header__title">Scegli la data</div>
                <div className="section-header__subtitle">Seleziona un giorno disponibile</div>
              </div>
            </div>
            <BarberCalendar
              selectedDate={selectedDate}
              onSelectDate={handleDateChange}
            />
          </div>

          <div className="card booking-page__card">
            <div className="booking-page__slots-header">
              <div className="section-header" style={{ marginBottom: 0 }}>
                <div className="section-header__icon">🕐</div>
                <div>
                  <div className="section-header__title">Orari disponibili</div>
                  <div className="section-header__subtitle">Scegli il tuo slot preferito</div>
                </div>
              </div>
              <span className="booking-page__date-chip">
                {format(selectedDate, 'dd/MM/yyyy')}
              </span>
            </div>
            <SlotList
              slots={slots}
              onSelectSlot={setSelectedSlot}
              selectedSlot={selectedSlot || undefined}
              isLoading={isLoading}
            />
          </div>
        </div>
      </div>

      {selectedSlot && (
        <>
          <div
            className="booking-page__overlay animate-fade-in"
            onClick={() => setSelectedSlot(null)}
          />
          <div className="booking-page__modal-wrap">
            <div className="booking-page__modal animate-slide-up">
              <button
                onClick={() => setSelectedSlot(null)}
                className="booking-page__modal-close"
              >
                ✕
              </button>
              <BookingForm
                selectedSlot={selectedSlot}
                onSubmit={handleSubmitBooking}
                isLoading={isSubmitting}
              />
            </div>
          </div>
        </>
      )}
    </div>
  );
};