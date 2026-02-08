import { useState, useEffect } from 'react';
import { slotsApi, Slot } from '@/api/slots';

export const useSlots = (barberId: string, date: string) => {
  const [slots, setSlots] = useState<Slot[]>([]);
  const [slotDuration, setSlotDuration] = useState<number>(30);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSlots = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await slotsApi.getAvailableSlots(barberId, date);

      // Gestisce sia formato nuovo {slots, slotDuration} che vecchio (array diretto)
      if (Array.isArray(data)) {
        setSlots(data);
        setSlotDuration(30);
      } else {
        setSlots(Array.isArray(data.slots) ? data.slots : []);
        setSlotDuration(data.slotDuration || 30);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Errore nel caricamento degli slot');
      setSlots([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (barberId && date) {
      fetchSlots();
    }
  }, [barberId, date]);

  return {
    slots,
    slotDuration,
    isLoading,
    error,
    refetch: fetchSlots,
  };
};