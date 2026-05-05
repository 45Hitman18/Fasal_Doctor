import axios from 'axios';
import axiosRetry from 'axios-retry';

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  district?: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface DiagnosisCase {
  id: string;
  farmer_phone: string;
  image_url: string;
  top_prediction: string;
  confidence: number;
  status: string;
  severity: string;
  created_at: string;
  district: string;
  crop_type: string;
  agronomist_correction?: string;
  treatment_summary?: string | null;
  immediate_action?: string | null;
}

export interface DashboardStats {
  total_cases: number;
  validated_cases: number;
  pending_cases: number;
  crop_distribution: Record<string, number>;
}

export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Auth interceptor
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('fasal_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Configure retry logic: 3 retries, exponential backoff
axiosRetry(api, {
  retries: 3,
  retryDelay: axiosRetry.exponentialDelay,
  retryCondition: (error) => {
    return axiosRetry.isNetworkOrIdempotentRequestError(error) || error.response?.status === 500;
  },
});

// Error toast & Redirect interceptor logic
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      if (typeof window !== 'undefined') {
        // Disabled redirect for development to allow viewing pages without login
        console.warn('Unauthorized access detected (401), redirect bypassed for development.');
        /*
        localStorage.removeItem('fasal_token');
        localStorage.removeItem('fasal_user');
        if (!window.location.pathname.startsWith('/login')) {
          window.location.href = '/login';
        }
        */
      }
    }
    console.error('API Error:', error.message || error);
    return Promise.reject(error);
  }
);

export const login = async (data: any) => {
  const response = await api.post<AuthResponse>('/auth/login', data);
  if (response.data.access_token) {
    localStorage.setItem('fasal_token', response.data.access_token);
    localStorage.setItem('fasal_user', JSON.stringify(response.data.user));
  }
  return response.data;
};

export const register = async (data: any) => {
  const response = await api.post<User>('/auth/register', data);
  return response.data;
};

export const getMe = async () => {
  const response = await api.get<User>('/auth/me');
  return response.data;
};

export const getSettings = async () => {
  const response = await api.get<any>('/api/settings');
  return response.data;
};

export const getCases = async (filters: Record<string, string | null> = {}) => {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value) params.append(key, value);
  });
  const response = await api.get<DiagnosisCase[]>('/api/cases', { params });
  return response.data;
};

export const getCase = async (id: number) => {
  const response = await api.get<DiagnosisCase>(`/api/cases/${id}`);
  return response.data;
};

export const validateCase = async (id: string, agronomist_correction?: string) => {
  const params = new URLSearchParams();
  if (agronomist_correction) params.append('agronomist_correction', agronomist_correction);
  const response = await api.patch<DiagnosisCase>(`/api/cases/${id}/validate`, null, { params });
  return response.data;
};

export const flagCase = async (id: string) => {
  const response = await api.patch<DiagnosisCase>(`/api/cases/${id}/flag`);
  return response.data;
};

export const getDashboardStats = async () => {
  const response = await api.get<DashboardStats>('/api/cases/stats');
  return response.data;
};

export const getCasesByPhone = async (phone: string) => {
  const response = await api.get<DiagnosisCase[]>('/api/cases', {
    params: { farmer_phone: phone },
  });
  return response.data;
};

export const requestExpert = async (caseId: string) => {
  const response = await api.patch<DiagnosisCase>(`/api/cases/${caseId}/request-expert`);
  return response.data;
};
