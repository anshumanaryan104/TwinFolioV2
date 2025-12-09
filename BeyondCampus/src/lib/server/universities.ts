/**
 * Server-side University Data Fetchers
 * These functions run ONLY on the server and directly query Supabase
 * Use in Server Components and Server Actions
 */

import { createClient } from '@supabase/supabase-js'
import { cache } from 'react'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  }
)

export interface University {
  id: string
  name: string
  country: string
  city: string | null
  location: string | null
  world_ranking: number | null
  programs_offered: string[]
  tuition_fee_range: string | null
  acceptance_rate: number | null
  website: string | null
  logo_url: string | null
  description: string | null
  created_at: string
  updated_at: string
}

/**
 * Get all universities with filtering and sorting
 * Cached for performance
 */
export const getUniversities = cache(async (params?: {
  country?: string
  ranking_min?: number
  ranking_max?: number
  program_type?: string
  limit?: number
  offset?: number
  sort?: 'name' | 'ranking' | 'created_at'
}) => {
  const limit = params?.limit || 50
  const offset = params?.offset || 0
  const sort = params?.sort || 'ranking'

  let query = supabase
    .from('universities')
    .select('*', { count: 'exact' })

  // Apply filters
  if (params?.country) {
    query = query.eq('country', params.country)
  }

  if (params?.ranking_min) {
    query = query.gte('world_ranking', params.ranking_min)
  }

  if (params?.ranking_max) {
    query = query.lte('world_ranking', params.ranking_max)
  }

  if (params?.program_type) {
    query = query.contains('programs_offered', [params.program_type])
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

  const { data, error, count } = await query

  if (error) {
    console.error('Error fetching universities:', error)
    throw new Error('Failed to fetch universities')
  }

  return {
    universities: data as University[],
    pagination: {
      total: count || 0,
      limit,
      offset,
      hasMore: (count || 0) > offset + limit
    }
  }
})

/**
 * Get a specific university by ID
 */
export const getUniversityById = cache(async (id: string) => {
  const { data, error } = await supabase
    .from('universities')
    .select('*')
    .eq('id', id)
    .single()

  if (error || !data) {
    throw new Error('University not found')
  }

  return data as University
})

/**
 * Search universities
 */
export const searchUniversities = cache(async (params: {
  q: string
  country?: string
  limit?: number
  offset?: number
}) => {
  const limit = params.limit || 20
  const offset = params.offset || 0

  let query = supabase
    .from('universities')
    .select('*', { count: 'exact' })
    .or(`name.ilike.%${params.q}%,location.ilike.%${params.q}%,city.ilike.%${params.q}%`)
    .order('world_ranking', { ascending: true, nullsFirst: false })

  if (params.country) {
    query = query.eq('country', params.country)
  }

  query = query.range(offset, offset + limit - 1)

  const { data, error, count } = await query

  if (error) {
    console.error('Error searching universities:', error)
    throw new Error('Failed to search universities')
  }

  return {
    universities: data as University[],
    pagination: {
      total: count || 0,
      limit,
      offset,
      hasMore: (count || 0) > offset + limit
    },
    query: params.q
  }
})
