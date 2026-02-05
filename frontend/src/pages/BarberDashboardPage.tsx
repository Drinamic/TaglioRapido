import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { bookingsApi, Booking, BookingStatus } from '@/api/bookings';
import { slotsApi } from '@/api/slots';

export const BarberDashboardPage = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<BookingStatus | 'ALL'>(BookingStatus.PENDING);
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));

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

  const handleUpdateStatus = async (bookingId: string, status: BookingStatus) => {
    try {
      await bookingsApi.updateBookingStatus(bookingId, status);
      fetchBookings();
      alert(`Prenotazione ${status.toLowerCase()}`);
    } catch (error: any) {
      alert(error.response?.data?.message || 'Errore aggiornamento');
    }
  };

  const getStatusBadge = (status: BookingStatus) => {
    switch (status) {
      case BookingStatus.PENDING:
        return <span className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded text-xs font-semibold">PENDING</span>;
      case BookingStatus.CONFIRMED:
        return <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-xs font-semibold">CONFIRMED</span>;
      case BookingStatus.DECLINED:
        return <span className="bg-red-100 text-red-800 px-2 py-1 rounded text-xs font-semibold">DECLINED</span>;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <h1 className="text-3xl font-bold text-gray-800 mb-8">
          Dashboard Barbiere
        </h1>

        {/* Generazione Slot */}
        <div className="bg-white p-6 rounded-lg shadow-md mb-8">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">
            Genera Slot
          </h2>
          <div className="flex gap-4 items-end">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Data
              </label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              />
            </div>
            <button
              onClick={handleGenerateSlots}
              className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-2 rounded-lg transition"
            >
              Genera Slot
            </button>
          </div>
        </div>

        {/* Filtri Prenotazioni */}
        <div className="bg-white p-6 rounded-lg shadow-md mb-6">
          <div className="flex gap-2">
            {(['ALL', 'PENDING', 'CONFIRMED', 'DECLINED'] as const).map((status) => (
              <button
                key={status}
                onClick={() => setFilter(status)}
                className={`px-4 py-2 rounded-lg transition ${
                  filter === status
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {/* Lista Prenotazioni */}
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-800">
              Prenotazioni {filter !== 'ALL' && `- ${filter}`}
            </h2>
          </div>

          {isLoading ? (
            <div className="p-12 text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
            </div>
          ) : bookings.length === 0 ? (
            <div className="p-12 text-center text-gray-500">
              Nessuna prenotazione
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {bookings.map((booking) => (
                <div key={booking.id} className="p-6 hover:bg-gray-50 transition">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-semibold text-gray-800">
                          {booking.clientName}
                        </h3>
                        {getStatusBadge(booking.status)}
                      </div>
                      <p className="text-sm text-gray-600">
                        📱 {booking.clientPhone}
                      </p>
                      <p className="text-sm text-gray-600">
                        📅 {booking.slot?.date} - {booking.slot?.startTime}
                      </p>
                      {booking.notes && (
                        <p className="text-sm text-gray-500 mt-1">
                          📝 {booking.notes}
                        </p>
                      )}
                      <p className="text-xs text-gray-400 mt-2">
                        Codice: {booking.token}
                      </p>
                    </div>

                    {booking.status === BookingStatus.PENDING && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleUpdateStatus(booking.id, BookingStatus.CONFIRMED)}
                          className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm transition"
                        >
                          ✓ Conferma
                        </button>
                        <button
                          onClick={() => handleUpdateStatus(booking.id, BookingStatus.DECLINED)}
                          className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm transition"
                        >
                          ✕ Rifiuta
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};