import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

/**
 * GET /api/search/universities
 * Search universities by name, location, or programs
 * Query params:
 *   - q: string (required - search query)
 *   - country: string (optional - filter by country)
 *   - limit: number (default: 20)
 *   - offset: number (default: 0)
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const query = searchParams.get('q')
    const country = searchParams.get('country')
    const limit = parseInt(searchParams.get('limit') || '20')
    const offset = parseInt(searchParams.get('offset') || '0')

    if (!query || query.trim().length === 0) {
      return NextResponse.json({
        success: false,
        error: 'Search query (q) is required'
      }, { status: 400 })
    }

    let dbQuery = supabase
      .from('universities')
      .select('*', { count: 'exact' })
      .or(`name.ilike.%${query}%,location.ilike.%${query}%,city.ilike.%${query}%`)
      .order('world_ranking', { ascending: true, nullsFirst: false })

    // Add country filter if provided
    if (country) {
      dbQuery = dbQuery.eq('country', country)
    }

    // Apply pagination
    dbQuery = dbQuery.range(offset, offset + limit - 1)

    const { data: universities, error, count } = await dbQuery

    if (error) {
      console.error('Error searching universities:', error)
      return NextResponse.json({
        success: false,
        error: 'Failed to search universities'
      }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      query,
      universities: universities || [],
      pagination: {
        total: count || 0,
        limit,
        offset,
        hasMore: (count || 0) > offset + limit
      }
    })
  } catch (error) {
    console.error('Error in GET /api/search/universities:', error)
    return NextResponse.json({
      success: false,
      error: 'Internal server error'
    }, { status: 500 })
  }
}
