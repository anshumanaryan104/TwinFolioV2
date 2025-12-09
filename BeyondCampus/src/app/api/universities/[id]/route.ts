import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

/**
 * GET /api/universities/[id]
 * Get detailed information about a specific university
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params

    // Fetch university details
    const { data: university, error } = await supabase
      .from('universities')
      .select('*')
      .eq('id', id)
      .single()

    if (error || !university) {
      return NextResponse.json({
        success: false,
        error: 'University not found'
      }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      university
    })
  } catch (error) {
    console.error('Error in GET /api/universities/[id]:', error)
    return NextResponse.json({
      success: false,
      error: 'Internal server error'
    }, { status: 500 })
  }
}
