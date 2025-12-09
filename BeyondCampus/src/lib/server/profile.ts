/**
 * Server-side Profile Data Fetchers
 * These functions run ONLY on the server and directly query Supabase
 * Use in Server Components and Server Actions
 */

import { createClient } from '@supabase/supabase-js'
import { cache } from 'react'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  }
)

export interface UserProfile {
  id: string
  first_name: string
  last_name: string
  email: string
  nickname: string | null
  current_education: string | null
  target_countries: string[] | null
  study_timeline: string | null
  preferred_course: string | null
  budget: string | null
  onboarding_completed: boolean
  created_at: string
  updated_at: string
}

/**
 * Get user profile by ID
 * Cached for performance
 */
export const getUserProfile = cache(async (userId: string) => {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('id', userId)
    .single()

  if (error || !data) {
    throw new Error('User profile not found')
  }

  return data as UserProfile
})
