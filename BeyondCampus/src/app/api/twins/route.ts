import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

/**
 * GET /api/twins
 * List all published twins (public endpoint for explore page)
 * Query params:
 *   - limit: number (default: 20)
 *   - offset: number (default: 0)
 *   - search: string (optional - search by twin_name or tagline)
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const limit = parseInt(searchParams.get('limit') || '20')
    const offset = parseInt(searchParams.get('offset') || '0')
    const search = searchParams.get('search')

    let query = supabase
      .from('twins')
      .select('*', { count: 'exact' })
      .eq('status', 'PUBLISHED')
      .order('published_at', { ascending: false })

    // Add search filter if provided
    if (search) {
      query = query.or(`twin_name.ilike.%${search}%,tagline.ilike.%${search}%`)
    }

    // Add pagination
    query = query.range(offset, offset + limit - 1)

    const { data: twins, error, count } = await query

    if (error) {
      console.error('Error fetching twins:', error)
      return NextResponse.json({
        success: false,
        error: 'Failed to fetch twins'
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
    console.error('Error in GET /api/twins:', error)
    return NextResponse.json({
      success: false,
      error: 'Internal server error'
    }, { status: 500 })
  }
}
