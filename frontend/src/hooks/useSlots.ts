import { useState, useEffect } from 'react';
import { slotsApi, Slot } from '@/api/slots';

export const useSlots = (barberId: string, date: string) => {
  const [slots, setSlots] = useState<Slot[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSlots = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await slotsApi.getAvailableSlots(barberId, date);
      setSlots(Array.isArray(data) ? data : []);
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
    isLoading,
    error,
    refetch: fetchSlots,
  };
};