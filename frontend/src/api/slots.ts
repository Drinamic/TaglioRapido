import { apiClient } from './client';

export interface Slot {
  id: string;
  barberId: string;
  date: string;
  startTime: string;
  endTime: string;
  available: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SlotsResponse {
  slots: Slot[];
  slotDuration: number;
}

export interface GenerateSlotsRequest {
  date: string;
}

export const slotsApi = {
  getAvailableSlots: async (barberId: string, date: string): Promise<SlotsResponse | Slot[]> => {
    const { data } = await apiClient.get<SlotsResponse | Slot[]>(`/slots/available/${barberId}`, {
      params: { date },
    });
    return data;
  },

  getAllSlots: async (date?: string): Promise<Slot[]> => {
    const { data } = await apiClient.get<Slot[]>('/slots', {
      params: date ? { date } : {},
    });
    return data;
  },

  generateSlots: async (request: GenerateSlotsRequest) => {
    const { data } = await apiClient.post('/slots/generate', request);
    return data;
  },

	generateSlotsForWeek: async (weekStart: string) => {
		const { data } = await apiClient.post('/slots/generate/week', { weekStart });
		return data;
	},

  updateSlot: async (slotId: string, available: boolean) => {
    const { data } = await apiClient.patch(`/slots/${slotId}`, { available });
    return data;
  },
};