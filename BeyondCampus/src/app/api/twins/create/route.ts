import { NextRequest, NextResponse } from 'next/server'
import { database } from '@/lib/database'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '../../auth/[...nextauth]/route'

export async function POST(request: NextRequest) {
  try {
    // Get session from NextAuth
    const session = await getServerSession(authOptions)
    
    if (!session || !session.user) {
      return NextResponse.json({ 
        success: false, 
        error: 'Authentication required' 
      }, { status: 401 })
    }

    const { twinName, tagline, personality, tone, links, customId } = await request.json()

    console.log('Creating twin with data:', { twinName, tagline, personality, tone, links, userId: session.user.id })

    // Create twin using database
    // Use user ID directly - it's already in UUID format from the database
    const twin = await database.createTwin({
      user_id: session.user.id, // Use user ID as-is (already UUID)
      user_name: session.user.name || session.user.email || 'User',
      twin_name: twinName,
      tagline,
      personality,
      tone,
      links: links || [],
      status: 'TRAINING' // Start in training mode
    }, customId)
    
    console.log('Twin created successfully:', twin)
    
    return NextResponse.json({ 
      success: true, 
      twin,
      trainingUrl: `/users/${session.user.id}/train?twinId=${twin.id}`
    })
    
  } catch (error) {
    console.error('Error creating twin:', error)
    return NextResponse.json({ 
      success: false, 
      error: 'Failed to create twin' 
    }, { status: 500 })
  }
}

// GET endpoint to retrieve twins for debugging
export async function GET() {
  try {
    const twins = await database.getAllTwins()
    return NextResponse.json({ twins })
  } catch (error) {
    return NextResponse.json({ twins: [], error: 'Failed to fetch twins' })
  }
}