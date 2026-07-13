import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabaseProjectRef = supabaseUrl?.match(/https:\/\/([^.]+)\.supabase\.co/)?.[1] || null;

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('Supabase env vars missing. Staff login will not work until .env is configured.');
}

export { supabaseUrl };

export const supabase = createClient(supabaseUrl || '', supabaseAnonKey || '', {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});
