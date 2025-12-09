import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

/**
 * GET /api/universities
 * List all universities with filtering and pagination
 * Query params:
 *   - country: string (optional - filter by country)
 *   - ranking_min: number (optional - minimum world ranking)
 *   - ranking_max: number (optional - maximum world ranking)
 *   - program_type: string (optional - filter by program type)
 *   - limit: number (default: 50)
 *   - offset: number (default: 0)
 *   - sort: 'name' | 'ranking' | 'created_at' (default: 'ranking')
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const country = searchParams.get('country')
    const ranking_min = searchParams.get('ranking_min')
    const ranking_max = searchParams.get('ranking_max')
    const program_type = searchParams.get('program_type')
    const limit = parseInt(searchParams.get('limit') || '50')
    const offset = parseInt(searchParams.get('offset') || '0')
    const sort = searchParams.get('sort') || 'ranking'

    let query = supabase
      .from('universities')
      .select('*', { count: 'exact' })

    // Apply filters
    if (country) {
      query = query.eq('country', country)
    }

    if (ranking_min) {
      query = query.gte('world_ranking', parseInt(ranking_min))
    }

    if (ranking_max) {
      query = query.lte('world_ranking', parseInt(ranking_max))
    }

    if (program_type) {
      // programs is now JSONB array, search within it
      query = query.contains('programs', [{ name: program_type }])
    }

    // Apply sorting
    switch (sort) {
      case 'name':
        query = query.order('name', { ascending: true })
        break
      case 'ranking':
        query = query.order('world_ranking', { ascending: true, nullsFirst: false })
        break
      case 'created_at':
        query = query.order('created_at', { ascending: false })
        break
      default:
        query = query.order('world_ranking', { ascending: true, nullsFirst: false })
    }

    // Apply pagination
    query = query.range(offset, offset + limit - 1)

    const { data: universities, error, count } = await query

    if (error) {
      console.error('Error fetching universities:', error)
      return NextResponse.json({
        success: false,
        error: 'Failed to fetch universities'
      }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      universities: universities || [],
      pagination: {
        total: count || 0,
        limit,
        offset,
        hasMore: (count || 0) > offset + limit
      }
    })
  } catch (error) {
    console.error('Error in GET /api/universities:', error)
    return NextResponse.json({
      success: false,
      error: 'Internal server error'
    }, { status: 500 })
  }
}
