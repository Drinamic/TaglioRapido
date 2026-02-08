import { useState } from 'react';
import { Slot } from '@/api/slots';

interface BookingFormProps {
  selectedSlot: Slot;
  onSubmit: (data: { clientName: string; clientPhone: string; notes?: string }) => void;
  isLoading?: boolean;
}

export const BookingForm = ({ selectedSlot, onSubmit, isLoading }: BookingFormProps) => {
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [notes, setNotes] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      clientName: clientName.trim(),
      clientPhone: clientPhone.trim(),
      notes: notes.trim() || undefined,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white p-8 rounded-2xl shadow-xl border border-gray-100">
      <div className="flex items-center justify-center mb-6">
        <div className="p-3 bg-primary-100 rounded-full">
          <span className="text-3xl">✏️</span>
        </div>
      </div>

      <h3 className="text-2xl font-bold text-gray-800 mb-2 text-center">
        Completa la prenotazione
      </h3>
      <p className="text-gray-600 text-center mb-6">
        Inserisci i tuoi dati per confermare
      </p>

      <div className="bg-gradient-to-br from-primary-50 to-blue-50 p-5 rounded-xl mb-6 border border-primary-100">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-600 font-medium mb-1">Slot selezionato</p>
            <p className="font-bold text-gray-800 text-lg">
              {selectedSlot.date}
            </p>
            <p className="text-primary-700 font-semibold">
              {selectedSlot.startTime} - {selectedSlot.endTime}
            </p>
          </div>
          <div className="text-3xl">
            ✓
          </div>
        </div>
      </div>

      <div className="space-y-5">
        <div>
          <label htmlFor="clientName" className="block text-sm font-semibold text-gray-700 mb-2">
            Nome completo *
          </label>
          <input
            id="clientName"
            type="text"
            required
            value={clientName}
            onChange={(e) => setClientName(e.target.value)}
            placeholder="Mario Rossi"
            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all"
          />
        </div>

        <div>
          <label htmlFor="clientPhone" className="block text-sm font-semibold text-gray-700 mb-2">
            Numero di telefono *
          </label>
          <input
            id="clientPhone"
            type="tel"
            required
            value={clientPhone}
            onChange={(e) => setClientPhone(e.target.value)}
            placeholder="+39 333 1234567"
            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all"
          />
        </div>

        <div>
          <label htmlFor="notes" className="block text-sm font-semibold text-gray-700 mb-2">
            Note aggiuntive
          </label>
          <textarea
            id="notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Taglio + barba, sfumatura bassa..."
            rows={3}
            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all resize-none"
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-gradient-to-r from-primary-600 to-primary-700 hover:from-primary-700 hover:to-primary-800 text-white font-bold py-4 px-6 rounded-xl transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-102"
        >
          {isLoading ? (
            <span className="flex items-center justify-center">
              <svg className="animate-spin h-5 w-5 mr-3" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Prenotazione in corso...
            </span>
          ) : (
            <span className="flex items-center justify-center">
              <span className="mr-2">✓</span>
              Conferma Prenotazione
            </span>
          )}
        </button>

        <p className="text-xs text-gray-500 text-center">
          Riceverai un codice di conferma e verrai contattato dal barbiere
        </p>
      </div>
    </form>
  );
};