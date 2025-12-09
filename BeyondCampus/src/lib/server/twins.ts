/**
 * Server-side Twin Data Fetchers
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

export interface Twin {
  id: string
  user_id: string
  user_name: string
  twin_name: string
  tagline: string | null
  personality: string | null
  tone: string | null
  links: any[]
  status: 'TRAINING' | 'PUBLISHED'
  public_url: string | null
  created_at: string
  published_at: string | null
}

export interface TwinSession {
  id: string
  twin_id: string
  user_id: string | null
  type: 'trainer' | 'chat'
  notebook_id: string | null
  chapter_id: string | null
  thread_id: string | null
  status: 'ACTIVE' | 'COMPLETED' | 'ERROR'
  metadata: any
  created_at: string
  ended_at: string | null
}

/**
 * Get all published twins with pagination
 * Cached for performance (React cache for request deduplication)
 */
export const getPublishedTwins = cache(async (params?: {
  limit?: number
  offset?: number
  search?: string
}) => {
  const limit = params?.limit || 20
  const offset = params?.offset || 0

  let query = supabase
    .from('twins')
    .select('*', { count: 'exact' })
    .eq('status', 'PUBLISHED')
    .order('published_at', { ascending: false })

  if (params?.search) {
    query = query.or(`twin_name.ilike.%${params.search}%,tagline.ilike.%${params.search}%`)
  }

  query = query.range(offset, offset + limit - 1)

  const { data, error, count } = await query

  if (error) {
    console.error('Error fetching published twins:', error)
    throw new Error('Failed to fetch published twins')
  }

  return {
    twins: data as Twin[],
    pagination: {
      total: count || 0,
      limit,
      offset,
      hasMore: (count || 0) > offset + limit
    }
  }
})

/**
 * Get a specific twin by ID
 */
export const getTwinById = cache(async (twinId: string) => {
  const { data, error } = await supabase
    .from('twins')
    .select('*')
    .eq('id', twinId)
    .single()

  if (error || !data) {
    throw new Error('Twin not found')
  }

  return data as Twin
})

/**
 * Get user's twins (requires userId)
 */
export const getUserTwins = cache(async (userId: string, params?: {
  status?: 'TRAINING' | 'PUBLISHED'
  limit?: number
  offset?: number
}) => {
  const limit = params?.limit || 50
  const offset = params?.offset || 0

  let query = supabase
    .from('twins')
    .select('*', { count: 'exact' })
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  if (params?.status) {
    query = query.eq('status', params.status)
  }

  query = query.range(offset, offset + limit - 1)

  const { data, error, count } = await query

  if (error) {
    console.error('Error fetching user twins:', error)
    throw new Error('Failed to fetch user twins')
  }

  return {
    twins: data as Twin[],
    pagination: {
      total: count || 0,
      limit,
      offset,
      hasMore: (count || 0) > offset + limit
    }
  }
})

/**
 * Search twins
 */
export const searchTwins = cache(async (params: {
  q: string
  limit?: number
  offset?: number
}) => {
  const limit = params.limit || 20
  const offset = params.offset || 0

  const { data, error, count } = await supabase
    .from('twins')
    .select('*', { count: 'exact' })
    .eq('status', 'PUBLISHED')
    .or(`twin_name.ilike.%${params.q}%,tagline.ilike.%${params.q}%,personality.ilike.%${params.q}%,tone.ilike.%${params.q}%,user_name.ilike.%${params.q}%`)
    .order('published_at', { ascending: false })
    .range(offset, offset + limit - 1)

  if (error) {
    console.error('Error searching twins:', error)
    throw new Error('Failed to search twins')
  }

  return {
    twins: data as Twin[],
    pagination: {
      total: count || 0,
      limit,
      offset,
      hasMore: (count || 0) > offset + limit
    },
    query: params.q
  }
})

/**
 * Get twin sessions (requires authentication)
 */
export async function getTwinSessions(twinId: string, userId: string) {
  // Verify ownership
  const { data: twin } = await supabase
    .from('twins')
    .select('user_id')
    .eq('id', twinId)
    .single()

  if (!twin || twin.user_id !== userId) {
    throw new Error('Unauthorized')
  }

  const { data, error } = await supabase
    .from('twin_sessions')
    .select('*')
    .eq('twin_id', twinId)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching twin sessions:', error)
    throw new Error('Failed to fetch twin sessions')
  }

  return data as TwinSession[]
}
