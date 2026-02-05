import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { bookingsApi, CheckBookingResponse } from '@/api/bookings';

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
        return <span className="bg-yellow-100 text-yellow-800 px-4 py-2 rounded-full text-sm font-semibold">⏳ In attesa di conferma</span>;
      case 'CONFIRMED':
        return <span className="bg-green-100 text-green-800 px-4 py-2 rounded-full text-sm font-semibold">✅ Confermata</span>;
      case 'DECLINED':
        return <span className="bg-red-100 text-red-800 px-4 py-2 rounded-full text-sm font-semibold">❌ Rifiutata</span>;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-lg shadow-lg max-w-md w-full">
        <h1 className="text-2xl font-bold text-gray-800 mb-6 text-center">
          Verifica Prenotazione
        </h1>

        <form onSubmit={handleCheck} className="space-y-4">
          <div>
            <label htmlFor="token" className="block text-sm font-medium text-gray-700 mb-2">
              Codice Prenotazione
            </label>
            <input
              id="token"
              type="text"
              required
              value={token}
              onChange={(e) => setToken(e.target.value.toUpperCase())}
              placeholder="Es: A7K3M9P2"
              maxLength={8}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-center text-xl font-mono tracking-wider"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading || token.length !== 8}
            className="w-full bg-primary-600 hover:bg-primary-700 text-white font-semibold py-3 px-6 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Verifica in corso...' : 'Verifica Stato'}
          </button>
        </form>

        {error && (
          <div className="mt-4 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
        )}

        {booking && (
          <div className="mt-6 space-y-4 border-t border-gray-200 pt-6">
            <div className="text-center">
              {getStatusBadge(booking.status)}
            </div>

            <div>
              <p className="text-sm text-gray-500">Nome</p>
              <p className="font-semibold text-gray-800">{booking.clientName}</p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Data e ora</p>
              <p className="font-semibold text-gray-800">
                {booking.date} - {booking.startTime}
              </p>
            </div>

            {booking.status === 'PENDING' && (
              <div className="bg-yellow-50 p-4 rounded-lg">
                <p className="text-sm text-gray-700">
                  ⏳ La tua prenotazione è in attesa di conferma. Riceverai un messaggio WhatsApp quando verrà confermata.
                </p>
              </div>
            )}

            {booking.status === 'CONFIRMED' && (
              <div className="bg-green-50 p-4 rounded-lg">
                <p className="text-sm text-gray-700">
                  ✅ La tua prenotazione è confermata! Ci vediamo il {booking.date} alle {booking.startTime}.
                </p>
              </div>
            )}

            {booking.status === 'DECLINED' && (
              <div className="bg-red-50 p-4 rounded-lg">
                <p className="text-sm text-gray-700">
                  ❌ Spiacenti, questa prenotazione è stata rifiutata. Prova a prenotare un altro orario.
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};