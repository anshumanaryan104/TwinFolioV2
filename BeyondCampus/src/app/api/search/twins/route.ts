import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

/**
 * GET /api/search/twins
 * Search published twins by name, tagline, personality, or tone
 * Query params:
 *   - q: string (required - search query)
 *   - limit: number (default: 20)
 *   - offset: number (default: 0)
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const query = searchParams.get('q')
    const limit = parseInt(searchParams.get('limit') || '20')
    const offset = parseInt(searchParams.get('offset') || '0')

    if (!query || query.trim().length === 0) {
      return NextResponse.json({
        success: false,
        error: 'Search query (q) is required'
      }, { status: 400 })
    }

    // Search in multiple fields for published twins only
    const { data: twins, error, count } = await supabase
      .from('twins')
      .select('*', { count: 'exact' })
      .eq('status', 'PUBLISHED')
      .or(`twin_name.ilike.%${query}%,tagline.ilike.%${query}%,personality.ilike.%${query}%,tone.ilike.%${query}%,user_name.ilike.%${query}%`)
      .order('published_at', { ascending: false })
      .range(offset, offset + limit - 1)

    if (error) {
      console.error('Error searching twins:', error)
      return NextResponse.json({
        success: false,
        error: 'Failed to search twins'
      }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      query,
      twins: twins || [],
      pagination: {
        total: count || 0,
        limit,
        offset,
        hasMore: (count || 0) > offset + limit
      }
    })
  } catch (error) {
    console.error('Error in GET /api/search/twins:', error)
    return NextResponse.json({
      success: false,
      error: 'Internal server error'
    }, { status: 500 })
  }
}
