import { apiClient } from './client';

export interface Slot {
  id: string;
  barberId: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:MM
  endTime: string; // HH:MM
  available: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface GenerateSlotsRequest {
  date: string; // YYYY-MM-DD
}

export const slotsApi = {
  // Ottieni slot disponibili (pubblica)
  getAvailableSlots: async (barberId: string, date: string): Promise<Slot[]> => {
    const { data } = await apiClient.get<Slot[]>(`/slots/available/${barberId}`, {
      params: { date },
    });
    return data;
  },

  // Ottieni tutti gli slot del barbiere (auth)
  getAllSlots: async (date?: string): Promise<Slot[]> => {
    const { data } = await apiClient.get<Slot[]>('/slots', {
      params: date ? { date } : {},
    });
    return data;
  },

  // Genera slot automatici (auth)
  generateSlots: async (request: GenerateSlotsRequest) => {
    const { data } = await apiClient.post('/slots/generate', request);
    return data;
  },

  // Aggiorna disponibilità slot (auth)
  updateSlot: async (slotId: string, available: boolean) => {
    const { data } = await apiClient.patch(`/slots/${slotId}`, { available });
    return data;
  },
};