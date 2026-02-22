import { apiClient } from './client';

export interface WeeklyHours {
  [day: string]: {
    open: string;
    close: string;
  };
}

export interface BarberProfile {
  id: string;
  name: string;
  email: string;
  weeklyHours?: WeeklyHours;
  closedDates: string[];
  defaultSlotDuration: number;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateProfileRequest {
  weeklyHours?: WeeklyHours;
  closedDates?: string[];
  defaultSlotDuration?: number;
}

export const barberApi = {
  getPublicBarber: async (): Promise<{ id: string; name: string }> => {
    const { data } = await apiClient.get('/barber/public');
    return data;
  },

  getProfile: async (): Promise<BarberProfile> => {
    const { data } = await apiClient.get<BarberProfile>('/barber/profile');
    return data;
  },

  updateProfile: async (request: UpdateProfileRequest): Promise<BarberProfile> => {
    const { data } = await apiClient.patch<BarberProfile>('/barber/profile', request);
    return data;
  },
};