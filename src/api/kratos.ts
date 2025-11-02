import { KratosFlow, Session } from '@/types/kratos';

const KRATOS_PUBLIC_URL = 'http://localhost:4433';

// kratosFetch sekarang menjadi fungsi internal, tidak diekspor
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
    throw { status: response.status, data: errorData };
  }
  
  return response.json();
};

// --- Fungsi-fungsi Alur Otentikasi ---

export const createLoginFlow = (): Promise<KratosFlow> => kratosFetch('/self-service/login/browser');
export const createRegistrationFlow = (): Promise<KratosFlow> => kratosFetch('/self-service/registration/browser');
export const createRecoveryFlow = (): Promise<KratosFlow> => kratosFetch('/self-service/recovery/browser');
export const createSettingsFlow = (): Promise<KratosFlow> => kratosFetch('/self-service/settings/browser');
export const toSession = (): Promise<Session> => kratosFetch('/sessions/whoami');
export const createLogoutFlow = (): Promise<{ logout_url: string }> => kratosFetch('/self-service/logout/browser');

/**
 * REFACTORED: Mengirimkan pembaruan flow ke Kratos.
 * Fungsi ini sekarang menggunakan URL `action` dari objek flow,
 * yang merupakan cara yang benar dan andal untuk mengirimkan data form.
 * @param flow - Objek KratosFlow yang aktif.
 * @param body - Payload dari form yang akan dikirim.
 */
export const updateFlow = (flow: KratosFlow, body: object): Promise<any> => {
  // `flow.ui.action` berisi URL lengkap yang benar untuk pengiriman.
  const actionUrl = new URL(flow.ui.action);

  // Kita gunakan fetch biasa di sini karena URL sudah lengkap,
  // tapi dengan opsi yang sama seperti kratosFetch.
  return fetch(actionUrl.href, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    },
    body: JSON.stringify(body),
  }).then(async (res) => {
    if (!res.ok) {
      const errorData = await res.json();
      throw { status: res.status, data: errorData };
    }
    return res.json();
  });
};