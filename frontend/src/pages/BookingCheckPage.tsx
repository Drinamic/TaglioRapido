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
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-purple-50 to-blue-50 flex items-center justify-center p-4">
      <div className="bg-white p-10 rounded-3xl shadow-2xl max-w-lg w-full border border-gray-100">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-purple-400 to-purple-600 rounded-full shadow-lg mb-6">
            <span className="text-4xl">🔍</span>
          </div>
          <h1 className="text-3xl font-extrabold text-gray-900 mb-2">
            Verifica Prenotazione
          </h1>
          <p className="text-gray-600">
            Inserisci il tuo codice per controllare lo stato
          </p>
        </div>

        <form onSubmit={handleCheck} className="space-y-6">
          <div>
            <label htmlFor="token" className="block text-sm font-bold text-gray-700 mb-3">
              Codice Prenotazione (8 caratteri)
            </label>
            <input
              id="token"
              type="text"
              required
              value={token}
              onChange={(e) => setToken(e.target.value.toUpperCase())}
              placeholder="A7K3M9P2"
              maxLength={8}
              className="w-full px-6 py-4 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-center text-2xl font-mono tracking-widest uppercase transition-all"
            />
            <p className="text-xs text-gray-500 mt-2 text-center">
              Il codice ti è stato fornito al momento della prenotazione
            </p>
          </div>

          <button
            type="submit"
            disabled={isLoading || token.length !== 8}
            className="w-full bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white font-bold py-4 px-6 rounded-xl transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-102"
          >
            {isLoading ? (
              <span className="flex items-center justify-center">
                <svg className="animate-spin h-5 w-5 mr-3" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Verifica in corso...
              </span>
            ) : (
              <span className="flex items-center justify-center">
                <span className="mr-2">🔍</span>
                Verifica Stato
              </span>
            )}
          </button>
        </form>

        {error && (
          <div className="mt-6 bg-red-50 border-l-4 border-red-500 text-red-700 px-5 py-4 rounded-r-xl">
            <div className="flex items-center">
              <span className="text-2xl mr-3">⚠️</span>
              <p className="font-medium">{error}</p>
            </div>
          </div>
        )}

        {booking && (
          <div className="mt-6 space-y-5 animate-fade-in">
            <div className="text-center py-4">
              {getStatusBadge(booking.status)}
            </div>

            <div className="bg-gradient-to-br from-gray-50 to-blue-50 p-6 rounded-2xl border border-gray-200 space-y-4">
              <div className="bg-white p-4 rounded-xl">
                <p className="text-xs text-gray-500 font-medium mb-1">Nome</p>
                <p className="font-bold text-gray-800 text-lg">{booking.clientName}</p>
              </div>

              <div className="bg-white p-4 rounded-xl">
                <p className="text-xs text-gray-500 font-medium mb-2">Data e ora</p>
                <div className="flex items-center text-gray-800">
                  <span className="text-2xl mr-3">📅</span>
                  <div>
                    <p className="font-bold text-lg">{booking.date}</p>
                    <p className="text-primary-600 font-semibold">{booking.startTime}</p>
                  </div>
                </div>
              </div>
            </div>

            {booking.status === 'PENDING' && (
              <div className="bg-gradient-to-r from-yellow-50 to-orange-50 p-5 rounded-xl border-2 border-yellow-200">
                <div className="flex items-start">
                  <span className="text-3xl mr-3 flex-shrink-0">⏳</span>
                  <div>
                    <p className="font-bold text-gray-800 mb-1">In attesa di conferma</p>
                    <p className="text-sm text-gray-700">
                      La tua prenotazione è in attesa. Riceverai un messaggio WhatsApp quando verrà confermata dal barbiere.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {booking.status === 'CONFIRMED' && (
              <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-5 rounded-xl border-2 border-green-200">
                <div className="flex items-start">
                  <span className="text-3xl mr-3 flex-shrink-0">✅</span>
                  <div>
                    <p className="font-bold text-gray-800 mb-1">Confermata!</p>
                    <p className="text-sm text-gray-700">
                      Perfetto! Ci vediamo il {booking.date} alle {booking.startTime}.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {booking.status === 'DECLINED' && (
              <div className="bg-gradient-to-r from-red-50 to-pink-50 p-5 rounded-xl border-2 border-red-200">
                <div className="flex items-start">
                  <span className="text-3xl mr-3 flex-shrink-0">❌</span>
                  <div>
                    <p className="font-bold text-gray-800 mb-1">Rifiutata</p>
                    <p className="text-sm text-gray-700">
                      Spiacenti, questa prenotazione non può essere confermata. Prova a prenotare un altro orario.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};