import { KratosFlow, Session } from '@/types/kratos';

const KRATOS_PUBLIC_URL = 'http://localhost:4433';

const kratosFetch = async (path: string, options: RequestInit = {}) => {
  const url = `${KRATOS_PUBLIC_URL}${path}`;
  const defaultOptions: RequestInit = {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      ...options.headers,
    },
    ...options,
  };

  const response = await fetch(url, defaultOptions);

  if (!response.ok) {
    const errorData = await response.json();
    // Lempar error agar bisa ditangkap oleh Tanstack Query atau .catch()
    throw { status: response.status, data: errorData };
  }
  
  return response.json();
};

// --- Fungsi-fungsi Alur Otentikasi ---

export const createLoginFlow = (): Promise<KratosFlow> => kratosFetch('/self-service/login/browser');
export const createRegistrationFlow = (): Promise<KratosFlow> => kratosFetch('/self-service/registration/browser');
export const toSession = (): Promise<Session> => kratosFetch('/sessions/whoami');

export const updateFlow = (flowId: string, endpoint: 'login' | 'registration', body: object): Promise<any> => {
  return kratosFetch(`/self-service/${endpoint}?flow=${flowId}`, {
    method: 'POST',
    body: JSON.stringify(body),
  });
};

export const createLogoutFlow = (): Promise<{ logout_url: string }> => kratosFetch('/self-service/logout/browser');