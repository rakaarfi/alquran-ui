/**
 * Centralized environment configuration
 * All environment variables should be accessed through this file
 */

// Validate required environment variables
const requiredEnvVars = {
  VITE_SUPABASE_URL: import.meta.env.VITE_SUPABASE_URL,
  VITE_SUPABASE_ANON_KEY: import.meta.env.VITE_SUPABASE_ANON_KEY,
  VITE_API_BASE_URL: import.meta.env.VITE_API_BASE_URL,
  VITE_TURNSTILE_SITE_KEY: import.meta.env.VITE_TURNSTILE_SITE_KEY,
}

// Check for missing required variables
const missingVars = Object.entries(requiredEnvVars)
  .filter(([_, value]) => !value)
  .map(([key]) => key)

if (missingVars.length > 0) {
  throw new Error(
    `Missing required environment variables: ${missingVars.join(', ')}\n` +
    'Please check your .env file and ensure all required variables are set.'
  )
}

export const env = {
  // Supabase Configuration
  supabase: {
    url: import.meta.env.VITE_SUPABASE_URL as string,
    anonKey: import.meta.env.VITE_SUPABASE_ANON_KEY as string,
  },

  // Backend API Configuration
  api: {
    baseUrl: import.meta.env.VITE_API_BASE_URL as string,
    publicUrl: import.meta.env.VITE_API_PUBLIC_URL || 'http://localhost:3000/public',
  },

  // Frontend Configuration
  app: {
    url: import.meta.env.VITE_APP_URL || 'http://localhost:5173',
  },
  
  // Turnstile Configuration
  turnstile: {
    siteKey: import.meta.env.VITE_TURNSTILE_SITE_KEY as string,
  },

  // Helper to check if we're in development mode
  isDev: import.meta.env.DEV,
  isProd: import.meta.env.PROD,
} as const

// Type-safe environment access
export type Env = typeof env
