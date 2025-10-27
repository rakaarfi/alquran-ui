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
    const errorData = await response.json().catch(() => ({ message: 'An unknown error occurred' }));
    throw new Error(errorData.error || `Request failed with status ${response.status}`);
  }

  // Handle no content response
  if (response.status === 204 || response.headers.get('content-length') === '0') {
    return null;
  }
  
  return response.json();
};