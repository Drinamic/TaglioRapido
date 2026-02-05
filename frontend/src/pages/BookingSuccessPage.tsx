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
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-lg shadow-lg max-w-md w-full">
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-3xl">✅</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-800 mb-2">
            Prenotazione ricevuta!
          </h1>
          <p className="text-gray-600">
            Ti contatteremo a breve per confermare
          </p>
        </div>

        <div className="space-y-4 border-t border-gray-200 pt-6">
          <div>
            <p className="text-sm text-gray-500">Codice prenotazione</p>
            <p className="text-2xl font-bold text-primary-600">{booking.token}</p>
          </div>

          <div>
            <p className="text-sm text-gray-500">Stato</p>
            <div className="mt-1">{getStatusBadge(booking.status)}</div>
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
        </div>

        <div className="mt-6 p-4 bg-blue-50 rounded-lg">
          <p className="text-sm text-gray-700">
            📱 <strong>Importante:</strong> Salva il codice <strong>{booking.token}</strong> per verificare lo stato della tua prenotazione.
          </p>
        </div>

        <Link
          to={`/booking/check?token=${booking.token}`}
          className="block w-full mt-4 bg-primary-600 hover:bg-primary-700 text-white text-center font-semibold py-3 px-6 rounded-lg transition"
        >
          Verifica stato prenotazione
        </Link>

        <Link
          to="/booking"
          className="block w-full mt-2 text-center text-gray-600 hover:text-gray-800 py-2"
        >
          Nuova prenotazione
        </Link>
      </div>
    </div>
  );
};