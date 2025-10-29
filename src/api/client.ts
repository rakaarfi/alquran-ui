// Helper function untuk membuat panggilan API yang diautentikasi ke backend kita.
// 'credentials: "include"' secara otomatis mengirimkan cookie sesi (ory_kratos_session).
export const authenticatedFetch = async (url: string, options: RequestInit = {}) => {
  const defaultOptions: RequestInit = {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  };

  const response = await fetch(`http://localhost:3000/api/v1${url}`, defaultOptions);

  if (!response.ok) {
    // Coba parse error JSON, jika gagal, berikan error umum
    try {
      const errorData = await response.json();
      throw new Error(errorData.error || `Request failed with status ${response.status}`);
    } catch (e) {
      throw new Error(`Request failed with status ${response.status}`);
    }
  }

  // Handle 'No Content' responses or responses that are explicitly empty
  if (response.status === 204 || response.headers.get('content-length') === '0') {
    return null;
  }
  
  // Untuk semua respons 'ok' lainnya (termasuk 200 dan 201), coba parse JSON.
  // Respons 201 'Created' dari Go Fiber memiliki body text, jadi .json() akan error.
  // Kita akan menangkap error ini dan menganggapnya sebagai sukses tanpa data.
  try {
    return await response.json();
  } catch (e) {
    // Ini menangani kasus di mana body bukan JSON yang valid, seperti respons "Created" dari Fiber
    return null;
  }
};