import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

/**
 * GET /api/user/twins
 * Get all twins created by the authenticated user
 * Query params:
 *   - status: 'TRAINING' | 'PUBLISHED' (optional filter)
 *   - limit: number (default: 50)
 *   - offset: number (default: 0)
 */
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({
        success: false,
        error: 'Authentication required'
      }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status') as 'TRAINING' | 'PUBLISHED' | null
    const limit = parseInt(searchParams.get('limit') || '50')
    const offset = parseInt(searchParams.get('offset') || '0')

    let query = supabase
      .from('twins')
      .select('*', { count: 'exact' })
      .eq('user_id', session.user.id)
      .order('created_at', { ascending: false })

    // Add status filter if provided
    if (status && ['TRAINING', 'PUBLISHED'].includes(status)) {
      query = query.eq('status', status)
    }

    // Add pagination
    query = query.range(offset, offset + limit - 1)

    const { data: twins, error, count } = await query

    if (error) {
      console.error('Error fetching user twins:', error)
      return NextResponse.json({
        success: false,
        error: 'Failed to fetch your twins'
      }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      twins: twins || [],
      pagination: {
        total: count || 0,
        limit,
        offset,
        hasMore: (count || 0) > offset + limit
      }
    })
  } catch (error) {
    console.error('Error in GET /api/user/twins:', error)
    return NextResponse.json({
      success: false,
      error: 'Internal server error'
    }, { status: 500 })
  }
}
