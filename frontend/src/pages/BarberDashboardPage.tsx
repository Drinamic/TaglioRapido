import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { bookingsApi, Booking, BookingStatus } from '@/api/bookings';
import { slotsApi } from '@/api/slots';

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
        return <span className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded text-xs font-semibold">PENDING</span>;
      case BookingStatus.CONFIRMED:
        return <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-xs font-semibold">CONFIRMED</span>;
      case BookingStatus.DECLINED:
        return <span className="bg-red-100 text-red-800 px-2 py-1 rounded text-xs font-semibold">DECLINED</span>;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-gray-100">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-extrabold text-gray-900 mb-2">
                Dashboard Barbiere
              </h1>
              <p className="text-gray-600">
                Gestisci le tue prenotazioni e i tuoi orari
              </p>
            </div>
            <div className="hidden md:block">
              <div className="bg-white px-6 py-3 rounded-xl shadow-md border border-gray-200">
                <p className="text-sm text-gray-500">Prenotazioni totali</p>
                <p className="text-3xl font-bold text-primary-600">{bookings.length}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Generazione Slot */}
        <div className="bg-white p-6 rounded-2xl shadow-xl border border-gray-100 mb-8">
          <div className="flex items-center mb-4">
            <span className="text-3xl mr-3">⚙️</span>
            <h2 className="text-2xl font-bold text-gray-800">
              Genera Slot
            </h2>
          </div>
          <p className="text-gray-600 mb-4">
            Crea automaticamente gli slot di disponibilità per una specifica data
          </p>
          <div className="flex gap-4 items-end">
            <div className="flex-1">
              <label className="block text-sm font-bold text-gray-700 mb-2">
                Seleziona Data
              </label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>
            <button
              onClick={handleGenerateSlots}
              className="bg-gradient-to-r from-primary-600 to-primary-700 hover:from-primary-700 hover:to-primary-800 text-white font-bold px-8 py-3 rounded-xl transition-all shadow-lg hover:shadow-xl transform hover:scale-102"
            >
              <span className="flex items-center">
                <span>✨</span>
                New Slot
              </span>
            </button>
          </div>
        </div>

        {/* Filtri Prenotazioni */}
        <div className="bg-white p-6 rounded-2xl shadow-xl border border-gray-100 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-gray-800">Filtra per stato</h3>
            <span className="text-sm text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
              {bookings.length} risultati
            </span>
          </div>
          <div className="flex flex-wrap gap-3">
            {(['ALL', BookingStatus.PENDING, BookingStatus.CONFIRMED, BookingStatus.DECLINED] as const).map((status) => (
              <button
                key={status}
                onClick={() => setFilter(status)}
                className={`px-5 py-2.5 rounded-xl font-semibold transition-all ${
                  filter === status
                    ? 'bg-gradient-to-r from-primary-600 to-primary-700 text-white shadow-lg transform scale-105'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200 hover:shadow-md'
                }`}
              >
                {status === 'ALL' ? '🔍 Tutti' :
                 status === BookingStatus.PENDING ? '⏳ In Attesa' :
                 status === BookingStatus.CONFIRMED ? '✅ Confermate' :
                 '❌ Rifiutate'}
              </button>
            ))}
          </div>
        </div>

        {/* Lista Prenotazioni */}
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
          <div className="px-6 py-5 bg-gradient-to-r from-gray-50 to-blue-50 border-b border-gray-200">
            <h2 className="text-2xl font-bold text-gray-800 flex items-center">
              <span className="mr-2">📋</span>
              Prenotazioni {filter !== 'ALL' && `- ${filter}`}
            </h2>
          </div>

          {isLoading ? (
            <div className="p-16 text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-100 rounded-full mb-4">
                <svg className="animate-spin h-8 w-8 text-primary-600" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              </div>
              <p className="text-gray-600 font-medium">Caricamento prenotazioni...</p>
            </div>
          ) : bookings.length === 0 ? (
            <div className="p-16 text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
                <span className="text-4xl">🔭</span>
              </div>
              <p className="text-gray-600 font-medium text-lg">Nessuna prenotazione</p>
              <p className="text-gray-500 text-sm mt-2">
                {filter !== 'ALL' ? 'Prova a cambiare filtro' : 'Le prenotazioni appariranno qui'}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {bookings.map((booking) => (
                <div key={booking.id} className="p-6 hover:bg-gray-50 transition-colors">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="flex items-center justify-center w-12 h-12 bg-primary-100 rounded-full">
                          <span className="text-2xl">👤</span>
                        </div>
                        <div>
                          <h3 className="font-bold text-gray-900 text-lg">
                            {booking.clientName}
                          </h3>
                          {getStatusBadge(booking.status)}
                        </div>
                      </div>

                      <div className="ml-15 space-y-2">
                        <p className="text-sm text-gray-600 flex items-center">
                          <span className="mr-2">📱</span>
                          <span className="font-medium">{booking.clientPhone}</span>
                        </p>
                        <p className="text-sm text-gray-600 flex items-center">
                          <span className="mr-2">📅</span>
                          <span className="font-medium">{booking.slot?.date} - {booking.slot?.startTime}</span>
                        </p>
                        {booking.notes && (
                          <p className="text-sm text-gray-600 flex items-start">
                            <span className="mr-2">📝</span>
                            <span className="italic">{booking.notes}</span>
                          </p>
                        )}
                        <p className="text-xs text-gray-400 flex items-center">
                          <span className="mr-2">🔖</span>
                          Codice: <span className="font-mono ml-1 font-bold">{booking.token}</span>
                        </p>
                      </div>
                    </div>

                    {booking.status === BookingStatus.PENDING && (
                      <div className="flex flex-col gap-2">
                        {confirmingBookingId === booking.id ? (
                          <div className="bg-blue-50 p-4 rounded-xl border-2 border-primary-200">
                            <p className="text-sm font-semibold text-gray-700 mb-2">Durata taglio:</p>
                            <select
                              value={selectedDuration}
                              onChange={(e) => setSelectedDuration(Number(e.target.value))}
                              className="w-full px-3 py-2 border-2 border-gray-200 rounded-lg mb-3 focus:ring-2 focus:ring-primary-500"
                            >
                              <option value={15}>15 min</option>
                              <option value={30}>30 min</option>
                              <option value={45}>45 min</option>
                              <option value={60}>1 ora</option>
                              <option value={90}>1h 30min</option>
                              <option value={120}>2 ore</option>
                            </select>
                            <div className="flex gap-2">
                              <button
                                onClick={() => handleConfirmBooking(booking.id)}
                                className="flex-1 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white px-4 py-2 rounded-lg text-sm font-bold"
                              >
                                ✓ OK
                              </button>
                              <button
                                onClick={() => setConfirmingBookingId(null)}
                                className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-700 px-4 py-2 rounded-lg text-sm font-bold"
                              >
                                ✕
                              </button>
                            </div>
                          </div>
                        ) : (
                          <>
                            <button
                              onClick={() => handleConfirmClick(booking.id)}
                              className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white px-6 py-2.5 rounded-xl text-sm font-bold transition-all shadow-md hover:shadow-lg transform hover:scale-105"
                            >
                              <span className="flex items-center">
                                <span className="mr-2">✓</span>
                                Conferma
                              </span>
                            </button>
                            <button
                              onClick={() => handleDeclineBooking(booking.id)}
                              className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white px-6 py-2.5 rounded-xl text-sm font-bold transition-all shadow-md hover:shadow-lg transform hover:scale-105"
                            >
                              <span className="flex items-center">
                                <span className="mr-2">✕</span>
                                Rifiuta
                              </span>
                            </button>
                          </>
                        )}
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