import { apiClient } from './client';

export enum BookingStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  DECLINED = 'DECLINED',
}

export interface Booking {
  id: string;
  slotId: string;
  clientName: string;
  clientPhone: string;
  token: string;
  status: BookingStatus;
  confirmedAt?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  slot?: {
    date: string;
    startTime: string;
    endTime: string;
  };
}

export interface CreateBookingRequest {
  slotId: string;
  clientName: string;
  clientPhone: string;
  notes?: string;
}

export interface CreateBookingResponse {
  bookingId: string;
  token: string;
  status: BookingStatus;
  message: string;
  clientName: string;
  clientPhone: string;
}

export interface CheckBookingResponse {
  token: string;
  status: BookingStatus;
  clientName: string;
  date: string;
  startTime: string;
  endTime: string;
  confirmedAt?: string;
}

export const bookingsApi = {
  // Crea prenotazione (pubblica, no auth)
  createBooking: async (request: CreateBookingRequest): Promise<CreateBookingResponse> => {
    const { data } = await apiClient.post<CreateBookingResponse>('/bookings', request);
    return data;
  },

  // Verifica stato prenotazione tramite token (pubblica)
  checkBookingStatus: async (token: string): Promise<CheckBookingResponse> => {
    const { data } = await apiClient.get<CheckBookingResponse>(`/bookings/check/${token}`);
    return data;
  },

  // Ottieni prenotazioni barbiere (auth)
  getBarberBookings: async (status?: BookingStatus): Promise<Booking[]> => {
    const { data } = await apiClient.get<Booking[]>('/bookings', {
      params: status ? { status } : {},
    });
    return data;
  },

  // Aggiorna stato prenotazione (auth)
  updateBookingStatus: async (bookingId: string, status: BookingStatus) => {
    const { data } = await apiClient.patch(`/bookings/${bookingId}/status`, { status });
    return data;
  },
};