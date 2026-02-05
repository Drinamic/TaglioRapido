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
    <form onSubmit={handleSubmit} className="space-y-4 bg-white p-6 rounded-lg shadow-md">
      <h3 className="text-xl font-semibold text-gray-800 mb-4">
        Completa la prenotazione
      </h3>

      <div className="bg-primary-50 p-4 rounded-lg mb-4">
        <p className="text-sm text-gray-600">Slot selezionato:</p>
        <p className="font-semibold text-gray-800">
          {selectedSlot.date} - {selectedSlot.startTime} - {selectedSlot.endTime}
        </p>
      </div>

      <div>
        <label htmlFor="clientName" className="block text-sm font-medium text-gray-700 mb-1">
          Nome *
        </label>
        <input
          id="clientName"
          type="text"
          required
          value={clientName}
          onChange={(e) => setClientName(e.target.value)}
          placeholder="Es: Mario Rossi"
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
        />
      </div>

      <div>
        <label htmlFor="clientPhone" className="block text-sm font-medium text-gray-700 mb-1">
          Telefono *
        </label>
        <input
          id="clientPhone"
          type="tel"
          required
          value={clientPhone}
          onChange={(e) => setClientPhone(e.target.value)}
          placeholder="+39 333 1234567"
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
        />
      </div>

      <div>
        <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-1">
          Note (opzionale)
        </label>
        <textarea
          id="notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Es: Taglio + barba"
          rows={3}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
        />
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="w-full bg-primary-600 hover:bg-primary-700 text-white font-semibold py-3 px-6 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isLoading ? 'Prenotazione in corso...' : 'Conferma Prenotazione'}
      </button>
    </form>
  );
};