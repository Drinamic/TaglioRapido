import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { bookingsApi, CheckBookingResponse } from '@/api/bookings';

export const BookingSuccessPage = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');

  const [booking, setBooking] = useState<CheckBookingResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (token) {
      bookingsApi
        .checkBookingStatus(token)
        .then(setBooking)
        .catch(console.error)
        .finally(() => setIsLoading(false));
    }
  }, [token]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white p-8 rounded-lg shadow-lg max-w-md text-center">
          <p className="text-red-600 text-lg">Prenotazione non trovata</p>
          <Link to="/booking" className="text-primary-600 hover:underline mt-4 inline-block">
            Torna alla prenotazione
          </Link>
        </div>
      </div>
    );
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PENDING':
        return <span className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-sm font-semibold">⏳ In attesa</span>;
      case 'CONFIRMED':
        return <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-semibold">✅ Confermata</span>;
      case 'DECLINED':
        return <span className="bg-red-100 text-red-800 px-3 py-1 rounded-full text-sm font-semibold">❌ Rifiutata</span>;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-gray-50 flex items-center justify-center p-4">
      <div className="bg-white p-10 rounded-3xl shadow-2xl max-w-lg w-full border border-gray-100">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-green-400 to-green-600 rounded-full shadow-lg mb-6 animate-bounce">
            <span className="text-4xl">✅</span>
          </div>
          <h1 className="text-3xl font-extrabold text-gray-900 mb-3">
            Prenotazione ricevuta!
          </h1>
          <p className="text-lg text-gray-600">
            Ti contatteremo a breve per confermare
          </p>
        </div>

        <div className="space-y-5 bg-gradient-to-br from-gray-50 to-blue-50 p-6 rounded-2xl mb-6 border border-gray-200">
          <div className="bg-white p-5 rounded-xl shadow-sm">
            <p className="text-sm text-gray-500 font-medium mb-2">Codice prenotazione</p>
            <p className="text-4xl font-black text-primary-600 tracking-wider text-center">
              {booking.token}
            </p>
            <p className="text-xs text-gray-500 text-center mt-2">
              Salva questo codice per verificare lo stato
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white p-4 rounded-xl">
              <p className="text-xs text-gray-500 font-medium mb-1">Stato</p>
              <div className="mt-2">{getStatusBadge(booking.status)}</div>
            </div>

            <div className="bg-white p-4 rounded-xl">
              <p className="text-xs text-gray-500 font-medium mb-1">Nome</p>
              <p className="font-bold text-gray-800 text-lg">{booking.clientName}</p>
            </div>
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

        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-5 rounded-xl mb-6 border-2 border-blue-200">
          <div className="flex items-start">
            <span className="text-3xl mr-3 flex-shrink-0">📱</span>
            <div>
              <p className="font-bold text-gray-800 mb-1">Importante</p>
              <p className="text-sm text-gray-700">
                Salva il codice <span className="font-mono font-bold text-primary-600">{booking.token}</span> per verificare lo stato della tua prenotazione in qualsiasi momento.
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <Link
            to={`/booking/check?token=${booking.token}`}
            className="block w-full bg-gradient-to-r from-primary-600 to-primary-700 hover:from-primary-700 hover:to-primary-800 text-white text-center font-bold py-4 px-6 rounded-xl transition-all shadow-lg hover:shadow-xl transform hover:scale-102"
          >
            <span className="flex items-center justify-center">
              <span className="mr-2">🔍</span>
              Verifica stato prenotazione
            </span>
          </Link>

          <Link
            to="/booking"
            className="block w-full text-center text-gray-600 hover:text-gray-900 py-3 font-medium transition-colors"
          >
            ← Nuova prenotazione
          </Link>
        </div>
      </div>
    </div>
  );
};