/**
 * Server Actions for Twin Mutations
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

/**
 * Update a twin
 */
export async function updateTwinAction(
  twinId: string,
  updates: {
    twin_name?: string
    tagline?: string
    personality?: string
    tone?: string
    links?: any[]
    status?: 'TRAINING' | 'PUBLISHED'
    public_url?: string
  }
): Promise<ActionResult> {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return { success: false, error: 'Authentication required' }
    }

    // Verify ownership
    const { data: existingTwin, error: fetchError } = await supabase
      .from('twins')
      .select('user_id, status')
      .eq('id', twinId)
      .single()

    if (fetchError || !existingTwin) {
      return { success: false, error: 'Twin not found' }
    }

    if (existingTwin.user_id !== session.user.id) {
      return { success: false, error: 'Unauthorized' }
    }

    // Prepare update data
    const updateData: any = { ...updates }

    // If status is being changed to PUBLISHED, set published_at
    if (updateData.status === 'PUBLISHED' && existingTwin.status !== 'PUBLISHED') {
      updateData.published_at = new Date().toISOString()
    }

    // Update twin
    const { data: updatedTwin, error: updateError } = await supabase
      .from('twins')
      .update(updateData)
      .eq('id', twinId)
      .select()
      .single()

    if (updateError) {
      console.error('Error updating twin:', updateError)
      return { success: false, error: 'Failed to update twin' }
    }

    // Revalidate relevant paths
    revalidatePath('/explore')
    revalidatePath('/explore/my-twin')
    revalidatePath(`/twins/${twinId}`)

    return { success: true, data: updatedTwin }
  } catch (error) {
    console.error('Error in updateTwinAction:', error)
    return { success: false, error: 'Internal server error' }
  }
}

/**
 * Delete a twin
 */
export async function deleteTwinAction(twinId: string): Promise<ActionResult> {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return { success: false, error: 'Authentication required' }
    }

    // Verify ownership
    const { data: existingTwin, error: fetchError } = await supabase
      .from('twins')
      .select('user_id')
      .eq('id', twinId)
      .single()

    if (fetchError || !existingTwin) {
      return { success: false, error: 'Twin not found' }
    }

    if (existingTwin.user_id !== session.user.id) {
      return { success: false, error: 'Unauthorized' }
    }

    // Delete twin
    const { error: deleteError } = await supabase
      .from('twins')
      .delete()
      .eq('id', twinId)

    if (deleteError) {
      console.error('Error deleting twin:', deleteError)
      return { success: false, error: 'Failed to delete twin' }
    }

    // Revalidate relevant paths
    revalidatePath('/explore')
    revalidatePath('/explore/my-twin')

    return { success: true }
  } catch (error) {
    console.error('Error in deleteTwinAction:', error)
    return { success: false, error: 'Internal server error' }
  }
}

/**
 * Publish a twin (change status to PUBLISHED)
 */
export async function publishTwinAction(twinId: string): Promise<ActionResult> {
  return updateTwinAction(twinId, { status: 'PUBLISHED' })
}

/**
 * Unpublish a twin (change status to TRAINING)
 */
export async function unpublishTwinAction(twinId: string): Promise<ActionResult> {
  return updateTwinAction(twinId, { status: 'TRAINING' })
}
