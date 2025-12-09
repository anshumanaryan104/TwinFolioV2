import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

/**
 * PUT /api/user/profile/edit
 * Update user profile information
 * Body: {
 *   first_name?: string
 *   last_name?: string
 *   nickname?: string
 *   email?: string
 *   current_education?: string
 *   target_countries?: string[]
 *   study_timeline?: string
 *   preferred_course?: string
 *   budget?: string
 * }
 */
export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({
        success: false,
        error: 'Authentication required'
      }, { status: 401 })
    }

    const updates = await request.json()

    // Define allowed fields for update
    const allowedFields = [
      'first_name',
      'last_name',
      'nickname',
      'email',
      'current_education',
      'target_countries',
      'study_timeline',
      'preferred_course',
      'budget'
    ]

    // Filter updates to only include allowed fields
    const filteredUpdates: any = {}
    allowedFields.forEach(field => {
      if (updates[field] !== undefined) {
        filteredUpdates[field] = updates[field]
      }
    })

    // Ensure we have something to update
    if (Object.keys(filteredUpdates).length === 0) {
      return NextResponse.json({
        success: false,
        error: 'No valid fields provided for update'
      }, { status: 400 })
    }

    // Add updated_at timestamp
    filteredUpdates.updated_at = new Date().toISOString()

    // Update user profile
    const { data: updatedProfile, error } = await supabase
      .from('users')
      .update(filteredUpdates)
      .eq('id', session.user.id)
      .select()
      .single()

    if (error) {
      console.error('Error updating profile:', error)
      return NextResponse.json({
        success: false,
        error: 'Failed to update profile'
      }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      user: updatedProfile
    })
  } catch (error) {
    console.error('Error in PUT /api/user/profile/edit:', error)
    return NextResponse.json({
      success: false,
      error: 'Internal server error'
    }, { status: 500 })
  }
}
