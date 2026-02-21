import { useState, useEffect } from 'react';
import { barberApi, WeeklyHours } from '@/api/barber';
import './BarberSettingsPage.css';

const DAYS = [
  { key: 'monday', label: 'Lunedì' },
  { key: 'tuesday', label: 'Martedì' },
  { key: 'wednesday', label: 'Mercoledì' },
  { key: 'thursday', label: 'Giovedì' },
  { key: 'friday', label: 'Venerdì' },
  { key: 'saturday', label: 'Sabato' },
  { key: 'sunday', label: 'Domenica' },
];

export const BarberSettingsPage = () => {
  const [weeklyHours, setWeeklyHours] = useState<WeeklyHours>({});
  const [slotDuration, setSlotDuration] = useState(30);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    setIsLoading(true);
    try {
      const profile = await barberApi.getProfile();
      setWeeklyHours(profile.weeklyHours || {});
      setSlotDuration(profile.defaultSlotDuration || 30);
    } catch (err) {
      console.error('Error loading profile:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDayToggle = (day: string) => {
    setWeeklyHours((prev) => {
      const newHours = { ...prev };
      if (newHours[day]) {
        delete newHours[day];
      } else {
        newHours[day] = { open: '09:00', close: '18:00' };
      }
      return newHours;
    });
  };

  const handleTimeChange = (day: string, type: 'open' | 'close', value: string) => {
    setWeeklyHours((prev) => ({
      ...prev,
      [day]: {
        ...prev[day],
        [type]: value,
      },
    }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    setError(null);
    setSuccess(false);

    try {
      await barberApi.updateProfile({
        weeklyHours,
        defaultSlotDuration: slotDuration,
      });
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Errore durante il salvataggio');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="settings-page settings-page--loading">
        <div className="spinner" />
      </div>
    );
  }

  return (
    <div className="settings-page">
      <div className="settings-page__container">

        {/* Header */}
        <div className="settings-page__header">
          <div>
            <div className="gold-line" style={{ marginBottom: '12px' }} />
            <h1 className="settings-page__title">Impostazioni Profilo</h1>
            <p className="settings-page__subtitle">
              Configura gli orari di lavoro e la durata degli appuntamenti
            </p>
          </div>
        </div>

        {error && (
          <div className="alert alert--error animate-fade-in">
            <span className="alert__icon">⚠️</span>
            <p>{error}</p>
          </div>
        )}

        {success && (
          <div className="alert alert--success animate-fade-in">
            <span className="alert__icon">✅</span>
            <p>Impostazioni salvate con successo!</p>
          </div>
        )}

        {/* Slot Duration */}
        <div className="card settings-page__card">
          <div className="section-header">
            <div className="section-header__icon">⏱️</div>
            <div>
              <div className="section-header__title">Durata Slot</div>
              <div className="section-header__subtitle">Tempo default per ogni appuntamento</div>
            </div>
          </div>
          <div className="settings-page__duration-row">
            <label className="form-label">Minuti per slot</label>
            <select
              value={slotDuration}
              onChange={(e) => setSlotDuration(Number(e.target.value))}
              className="input settings-page__duration-select"
            >
              <option value={15}>15 minuti</option>
              <option value={20}>20 minuti</option>
              <option value={30}>30 minuti</option>
              <option value={45}>45 minuti</option>
              <option value={60}>60 minuti</option>
            </select>
          </div>
        </div>

        {/* Weekly Hours */}
        <div className="card settings-page__card">
          <div className="section-header">
            <div className="section-header__icon">📅</div>
            <div>
              <div className="section-header__title">Orari Settimanali</div>
              <div className="section-header__subtitle">Imposta i giorni e gli orari di apertura</div>
            </div>
          </div>

          <div className="settings-page__days">
            {DAYS.map(({ key, label }) => {
              const isOpen = !!weeklyHours[key];
              const hours = weeklyHours[key] || { open: '09:00', close: '18:00' };

              return (
                <div
                  key={key}
                  className={`settings-page__day ${isOpen ? 'settings-page__day--open' : 'settings-page__day--closed'}`}
                >
                  {/* Toggle + Name */}
                  <div className="settings-page__day-left">
                    <button
                      onClick={() => handleDayToggle(key)}
                      className={`settings-page__toggle ${isOpen ? 'settings-page__toggle--on' : ''}`}
                      aria-label={`Toggle ${label}`}
                    >
                      <div className="settings-page__toggle-thumb" />
                    </button>
                    <span className="settings-page__day-label">{label}</span>
                  </div>

                  {/* Times or Closed */}
                  {isOpen ? (
                    <div className="settings-page__times">
                      <div className="settings-page__time-group">
                        <label className="settings-page__time-label">Apertura</label>
                        <input
                          type="time"
                          value={hours.open}
                          onChange={(e) => handleTimeChange(key, 'open', e.target.value)}
                          className="input settings-page__time-input"
                        />
                      </div>
                      <div className="settings-page__time-sep">→</div>
                      <div className="settings-page__time-group">
                        <label className="settings-page__time-label">Chiusura</label>
                        <input
                          type="time"
                          value={hours.close}
                          onChange={(e) => handleTimeChange(key, 'close', e.target.value)}
                          className="input settings-page__time-input"
                        />
                      </div>
                    </div>
                  ) : (
                    <span className="settings-page__closed-label">Chiuso</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Save Button */}
        <div className="settings-page__save-row">
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="btn btn--primary settings-page__save-btn"
          >
            {isSaving ? (
              <>
                <span className="spinner spinner--sm" />
                Salvataggio...
              </>
            ) : (
              <>
                <span>💾</span>
                Salva Impostazioni
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};