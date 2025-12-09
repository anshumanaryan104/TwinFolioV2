// ============================================================================
// BeyondCampus Database TypeScript Types
// Auto-generated type definitions matching Supabase schema
// ============================================================================

// ============================================================================
// SECTION 1: CORE USER MANAGEMENT
// ============================================================================

export interface User {
  id: string; // UUID
  first_name: string;
  last_name: string;
  email: string;
  avatar_url?: string;
  phone?: string;
  bio?: string;
  location?: string;

  // Onboarding & Education
  onboarding_completed: boolean;
  nickname?: string;
  current_education?: string;
  target_countries: string[];
  study_timeline?: string;
  preferred_course?: string;
  budget?: string;

  // Timestamps
  created_at: string; // ISO 8601
  updated_at: string; // ISO 8601
}

export interface UserPreferences {
  id: string; // UUID
  user_id: string;

  // UI Preferences
  theme: 'dark' | 'light';
  language: string;
  timezone: string;

  // Notification Preferences
  email_notifications: boolean;
  push_notifications: boolean;
  deadline_reminders: boolean;
  weekly_digest: boolean;

  // Privacy Settings
  profile_visibility: 'public' | 'private' | 'connections';
  show_email: boolean;
  show_phone: boolean;

  // Metadata
  settings: Record<string, any>;
  created_at: string;
  updated_at: string;
}

// ============================================================================
// SECTION 2: AI TWINS & CONVERSATIONAL AI
// ============================================================================

export interface Twin {
  id: string; // UUID
  user_id: string;

  // Identity
  user_name: string;
  twin_name: string;
  tagline?: string;
  avatar_url?: string;

  // Personality Configuration
  personality?: string;
  tone?: string;
  custom_instructions?: string;

  // Links & Resources
  links: { title: string; url: string }[];

  // Status & Publishing
  status: 'TRAINING' | 'PUBLISHED' | 'ARCHIVED';
  public_url?: string;

  // Metadata
  training_progress: number; // 0-100
  total_conversations: number;
  total_messages: number;
  metadata: Record<string, any>;

  // Timestamps
  created_at: string;
  updated_at: string;
  published_at?: string;
  last_trained_at?: string;
}

export interface TwinSession {
  id: string; // UUID
  twin_id: string;
  user_id?: string; // Null for anonymous chats

  // Session Type
  type: 'trainer' | 'chat';

  // LangGraph Integration
  notebook_id?: string;
  chapter_id?: string;
  thread_id?: string;
  langgraph_thread_id?: string;
  langgraph_assistant_id?: string;

  // Session Status
  status: 'ACTIVE' | 'COMPLETED' | 'ERROR' | 'TIMEOUT';

  // Analytics
  message_count: number;
  duration_seconds?: number;
  avg_response_time_ms?: number;

  // Metadata
  metadata: Record<string, any>;
  error_details?: Record<string, any>;

  // Timestamps
  created_at: string;
  ended_at?: string;
}

export interface TwinMemory {
  id: string; // UUID
  twin_id: string;

  // Organization
  notebook_id: string;
  notebook_title: string;
  chapter_id?: string;
  chapter_title?: string;

  // Content
  content_type: 'conversation' | 'document' | 'instruction' | 'fact';
  content?: string;
  document_url?: string;

  // Statistics
  message_count: number;
  last_used_at?: string;
  usage_count: number;

  // Metadata
  metadata: Record<string, any>;
  created_at: string;
  updated_at: string;
}

// ============================================================================
// SECTION 3: UNIVERSITY APPLICATIONS
// ============================================================================

export interface University {
  id: string; // UUID

  // Basic Information
  name: string;
  short_name?: string;
  location: string;
  city?: string;
  country: string;

  // Branding
  logo_url?: string;
  banner_url?: string;
  website_url?: string;

  // Rankings & Reputation
  world_ranking?: number;
  country_ranking?: number;
  qs_ranking?: number;
  times_ranking?: number;

  // Financial
  tuition_min?: number;
  tuition_max?: number;
  currency: string;

  // Programs & Admission
  programs: any[]; // Array of program objects
  admission_rate?: number;
  application_fee?: number;

  // Requirements
  requirements: Record<string, any>;

  // Dates
  application_deadline?: string;
  intake_seasons: string[];

  // Additional Info
  description?: string;
  highlights: string[];
  student_count?: number;
  international_students_percent?: number;

  // Metadata
  metadata: Record<string, any>;
  created_at: string;
  updated_at: string;
}

export interface Application {
  id: string; // UUID
  user_id: string;
  university_id: string;

  // Program Details
  program: string;
  degree_level: string;
  specialization?: string;

  // Application Status
  status:
    | 'planning'
    | 'in_progress'
    | 'submitted'
    | 'under_review'
    | 'accepted'
    | 'rejected'
    | 'waitlisted'
    | 'deferred'
    | 'withdrawn';

  // Important Dates
  deadline: string; // ISO date
  submitted_date?: string;
  decision_date?: string;
  intake?: string;

  // Flags
  shortlisted: boolean;
  priority: 'high' | 'medium' | 'low';

  // Financial
  tuition_fee?: number;
  application_fee?: number;
  scholarship_applied: boolean;
  scholarship_amount?: number;

  // Documents & Requirements
  requirements_status: Record<string, string>;
  documents_complete: boolean;

  // Notes
  notes?: string;
  strengths?: string;
  weaknesses?: string;

  // Metadata
  metadata: Record<string, any>;
  created_at: string;
  updated_at: string;
}

export interface ApplicationRequirement {
  id: string; // UUID
  application_id: string;

  // Requirement Details
  requirement_type:
    | 'sop'
    | 'personal_statement'
    | 'lor'
    | 'resume'
    | 'transcript'
    | 'test_score'
    | 'portfolio'
    | 'writing_sample'
    | 'interview'
    | 'other';
  requirement_name: string;
  description?: string;

  // Status
  status: 'pending' | 'in_progress' | 'completed' | 'submitted' | 'waived';
  completed: boolean;

  // Associated Document
  document_id?: string;

  // Dates
  due_date?: string;
  completed_date?: string;

  // Metadata
  metadata: Record<string, any>;
  created_at: string;
  updated_at: string;
}

// ============================================================================
// SECTION 4: DOCUMENT MANAGEMENT
// ============================================================================

export interface Document {
  id: string; // UUID
  user_id: string;

  // File Information
  name: string;
  type:
    | 'sop'
    | 'resume'
    | 'cv'
    | 'transcript'
    | 'lor'
    | 'certificate'
    | 'test_score'
    | 'passport'
    | 'financial'
    | 'portfolio'
    | 'other';
  file_url: string;
  file_size?: number;
  file_format?: string;

  // Status
  status: 'pending' | 'draft' | 'completed' | 'verified' | 'expired';
  locked: boolean;

  // Organization
  folder: string;
  tags: string[];

  // Associations
  university_id?: string;
  application_id?: string;

  // Content
  description?: string;
  version: number;
  parent_document_id?: string;

  // Dates
  expiry_date?: string;

  // Metadata
  metadata: Record<string, any>;
  created_at: string;
  updated_at: string;
  last_accessed_at?: string;
}

export interface DocumentShare {
  id: string; // UUID
  document_id: string;
  shared_by: string;

  // Sharing Details
  shared_with_email?: string;
  shared_with_user_id?: string;
  share_type: 'view' | 'download' | 'edit';

  // Access Control
  access_code?: string;
  expires_at?: string;
  access_count: number;
  max_access_count?: number;

  // Status
  is_active: boolean;
  revoked_at?: string;

  // Metadata
  message?: string;
  metadata: Record<string, any>;
  created_at: string;
  last_accessed_at?: string;
}

// ============================================================================
// SECTION 5: PROFILE & PORTFOLIO
// ============================================================================

export interface Achievement {
  id: string; // UUID
  user_id: string;

  // Achievement Details
  title: string;
  description?: string;
  category: 'award' | 'certification' | 'competition' | 'publication' | 'recognition' | 'other';

  // Organization
  issuing_organization?: string;
  credential_id?: string;
  credential_url?: string;

  // Dates
  date: string;
  expiry_date?: string;

  // Display
  icon?: string;
  highlight: boolean;
  display_order?: number;

  // Metadata
  metadata: Record<string, any>;
  created_at: string;
  updated_at: string;
}

export interface Experience {
  id: string; // UUID
  user_id: string;

  // Job Details
  title: string;
  company: string;
  company_url?: string;
  location?: string;
  employment_type?: 'full_time' | 'part_time' | 'internship' | 'freelance' | 'contract' | 'volunteer';

  // Description
  description?: string;
  responsibilities: string[];
  achievements: string[];

  // Dates
  start_date: string;
  end_date?: string;
  is_current: boolean;

  // Skills Used
  skills: string[];

  // Display
  display_order?: number;

  // Metadata
  metadata: Record<string, any>;
  created_at: string;
  updated_at: string;
}

export interface Education {
  id: string; // UUID
  user_id: string;

  // Institution Details
  institution: string;
  institution_url?: string;
  location?: string;

  // Degree Details
  degree: string;
  field_of_study: string;
  specialization?: string;

  // Grades
  grade?: string;
  grade_scale?: string;

  // Dates
  start_date?: string;
  end_date?: string;
  is_current: boolean;

  // Additional Info
  description?: string;
  activities: string[];
  honors: string[];

  // Display
  display_order?: number;

  // Metadata
  metadata: Record<string, any>;
  created_at: string;
  updated_at: string;
}

export interface Skill {
  id: string; // UUID
  user_id: string;

  // Skill Details
  name: string;
  category: 'technical' | 'soft' | 'language' | 'tool' | 'framework' | 'other';
  level: 'beginner' | 'intermediate' | 'advanced' | 'expert';

  // Validation
  years_of_experience?: number;
  endorsed_count: number;

  // Display
  display_order?: number;
  is_featured: boolean;

  // Metadata
  metadata: Record<string, any>;
  created_at: string;
  updated_at: string;
}

export interface Link {
  id: string; // UUID
  user_id: string;

  // Link Details
  title: string;
  url: string;
  type: 'portfolio' | 'linkedin' | 'github' | 'twitter' | 'website' | 'blog' | 'youtube' | 'other';

  // Display
  icon?: string;
  display_order?: number;
  is_primary: boolean;

  // Metadata
  metadata: Record<string, any>;
  created_at: string;
  updated_at: string;
}

// ============================================================================
// SECTION 6: ROADMAP & TASK MANAGEMENT
// ============================================================================

export interface RoadmapPhase {
  id: string; // UUID
  user_id: string;

  // Phase Details
  phase_number: number;
  title: string;
  description?: string;

  // Timeline
  start_month?: string;
  duration_months?: number;
  target_completion_date?: string;

  // Status
  status: 'not_started' | 'in_progress' | 'completed' | 'blocked' | 'skipped';
  progress: number; // 0-100

  // Display
  color: string;
  icon?: string;
  display_order?: number;

  // Metadata
  metadata: Record<string, any>;
  created_at: string;
  updated_at: string;
  completed_at?: string;
}

export interface Milestone {
  id: string; // UUID
  user_id: string;
  roadmap_phase_id: string;

  // Milestone Details
  title: string;
  description?: string;

  // Status
  status: 'pending' | 'in_progress' | 'completed' | 'blocked' | 'cancelled';
  is_critical: boolean;

  // Dates
  target_date?: string;
  completed_date?: string;

  // Dependencies
  depends_on_milestone_id?: string;

  // Display
  display_order?: number;

  // Metadata
  metadata: Record<string, any>;
  created_at: string;
  updated_at: string;
}

export interface Task {
  id: string; // UUID
  user_id: string;

  // Associations
  milestone_id?: string;
  application_id?: string;

  // Task Details
  title: string;
  description?: string;
  category?: 'documents' | 'application' | 'test_prep' | 'financial' | 'visa' | 'research' | 'networking' | 'other';

  // Status & Priority
  status: 'backlog' | 'todo' | 'in_progress' | 'review' | 'completed' | 'cancelled';
  priority: 'low' | 'medium' | 'high' | 'urgent';

  // Dates
  due_date?: string;
  completed_date?: string;

  // Subtasks
  subtasks: { title: string; completed: boolean }[];

  // Assignment
  assigned_to_user_id?: string;

  // Display
  display_order?: number;
  tags: string[];

  // Metadata
  metadata: Record<string, any>;
  created_at: string;
  updated_at: string;
}

// ============================================================================
// SECTION 7: NETWORKING & CONNECTIONS
// ============================================================================

export interface Person {
  id: string; // UUID

  // Basic Information
  name: string;
  role: string;
  company?: string;
  location?: string;

  // Profile
  bio?: string;
  avatar_url?: string;
  category: 'mentor' | 'student' | 'counselor' | 'alumni' | 'professional' | 'other';

  // Professional Details
  industry?: string;
  expertise: string[];
  skills: string[];
  years_of_experience?: number;

  // University Connection
  university?: string;
  graduation_year?: number;
  degree?: string;

  // AI Twin Integration
  twin_id?: string;
  user_id?: string;

  // Verification & Reputation
  verified: boolean;
  rating?: number;
  review_count: number;
  connections_count: number;

  // Availability
  available_for_chat: boolean;
  available_for_mentoring: boolean;
  response_rate?: number;
  avg_response_time_hours?: number;

  // Contact
  email?: string;
  linkedin_url?: string;
  website_url?: string;

  // Metadata
  metadata: Record<string, any>;
  created_at: string;
  updated_at: string;
}

export interface Connection {
  id: string; // UUID
  user_id: string;
  person_id: string;

  // Connection Status
  status: 'pending' | 'accepted' | 'rejected' | 'blocked';

  // Connection Type
  connection_type?: 'mentor' | 'peer' | 'counselor' | 'alumni' | 'other';

  // Notes
  notes?: string;
  tags: string[];

  // Interaction History
  last_interaction_at?: string;
  interaction_count: number;

  // Metadata
  metadata: Record<string, any>;
  created_at: string;
  updated_at: string;
  accepted_at?: string;
}

// ============================================================================
// UTILITY TYPES
// ============================================================================

// Insert types (without auto-generated fields)
export type UserInsert = Omit<User, 'created_at' | 'updated_at'>;
export type TwinInsert = Omit<Twin, 'id' | 'created_at' | 'updated_at' | 'published_at' | 'last_trained_at'>;
export type ApplicationInsert = Omit<Application, 'id' | 'created_at' | 'updated_at'>;
export type DocumentInsert = Omit<Document, 'id' | 'created_at' | 'updated_at' | 'last_accessed_at'>;
export type TaskInsert = Omit<Task, 'id' | 'created_at' | 'updated_at'>;

// Update types (all fields optional except id)
export type UserUpdate = Partial<Omit<User, 'id' | 'created_at' | 'updated_at'>>;
export type TwinUpdate = Partial<Omit<Twin, 'id' | 'created_at' | 'updated_at'>>;
export type ApplicationUpdate = Partial<Omit<Application, 'id' | 'created_at' | 'updated_at'>>;
export type DocumentUpdate = Partial<Omit<Document, 'id' | 'created_at' | 'updated_at'>>;
export type TaskUpdate = Partial<Omit<Task, 'id' | 'created_at' | 'updated_at'>>;

// Query result types with relations
export interface TwinWithUser extends Twin {
  user: User;
}

export interface ApplicationWithUniversity extends Application {
  university: University;
}

export interface DocumentWithApplication extends Document {
  application?: Application;
  university?: University;
}

export interface TaskWithMilestone extends Task {
  milestone?: Milestone;
  application?: Application;
}

export interface PersonWithTwin extends Person {
  twin?: Twin;
}

// Dashboard summary type
export interface UserDashboardSummary {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  total_applications: number;
  submitted_applications: number;
  accepted_applications: number;
  total_documents: number;
  completed_documents: number;
  total_tasks: number;
  completed_tasks: number;
  total_twins: number;
}

// ============================================================================
// API Response Types
// ============================================================================

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

export interface ApiError {
  code: string;
  error: string;
  correlation_id?: string;
  details?: any;
}
