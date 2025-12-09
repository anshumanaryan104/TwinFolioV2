import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '../../auth/[...nextauth]/route'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session) {
      return NextResponse.json({
        message: 'Unauthorized'
      }, { status: 401 })
    }

    const {
      userName,
      currentEducation,
      targetCountries,
      studyTimeline,
      preferredCourse,
      budget
    } = await request.json()

    // Ensure targetCountries is always an array
    const countriesArray = Array.isArray(targetCountries)
      ? targetCountries
      : targetCountries
        ? [targetCountries]
        : []

    // First, check if user exists in the database
    const { data: existingUser } = await supabase
      .from('users')
      .select('id')
      .eq('id', session.user.id)
      .single()

    let updatedUser

    if (!existingUser) {
      // User doesn't exist in database, create them first
      // Parse the userName to extract first/last name if not already set
      const nameParts = (session.user.name || userName || '').split(' ')
      const firstName = nameParts[0] || userName || 'User'
      const lastName = nameParts.length > 1 ? nameParts.slice(1).join(' ') : ''

      const { data: newUser, error: insertError } = await supabase
        .from('users')
        .insert({
          id: session.user.id,
          email: session.user.email,
          first_name: firstName,
          last_name: lastName,
          nickname: userName,
          current_education: currentEducation,
          target_countries: countriesArray,
          study_timeline: studyTimeline,
          preferred_course: preferredCourse,
          budget: budget || null,
          onboarding_completed: true
        })
        .select()
        .single()

      if (insertError) {
        throw insertError
      }
      updatedUser = newUser
    } else {
      // User exists, update their onboarding data
      const { data, error: updateError } = await supabase
        .from('users')
        .update({
          nickname: userName,
          current_education: currentEducation,
          target_countries: countriesArray,
          study_timeline: studyTimeline,
          preferred_course: preferredCourse,
          budget: budget || null,
          onboarding_completed: true
        })
        .eq('id', session.user.id)
        .select()
        .single()

      if (updateError) {
        throw updateError
      }
      updatedUser = data
    }

    return NextResponse.json({
      message: 'Onboarding data saved successfully',
      user: {
        id: updatedUser.id,
        email: updatedUser.email,
        nickname: updatedUser.nickname,
        onboarding_completed: updatedUser.onboarding_completed
      }
    })
  } catch (error) {
    console.error('Onboarding error:', error)
    return NextResponse.json({
      message: 'Failed to save onboarding data',
      error: process.env.NODE_ENV === 'development' ? (error as Error).message : undefined
    }, { status: 500 })
  }
}