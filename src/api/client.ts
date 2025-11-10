import { supabase } from '@/lib/supabaseClient'
import { env } from '@/config/env'

/**
 * Shared error handling and response parsing logic
 */
const handleResponse = async (response: Response) => {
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
}

/**
 * Public API fetch - for unauthenticated endpoints
 * @param url - API endpoint path (e.g., '/rules', '/collections/123')
 * @param options - Fetch options
 * @param usePublicUrl - Use public URL instead of base API URL (default: false)
 */
export const publicFetch = async (
  url: string, 
  options: RequestInit = {},
  usePublicUrl: boolean = false
) => {
  const defaultOptions: RequestInit = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  };

  const baseUrl = usePublicUrl ? env.api.publicUrl : env.api.baseUrl;
  const response = await fetch(`${baseUrl}${url}`, defaultOptions);

  return handleResponse(response);
};

/**
 * Authenticated API fetch - requires user authentication
 * @param url - API endpoint path (e.g., '/curriculums', '/collections/123')
 * @param options - Fetch options
 */
export const authenticatedFetch = async (url: string, options: RequestInit = {}) => {
  const { data: { session } } = await supabase.auth.getSession();
  const token = session?.access_token;

  if (!token) {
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

  const response = await fetch(`${env.api.baseUrl}${url}`, defaultOptions);

  return handleResponse(response);
};

/**
 * Authenticated API fetch for blob responses (like PDF downloads)
 * @param url - API endpoint path
 * @param options - Fetch options
 */
export const authenticatedFetchBlob = async (url: string, options: RequestInit = {}) => {
  const { data: { session } } = await supabase.auth.getSession();
  const token = session?.access_token;

  if (!token) {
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

  const response = await fetch(`${env.api.baseUrl}${url}`, defaultOptions);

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

  return response.blob();
};