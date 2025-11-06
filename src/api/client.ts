import { supabase } from "@/lib/supabaseClient";

// Helper function untuk membuat panggilan API yang diautentikasi ke backend kita.
export const authenticatedFetch = async (url: string, options: RequestInit = {}) => {
  const { data: { session } } = await supabase.auth.getSession();
  const token = session?.access_token;

  if (!token) {
    // Jika tidak ada token, kita bisa melempar error atau melanjutkan tanpa header.
    // Melempar error lebih aman untuk endpoint yang dilindungi.
    throw new Error("User not authenticated");
  }

  const defaultOptions: RequestInit = {
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
      ...options.headers,
    },
    ...options,
  };

  const response = await fetch(`http://localhost:3000/api/v1${url}`, defaultOptions);

  if (!response.ok) {
    try {
      const errorData = await response.json();
      throw new Error(JSON.stringify(errorData));
    } catch (e: any) {
      if (typeof e.message === 'string' && e.message.startsWith('{')) {
        throw e;
      }
      throw new Error(JSON.stringify({ message: `Request failed with status ${response.status}` }));
    }
  }

  if (response.status === 204 || response.headers.get('content-length') === '0') {
    return null;
  }
  
  try {
    return await response.json();
  } catch (e) {
    return null;
  }
};