import { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { format } from 'date-fns';
import { Slot } from '@/api/slots';
import { bookingsApi } from '@/api/bookings';
import { useSlots } from '@/hooks/useSlots';
import { BarberCalendar } from '@/components/BarberCalendar';
import { SlotList } from '@/components/SlotList';
import { BookingForm } from '@/components/BookingForm';

export const BookingPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const barberId = searchParams.get('barberId') || 'd2e19d64-16fa-4b42-b200-60541f279103';

  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedSlot, setSelectedSlot] = useState<Slot | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-gray-100">
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <div className="text-center mb-12">
          <div className="inline-block p-4 bg-white rounded-full shadow-lg mb-4">
            <span className="text-6xl">💈</span>
          </div>
          <h1 className="text-5xl font-extrabold text-gray-900 mb-3 tracking-tight">
            Prenota il tuo taglio
          </h1>
          <p className="text-xl text-gray-600">
            Scegli data e orario che preferisci. È facile e veloce!
          </p>
          <Link
            to="/booking/check"
            className="inline-flex items-center gap-2 mt-4 text-primary-600 hover:text-primary-700 font-semibold transition-colors"
          >
            <span>🔍</span>
            Verifica stato prenotazione
          </Link>
        </div>

        {error && (
          <div className="mb-8 bg-red-50 border-l-4 border-red-500 text-red-700 px-6 py-4 rounded-r-lg shadow-md">
            <div className="flex items-center">
              <span className="text-2xl mr-3">⚠️</span>
              <p className="font-medium">{error}</p>
            </div>
          </div>
        )}

        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl shadow-xl border border-gray-100">
            <BarberCalendar
              selectedDate={selectedDate}
              onSelectDate={handleDateChange}
            />
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-xl border border-gray-100">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold text-gray-800">
                Orari disponibili
              </h3>
              <span className="text-sm text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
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

      {/* Modale form prenotazione */}
      {selectedSlot && (
        <>
          <div
            className="fixed inset-0 bg-black bg-opacity-50 z-40 animate-fade-in"
            onClick={() => setSelectedSlot(null)}
          />
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
            <div className="pointer-events-auto max-w-lg w-full animate-slide-up">
              <button
                onClick={() => setSelectedSlot(null)}
                className="ml-auto mb-2 flex items-center justify-center w-10 h-10 bg-white rounded-full shadow-lg hover:bg-gray-100 transition-colors"
              >
                <span className="text-xl">✕</span>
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