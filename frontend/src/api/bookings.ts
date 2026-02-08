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
  duration?: number;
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
  duration?: number;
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
  createBooking: async (request: CreateBookingRequest): Promise<CreateBookingResponse> => {
    const { data } = await apiClient.post<CreateBookingResponse>('/bookings', request);
    return data;
  },

  checkBookingStatus: async (token: string): Promise<CheckBookingResponse> => {
    const { data } = await apiClient.get<CheckBookingResponse>(`/bookings/check/${token}`);
    return data;
  },

  getBarberBookings: async (status?: BookingStatus): Promise<Booking[]> => {
    const { data } = await apiClient.get<Booking[]>('/bookings', {
      params: status ? { status } : {},
    });
    return data;
  },

  updateBookingStatus: async (bookingId: string, status: BookingStatus, duration?: number) => {
    const { data } = await apiClient.patch(`/bookings/${bookingId}/status`, {
      status,
      ...(duration && { duration })
    });
    return data;
  },
};