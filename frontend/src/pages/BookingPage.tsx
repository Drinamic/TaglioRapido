import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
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
  const barberId = searchParams.get('barberId') || 'd2e19d64-16fa-4b42-b200-60541f279103'; // TODO: da QR Code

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

      // Naviga alla pagina di conferma con il token
      navigate(`/booking/success?token=${response.token}`);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Errore durante la prenotazione');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-gray-100">
      <div className="container mx-auto px-4 py-12 max-w-7xl">
        {/* Header con design migliorato */}
        <div className="text-center mb-12">
          <div className="inline-block p-4 bg-white rounded-full shadow-lg mb-4">
            <span className="text-6xl">💈</span>
          </div>
          <h1 className="text-5xl font-extrabold text-gray-900 mb-3 tracking-tight">
            Prenota il tuo taglio
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Scegli data e orario che preferisci. È facile e veloce!
          </p>
        </div>

        {error && (
          <div className="max-w-2xl mx-auto mb-8 bg-red-50 border-l-4 border-red-500 text-red-700 px-6 py-4 rounded-r-lg shadow-md">
            <div className="flex items-center">
              <span className="text-2xl mr-3">⚠️</span>
              <p className="font-medium">{error}</p>
            </div>
          </div>
        )}

        <div className="grid lg:grid-cols-5 gap-8">
          {/* Colonna sinistra: Calendario e Slot (3/5) */}
          <div className="lg:col-span-3 space-y-6">
            {/* Calendario */}
            <div className="bg-white p-6 rounded-2xl shadow-xl border border-gray-100">
              <BarberCalendar
                selectedDate={selectedDate}
                onSelectDate={handleDateChange}
              />
            </div>

            {/* Slot disponibili */}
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

          {/* Colonna destra: Form prenotazione (2/5) */}
          <div className="lg:col-span-2">
            <div className="sticky top-6">
              {selectedSlot ? (
                <BookingForm
                  selectedSlot={selectedSlot}
                  onSubmit={handleSubmitBooking}
                  isLoading={isSubmitting}
                />
              ) : (
                <div className="bg-gradient-to-br from-primary-50 to-blue-50 p-8 rounded-2xl shadow-xl border-2 border-dashed border-primary-200 text-center">
                  <div className="mb-4">
                    <span className="text-6xl">👇</span>
                  </div>
                  <h3 className="text-xl font-semibold text-gray-800 mb-2">
                    Seleziona un orario
                  </h3>
                  <p className="text-gray-600">
                    Scegli uno slot disponibile dalla lista per continuare con la prenotazione
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};