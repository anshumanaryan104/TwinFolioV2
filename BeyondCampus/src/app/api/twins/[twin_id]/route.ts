import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

/**
 * GET /api/twins/[twin_id]
 * Get a specific twin by ID
 * Public for published twins, authenticated for owner's twins
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { twin_id: string } }
) {
  try {
    const { twin_id } = params

    // Fetch twin
    const { data: twin, error } = await supabase
      .from('twins')
      .select('*')
      .eq('id', twin_id)
      .single()

    if (error || !twin) {
      return NextResponse.json({
        success: false,
        error: 'Twin not found'
      }, { status: 404 })
    }

    // If twin is published, anyone can view it
    if (twin.status === 'PUBLISHED') {
      return NextResponse.json({
        success: true,
        twin
      })
    }

    // If twin is in training, only owner can view it
    const session = await getServerSession(authOptions)
    if (!session?.user?.id || twin.user_id !== session.user.id) {
      return NextResponse.json({
        success: false,
        error: 'Unauthorized access to this twin'
      }, { status: 403 })
    }

    return NextResponse.json({
      success: true,
      twin
    })
  } catch (error) {
    console.error('Error in GET /api/twins/[twin_id]:', error)
    return NextResponse.json({
      success: false,
      error: 'Internal server error'
    }, { status: 500 })
  }
}

/**
 * PUT /api/twins/[twin_id]
 * Update a twin (only owner can update)
 * Body: { twin_name?, tagline?, personality?, tone?, links?, status? }
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: { twin_id: string } }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({
        success: false,
        error: 'Authentication required'
      }, { status: 401 })
    }

    const { twin_id } = params
    const updates = await request.json()

    // Verify ownership
    const { data: existingTwin, error: fetchError } = await supabase
      .from('twins')
      .select('user_id')
      .eq('id', twin_id)
      .single()

    if (fetchError || !existingTwin) {
      return NextResponse.json({
        success: false,
        error: 'Twin not found'
      }, { status: 404 })
    }

    if (existingTwin.user_id !== session.user.id) {
      return NextResponse.json({
        success: false,
        error: 'You do not have permission to update this twin'
      }, { status: 403 })
    }

    // Prepare allowed fields for update
    const allowedFields = ['twin_name', 'tagline', 'personality', 'tone', 'links', 'status', 'public_url']
    const updateData: any = {}

    allowedFields.forEach(field => {
      if (updates[field] !== undefined) {
        updateData[field] = updates[field]
      }
    })

    // If status is being changed to PUBLISHED, set published_at
    if (updateData.status === 'PUBLISHED' && existingTwin.status !== 'PUBLISHED') {
      updateData.published_at = new Date().toISOString()
    }

    // Update twin
    const { data: updatedTwin, error: updateError } = await supabase
      .from('twins')
      .update(updateData)
      .eq('id', twin_id)
      .select()
      .single()

    if (updateError) {
      console.error('Error updating twin:', updateError)
      return NextResponse.json({
        success: false,
        error: 'Failed to update twin'
      }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      twin: updatedTwin
    })
  } catch (error) {
    console.error('Error in PUT /api/twins/[twin_id]:', error)
    return NextResponse.json({
      success: false,
      error: 'Internal server error'
    }, { status: 500 })
  }
}

/**
 * DELETE /api/twins/[twin_id]
 * Delete a twin (only owner can delete)
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: { twin_id: string } }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({
        success: false,
        error: 'Authentication required'
      }, { status: 401 })
    }

    const { twin_id } = params

    // Verify ownership
    const { data: existingTwin, error: fetchError } = await supabase
      .from('twins')
      .select('user_id')
      .eq('id', twin_id)
      .single()

    if (fetchError || !existingTwin) {
      return NextResponse.json({
        success: false,
        error: 'Twin not found'
      }, { status: 404 })
    }

    if (existingTwin.user_id !== session.user.id) {
      return NextResponse.json({
        success: false,
        error: 'You do not have permission to delete this twin'
      }, { status: 403 })
    }

    // Delete twin (cascade will handle related sessions and memories)
    const { error: deleteError } = await supabase
      .from('twins')
      .delete()
      .eq('id', twin_id)

    if (deleteError) {
      console.error('Error deleting twin:', deleteError)
      return NextResponse.json({
        success: false,
        error: 'Failed to delete twin'
      }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      message: 'Twin deleted successfully'
    })
  } catch (error) {
    console.error('Error in DELETE /api/twins/[twin_id]:', error)
    return NextResponse.json({
      success: false,
      error: 'Internal server error'
    }, { status: 500 })
  }
}
