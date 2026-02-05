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
  const barberId = searchParams.get('barberId') || 'default-barber-id'; // TODO: da QR Code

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
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            💈 Prenota il tuo taglio
          </h1>
          <p className="text-gray-600">
            Seleziona data e orario disponibile
          </p>
        </div>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
            {error}
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-8">
          {/* Colonna sinistra: Calendario e Slot */}
          <div className="space-y-6">
            <BarberCalendar
              selectedDate={selectedDate}
              onSelectDate={handleDateChange}
            />

            <div className="bg-white p-6 rounded-lg shadow-md">
              <h3 className="text-xl font-semibold text-gray-800 mb-4">
                Orari disponibili per {format(selectedDate, 'dd/MM/yyyy')}
              </h3>
              <SlotList
                slots={slots}
                onSelectSlot={setSelectedSlot}
                selectedSlot={selectedSlot || undefined}
                isLoading={isLoading}
              />
            </div>
          </div>

          {/* Colonna destra: Form prenotazione */}
          <div>
            {selectedSlot ? (
              <BookingForm
                selectedSlot={selectedSlot}
                onSubmit={handleSubmitBooking}
                isLoading={isSubmitting}
              />
            ) : (
              <div className="bg-white p-6 rounded-lg shadow-md text-center">
                <p className="text-gray-500">
                  👆 Seleziona uno slot per continuare
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};