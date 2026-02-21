import { useState } from 'react';
import { Slot } from '@/api/slots';
import './BookingForm.css';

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
    <form onSubmit={handleSubmit} className="booking-form">

      {/* Header */}
      <div className="booking-form__header">
        <div className="booking-form__icon">✂️</div>
        <h3 className="booking-form__title">Completa la prenotazione</h3>
        <p className="booking-form__subtitle">Inserisci i tuoi dati per confermare</p>
      </div>

      {/* Selected slot info */}
      <div className="booking-form__slot-info">
        <div>
          <p className="booking-form__slot-label">Slot selezionato</p>
          <p className="booking-form__slot-date">{selectedSlot.date}</p>
          <p className="booking-form__slot-time">
            {selectedSlot.startTime} — {selectedSlot.endTime}
          </p>
        </div>
        <div className="booking-form__slot-check">✓</div>
      </div>

      {/* Fields */}
      <div className="booking-form__fields">
        <div className="form-group">
          <label htmlFor="clientName" className="form-label">Nome completo *</label>
          <input
            id="clientName"
            type="text"
            required
            value={clientName}
            onChange={(e) => setClientName(e.target.value)}
            placeholder="Mario Rossi"
            className="input"
          />
        </div>

        <div className="form-group">
          <label htmlFor="clientPhone" className="form-label">Numero di telefono *</label>
          <input
            id="clientPhone"
            type="tel"
            required
            value={clientPhone}
            onChange={(e) => setClientPhone(e.target.value)}
            placeholder="+39 333 1234567"
            className="input"
          />
        </div>

        <div className="form-group">
          <label htmlFor="notes" className="form-label">Note aggiuntive</label>
          <textarea
            id="notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Taglio + barba, sfumatura bassa..."
            rows={3}
            className="input booking-form__textarea"
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="btn btn--primary btn--full booking-form__submit"
        >
          {isLoading ? (
            <>
              <span className="spinner spinner--sm" />
              Prenotazione in corso...
            </>
          ) : (
            <>
              <span>✓</span>
              Conferma Prenotazione
            </>
          )}
        </button>

        <p className="booking-form__note">
          Riceverai un codice di conferma e verrai contattato dal barbiere
        </p>
      </div>
    </form>
  );
};