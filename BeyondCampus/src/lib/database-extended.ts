// ============================================================================
// BeyondCampus Extended Database Operations
// Complete query functions for all tables
// ============================================================================
// This file extends the base database.ts with operations for all new tables
// Import: import { databaseExtended } from '@/lib/database-extended'
// ============================================================================

import { getSupabaseService } from './server/supabase-admin'
import type {
  // Import all types from database.ts
  User, UserInsert, UserUpdate,
  Twin, TwinInsert, TwinUpdate,
  Application, ApplicationInsert, ApplicationUpdate,
  University,
  Document, DocumentInsert, DocumentUpdate,
  Achievement, AchievementInsert,
  Experience, ExperienceInsert,
  Education, EducationInsert,
  Skill, SkillInsert,
  Link, LinkInsert,
  RoadmapPhase, RoadmapPhaseInsert,
  Milestone, MilestoneInsert,
  Task, TaskInsert, TaskUpdate,
  Person,
  Connection,
  TwinSession,
  TwinMemory,
  ApplicationRequirement,
  DocumentShare,
  UserPreferences,
  PaginatedResponse
} from '@/types/database'

const supabase = getSupabaseService()

// ============================================================================
// APPLICATIONS
// ============================================================================

export const applications = {
  async create(data: ApplicationInsert): Promise<Application> {
    const { data: application, error } = await supabase
      .from('applications')
      .insert(data)
      .select()
      .single()

    if (error) throw new Error(`Failed to create application: ${error.message}`)
    return application
  },

  async get(id: string): Promise<Application | null> {
    const { data, error } = await supabase
      .from('applications')
      .select()
      .eq('id', id)
      .single()

    if (error) return null
    return data
  },

  async getByUser(userId: string): Promise<Application[]> {
    const { data, error } = await supabase
      .from('applications')
      .select()
      .eq('user_id', userId)
      .order('deadline', { ascending: true })

    if (error) return []
    return data || []
  },

  async update(id: string, updates: ApplicationUpdate): Promise<Application> {
    const { data, error } = await supabase
      .from('applications')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (error) throw new Error(`Failed to update application: ${error.message}`)
    return data
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('applications')
      .delete()
      .eq('id', id)

    if (error) throw new Error(`Failed to delete application: ${error.message}`)
  },

  async getWithUniversity(id: string) {
    const { data, error } = await supabase
      .from('applications')
      .select(`
        *,
        university:universities(*)
      `)
      .eq('id', id)
      .single()

    if (error) throw new Error(`Failed to fetch application: ${error.message}`)
    return data
  },

  async getUpcomingDeadlines(userId: string, days: number = 30) {
    const futureDate = new Date()
    futureDate.setDate(futureDate.getDate() + days)

    const { data, error } = await supabase
      .from('applications')
      .select(`*, university:universities(name, logo_url)`)
      .eq('user_id', userId)
      .lte('deadline', futureDate.toISOString().split('T')[0])
      .in('status', ['planning', 'in_progress'])
      .order('deadline', { ascending: true })

    if (error) return []
    return data || []
  }
}

// ============================================================================
// UNIVERSITIES
// ============================================================================

export const universities = {
  async getAll(limit: number = 50): Promise<University[]> {
    const { data, error } = await supabase
      .from('universities')
      .select()
      .order('world_ranking', { ascending: true, nullsFirst: false })
      .limit(limit)

    if (error) return []
    return data || []
  },

  async get(id: string): Promise<University | null> {
    const { data, error } = await supabase
      .from('universities')
      .select()
      .eq('id', id)
      .single()

    if (error) return null
    return data
  },

  async search(query: string, filters?: { country?: string }): Promise<University[]> {
    let queryBuilder = supabase
      .from('universities')
      .select()
      .or(`name.ilike.%${query}%,short_name.ilike.%${query}%`)

    if (filters?.country) {
      queryBuilder = queryBuilder.eq('country', filters.country)
    }

    const { data, error } = await queryBuilder
      .order('world_ranking', { ascending: true, nullsFirst: false })
      .limit(20)

    if (error) return []
    return data || []
  },

  async getByCountry(country: string): Promise<University[]> {
    const { data, error } = await supabase
      .from('universities')
      .select()
      .eq('country', country)
      .order('world_ranking', { ascending: true, nullsFirst: false})

    if (error) return []
    return data || []
  }
}

// ============================================================================
// DOCUMENTS
// ============================================================================

export const documents = {
  async create(data: DocumentInsert): Promise<Document> {
    const { data: document, error } = await supabase
      .from('documents')
      .insert(data)
      .select()
      .single()

    if (error) throw new Error(`Failed to create document: ${error.message}`)
    return document
  },

  async get(id: string): Promise<Document | null> {
    const { data, error } = await supabase
      .from('documents')
      .select()
      .eq('id', id)
      .single()

    if (error) return null
    return data
  },

  async getByUser(userId: string): Promise<Document[]> {
    const { data, error } = await supabase
      .from('documents')
      .select()
      .eq('user_id', userId)
      .order('created_at', { ascending: false })

    if (error) return []
    return data || []
  },

  async getByType(userId: string, type: string): Promise<Document[]> {
    const { data, error } = await supabase
      .from('documents')
      .select()
      .eq('user_id', userId)
      .eq('type', type)
      .order('created_at', { ascending: false })

    if (error) return []
    return data || []
  },

  async update(id: string, updates: DocumentUpdate): Promise<Document> {
    const { data, error } = await supabase
      .from('documents')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (error) throw new Error(`Failed to update document: ${error.message}`)
    return data
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('documents')
      .delete()
      .eq('id', id)

    if (error) throw new Error(`Failed to delete document: ${error.message}`)
  }
}

// ============================================================================
// PORTFOLIO (Achievements, Experiences, Education, Skills, Links)
// ============================================================================

export const achievements = {
  async create(data: AchievementInsert): Promise<Achievement> {
    const { data: achievement, error } = await supabase
      .from('achievements')
      .insert(data)
      .select()
      .single()

    if (error) throw new Error(`Failed to create achievement: ${error.message}`)
    return achievement
  },

  async getByUser(userId: string): Promise<Achievement[]> {
    const { data, error } = await supabase
      .from('achievements')
      .select()
      .eq('user_id', userId)
      .order('date', { ascending: false })

    if (error) return []
    return data || []
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('achievements')
      .delete()
      .eq('id', id)

    if (error) throw new Error(`Failed to delete achievement: ${error.message}`)
  }
}

export const experiences = {
  async create(data: ExperienceInsert): Promise<Experience> {
    const { data: experience, error } = await supabase
      .from('experiences')
      .insert(data)
      .select()
      .single()

    if (error) throw new Error(`Failed to create experience: ${error.message}`)
    return experience
  },

  async getByUser(userId: string): Promise<Experience[]> {
    const { data, error } = await supabase
      .from('experiences')
      .select()
      .eq('user_id', userId)
      .order('start_date', { ascending: false })

    if (error) return []
    return data || []
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('experiences')
      .delete()
      .eq('id', id)

    if (error) throw new Error(`Failed to delete experience: ${error.message}`)
  }
}

export const education = {
  async create(data: EducationInsert): Promise<Education> {
    const { data: edu, error } = await supabase
      .from('education')
      .insert(data)
      .select()
      .single()

    if (error) throw new Error(`Failed to create education: ${error.message}`)
    return edu
  },

  async getByUser(userId: string): Promise<Education[]> {
    const { data, error } = await supabase
      .from('education')
      .select()
      .eq('user_id', userId)
      .order('start_date', { ascending: false })

    if (error) return []
    return data || []
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('education')
      .delete()
      .eq('id', id)

    if (error) throw new Error(`Failed to delete education: ${error.message}`)
  }
}

export const skills = {
  async create(data: SkillInsert): Promise<Skill> {
    const { data: skill, error } = await supabase
      .from('skills')
      .insert(data)
      .select()
      .single()

    if (error) throw new Error(`Failed to create skill: ${error.message}`)
    return skill
  },

  async getByUser(userId: string): Promise<Skill[]> {
    const { data, error } = await supabase
      .from('skills')
      .select()
      .eq('user_id', userId)
      .order('is_featured', { ascending: false })

    if (error) return []
    return data || []
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('skills')
      .delete()
      .eq('id', id)

    if (error) throw new Error(`Failed to delete skill: ${error.message}`)
  }
}

export const links = {
  async create(data: LinkInsert): Promise<Link> {
    const { data: link, error } = await supabase
      .from('links')
      .insert(data)
      .select()
      .single()

    if (error) throw new Error(`Failed to create link: ${error.message}`)
    return link
  },

  async getByUser(userId: string): Promise<Link[]> {
    const { data, error } = await supabase
      .from('links')
      .select()
      .eq('user_id', userId)
      .order('display_order', { ascending: true })

    if (error) return []
    return data || []
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('links')
      .delete()
      .eq('id', id)

    if (error) throw new Error(`Failed to delete link: ${error.message}`)
  }
}

// ============================================================================
// ROADMAP & TASKS
// ============================================================================

export const roadmap = {
  async createPhase(data: RoadmapPhaseInsert): Promise<RoadmapPhase> {
    const { data: phase, error } = await supabase
      .from('roadmap_phases')
      .insert(data)
      .select()
      .single()

    if (error) throw new Error(`Failed to create phase: ${error.message}`)
    return phase
  },

  async getPhases(userId: string): Promise<RoadmapPhase[]> {
    const { data, error } = await supabase
      .from('roadmap_phases')
      .select()
      .eq('user_id', userId)
      .order('phase_number', { ascending: true })

    if (error) return []
    return data || []
  },

  async createMilestone(data: MilestoneInsert): Promise<Milestone> {
    const { data: milestone, error } = await supabase
      .from('milestones')
      .insert(data)
      .select()
      .single()

    if (error) throw new Error(`Failed to create milestone: ${error.message}`)
    return milestone
  },

  async getMilestones(phaseId: string): Promise<Milestone[]> {
    const { data, error } = await supabase
      .from('milestones')
      .select()
      .eq('roadmap_phase_id', phaseId)
      .order('display_order', { ascending: true })

    if (error) return []
    return data || []
  }
}

export const tasks = {
  async create(data: TaskInsert): Promise<Task> {
    const { data: task, error } = await supabase
      .from('tasks')
      .insert(data)
      .select()
      .single()

    if (error) throw new Error(`Failed to create task: ${error.message}`)
    return task
  },

  async get(id: string): Promise<Task | null> {
    const { data, error } = await supabase
      .from('tasks')
      .select()
      .eq('id', id)
      .single()

    if (error) return null
    return data
  },

  async getByUser(userId: string): Promise<Task[]> {
    const { data, error } = await supabase
      .from('tasks')
      .select()
      .eq('user_id', userId)
      .order('due_date', { ascending: true, nullsFirst: false })

    if (error) return []
    return data || []
  },

  async getByStatus(userId: string, status: string): Promise<Task[]> {
    const { data, error } = await supabase
      .from('tasks')
      .select()
      .eq('user_id', userId)
      .eq('status', status)
      .order('priority', { ascending: false })

    if (error) return []
    return data || []
  },

  async update(id: string, updates: TaskUpdate): Promise<Task> {
    const { data, error } = await supabase
      .from('tasks')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (error) throw new Error(`Failed to update task: ${error.message}`)
    return data
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('tasks')
      .delete()
      .eq('id', id)

    if (error) throw new Error(`Failed to delete task: ${error.message}`)
  },

  async getOverdue(userId: string): Promise<Task[]> {
    const today = new Date().toISOString().split('T')[0]

    const { data, error } = await supabase
      .from('tasks')
      .select()
      .eq('user_id', userId)
      .lt('due_date', today)
      .neq('status', 'completed')
      .order('due_date', { ascending: true })

    if (error) return []
    return data || []
  }
}

// ============================================================================
// NETWORKING (People & Connections)
// ============================================================================

export const people = {
  async getAll(limit: number = 50): Promise<Person[]> {
    const { data, error } = await supabase
      .from('people')
      .select()
      .eq('available_for_chat', true)
      .order('verified', { ascending: false })
      .order('rating', { ascending: false, nullsFirst: false })
      .limit(limit)

    if (error) return []
    return data || []
  },

  async get(id: string): Promise<Person | null> {
    const { data, error } = await supabase
      .from('people')
      .select()
      .eq('id', id)
      .single()

    if (error) return null
    return data
  },

  async search(query: string, category?: string): Promise<Person[]> {
    let queryBuilder = supabase
      .from('people')
      .select()
      .or(`name.ilike.%${query}%,role.ilike.%${query}%,company.ilike.%${query}%`)

    if (category) {
      queryBuilder = queryBuilder.eq('category', category)
    }

    const { data, error } = await queryBuilder
      .limit(20)

    if (error) return []
    return data || []
  }
}

export const connections = {
  async create(userId: string, personId: string): Promise<Connection> {
    const { data, error } = await supabase
      .from('connections')
      .insert({
        user_id: userId,
        person_id: personId,
        status: 'pending'
      })
      .select()
      .single()

    if (error) throw new Error(`Failed to create connection: ${error.message}`)
    return data
  },

  async getByUser(userId: string): Promise<Connection[]> {
    const { data, error } = await supabase
      .from('connections')
      .select(`
        *,
        person:people(*)
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false })

    if (error) return []
    return data || []
  },

  async updateStatus(id: string, status: string): Promise<Connection> {
    const { data, error } = await supabase
      .from('connections')
      .update({ status, accepted_at: status === 'accepted' ? new Date().toISOString() : null })
      .eq('id', id)
      .select()
      .single()

    if (error) throw new Error(`Failed to update connection: ${error.message}`)
    return data
  }
}

// ============================================================================
// COMBINED EXPORT
// ============================================================================

export const databaseExtended = {
  applications,
  universities,
  documents,
  achievements,
  experiences,
  education,
  skills,
  links,
  roadmap,
  tasks,
  people,
  connections
}
