/**
 * Server Actions for Profile Mutations
 * These actions run on the server and can be called from Client Components
 */

'use server'

import { createClient } from '@supabase/supabase-js'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { revalidatePath } from 'next/cache'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

interface ActionResult<T = any> {
  success: boolean
  data?: T
  error?: string
}

export interface ProfileUpdateData {
  first_name?: string
  last_name?: string
  nickname?: string
  email?: string
  current_education?: string
  target_countries?: string[]
  study_timeline?: string
  preferred_course?: string
  budget?: string
}

/**
 * Update user profile
 */
export async function updateProfileAction(updates: ProfileUpdateData): Promise<ActionResult> {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return { success: false, error: 'Authentication required' }
    }

    // Add updated_at timestamp
    const updateData = {
      ...updates,
      updated_at: new Date().toISOString()
    }

    // Update profile
    const { data: updatedProfile, error } = await supabase
      .from('users')
      .update(updateData)
      .eq('id', session.user.id)
      .select()
      .single()

    if (error) {
      console.error('Error updating profile:', error)
      return { success: false, error: 'Failed to update profile' }
    }

    // Revalidate profile page
    revalidatePath('/profile')

    return { success: true, data: updatedProfile }
  } catch (error) {
    console.error('Error in updateProfileAction:', error)
    return { success: false, error: 'Internal server error' }
  }
}
