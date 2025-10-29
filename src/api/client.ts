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
    // Coba parse error JSON, jika gagal, berikan error umum.
    // Penting: kita lempar objek JSON sebagai string agar bisa diparse ulang di `onError`.
    try {
      const errorData = await response.json();
      throw new Error(JSON.stringify(errorData));
    } catch (e: any) {
      // Jika parsing gagal, atau error sudah berupa string JSON
      if (typeof e.message === 'string' && e.message.startsWith('{')) {
        throw e; // Lemparkan lagi error yang sudah berupa string JSON
      }
      throw new Error(JSON.stringify({ message: `Request failed with status ${response.status}` }));
    }
  }

  // Handle 'No Content' responses or responses that are explicitly empty
  if (response.status === 204 || response.headers.get('content-length') === '0') {
    return null;
  }
  
  try {
    return await response.json();
  } catch (e) {
    return null;
  }
};