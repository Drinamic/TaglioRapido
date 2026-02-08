import { useState, useEffect } from 'react';
import { barberApi, WeeklyHours } from '@/api/barber';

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
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-gray-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-gray-100">
      <div className="container mx-auto px-4 py-6 md:py-8 max-w-4xl">
        <div className="mb-6 md:mb-8">
          <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-2">
            Impostazioni Profilo
          </h1>
          <p className="text-gray-600">
            Configura i tuoi orari di lavoro e la durata degli appuntamenti
          </p>
        </div>

        {error && (
          <div className="mb-6 bg-red-50 border-l-4 border-red-500 text-red-700 px-4 md:px-6 py-4 rounded-r-xl">
            <div className="flex items-center">
              <span className="text-2xl mr-3">⚠️</span>
              <p className="font-medium">{error}</p>
            </div>
          </div>
        )}

        {success && (
          <div className="mb-6 bg-green-50 border-l-4 border-green-500 text-green-700 px-4 md:px-6 py-4 rounded-r-xl">
            <div className="flex items-center">
              <span className="text-2xl mr-3">✅</span>
              <p className="font-medium">Impostazioni salvate con successo!</p>
            </div>
          </div>
        )}

        {/* Durata Slot */}
        <div className="bg-white p-4 md:p-6 rounded-2xl shadow-xl border border-gray-100 mb-6">
          <div className="flex items-center mb-4">
            <span className="text-2xl md:text-3xl mr-3">⏱️</span>
            <h2 className="text-xl md:text-2xl font-bold text-gray-800">Durata Slot</h2>
          </div>
          <div className="flex flex-col md:flex-row md:items-center gap-3 md:gap-4">
            <label className="text-gray-700 font-medium">Minuti per slot:</label>
            <select
              value={slotDuration}
              onChange={(e) => setSlotDuration(Number(e.target.value))}
              className="w-full md:w-auto px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            >
              <option value={15}>15 minuti</option>
              <option value={20}>20 minuti</option>
              <option value={30}>30 minuti</option>
              <option value={45}>45 minuti</option>
              <option value={60}>60 minuti</option>
            </select>
          </div>
        </div>

        {/* Orari Settimanali */}
        <div className="bg-white p-4 md:p-6 rounded-2xl shadow-xl border border-gray-100 mb-6">
          <div className="flex items-center mb-4 md:mb-6">
            <span className="text-2xl md:text-3xl mr-3">📅</span>
            <h2 className="text-xl md:text-2xl font-bold text-gray-800">Orari Settimanali</h2>
          </div>

          <div className="space-y-3 md:space-y-4">
            {DAYS.map(({ key, label }) => {
              const isOpen = !!weeklyHours[key];
              const hours = weeklyHours[key] || { open: '09:00', close: '18:00' };

              return (
                <div
                  key={key}
                  className={`p-4 rounded-xl border-2 transition-all ${
                    isOpen
                      ? 'bg-blue-50 border-primary-200'
                      : 'bg-gray-50 border-gray-200'
                  }`}
                >
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    {/* Toggle e giorno */}
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => handleDayToggle(key)}
                        className={`w-12 h-6 rounded-full transition-all flex-shrink-0 ${
                          isOpen ? 'bg-primary-600' : 'bg-gray-300'
                        }`}
                      >
                        <div
                          className={`w-5 h-5 bg-white rounded-full shadow-md transition-transform ${
                            isOpen ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                      <span className="font-bold text-gray-800 min-w-[90px]">{label}</span>
                    </div>

                    {/* Orari */}
                    {isOpen ? (
                      <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 flex-1 md:flex-initial">
                        <div className="flex flex-col gap-1.5">
                          <label className="text-xs font-semibold text-gray-600 uppercase">Apertura</label>
                          <input
                            type="time"
                            value={hours.open}
                            onChange={(e) => handleTimeChange(key, 'open', e.target.value)}
                            className="px-3 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                          />
                        </div>
                        <div className="flex flex-col gap-1.5">
                          <label className="text-xs font-semibold text-gray-600 uppercase">Chiusura</label>
                          <input
                            type="time"
                            value={hours.close}
                            onChange={(e) => handleTimeChange(key, 'close', e.target.value)}
                            className="px-3 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                          />
                        </div>
                      </div>
                    ) : (
                      <span className="text-gray-500 font-medium">Chiuso</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Pulsante Salva */}
        <div className="flex justify-end">
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="w-full md:w-auto bg-gradient-to-r from-primary-600 to-primary-700 hover:from-primary-700 hover:to-primary-800 text-white font-bold px-8 py-4 rounded-xl transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-102"
          >
            {isSaving ? (
              <span className="flex items-center justify-center">
                <svg className="animate-spin h-5 w-5 mr-3" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Salvataggio...
              </span>
            ) : (
              <span className="flex items-center justify-center">
                <span className="mr-2">💾</span>
                Salva Impostazioni
              </span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};