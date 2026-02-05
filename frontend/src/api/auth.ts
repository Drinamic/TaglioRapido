import { apiClient } from './client';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  barber: {
    id: string;
    name: string;
    email: string;
  };
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

export const authApi = {
  // Login barbiere
  login: async (credentials: LoginRequest): Promise<LoginResponse> => {
    const { data } = await apiClient.post<LoginResponse>('/auth/login', credentials);

    // Salva token e user in localStorage
    localStorage.setItem('barber_token', data.accessToken);
    localStorage.setItem('barber_user', JSON.stringify(data.barber));

    return data;
  },

  // Registrazione barbiere
  register: async (userData: RegisterRequest) => {
    const { data } = await apiClient.post('/auth/register', userData);
    return data;
  },

  // Logout
  logout: () => {
    localStorage.removeItem('barber_token');
    localStorage.removeItem('barber_user');
  },

  // Verifica se autenticato
  isAuthenticated: (): boolean => {
    return !!localStorage.getItem('barber_token');
  },

  // Ottieni utente corrente
  getCurrentUser: () => {
    const userStr = localStorage.getItem('barber_user');
    return userStr ? JSON.parse(userStr) : null;
  },
};