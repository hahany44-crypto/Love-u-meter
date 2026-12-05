import { createClient } from '@supabase/supabase-js'
import { makeAuthStorage, rememberOn } from './authStorage'
import type { Gender } from './gender'

// Public project settings. The publishable key is meant to ship in the browser;
// Row Level Security in supabase/schema.sql is what protects the data.
const DEFAULT_URL = 'https://edxxvzvkbafnzdttvaej.supabase.co'
const DEFAULT_KEY = 'sb_publishable_RVj3Vv2iMN_LUeopRahz4w_waVD5k0W'

const url = (import.meta.env.VITE_SUPABASE_URL as string | undefined) || DEFAULT_URL
const key = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) || DEFAULT_KEY

export const configured = Boolean(url && key)

export const supabase = createClient(url || 'http://localhost', key || 'missing', {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false,
    storage: makeAuthStorage(localStorage, sessionStorage, rememberOn),
  },
})

export type Profile = { id: string; username: string; display_name: string | null; gender: Gender | null }
export const PROFILE_COLS = 'id, username, display_name, gender'

export const nameOf = (p?: Profile | null) => p?.display_name || p?.username || '…'
