# BeyondCampus Database Migration Guide

## Overview
This guide provides step-by-step instructions for migrating from the current database schema to the complete BeyondCampus schema with all features.

---

## Pre-Migration Checklist

### 1. **Backup Current Database**
```bash
# Create a backup of your current Supabase database
# Via Supabase Dashboard:
# Settings > Database > Backups > Create Backup

# Or via pg_dump if you have direct access:
pg_dump -h your-db-host -U postgres -d your-database > backup-$(date +%Y%m%d).sql
```

### 2. **Review Current Data**
```sql
-- Check current tables
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public';

-- Check row counts
SELECT
  'users' as table, COUNT(*) as count FROM public.users
UNION ALL
SELECT 'twins', COUNT(*) FROM public.twins
UNION ALL
SELECT 'twin_sessions', COUNT(*) FROM public.twin_sessions;
```

### 3. **Environment Setup**
Ensure you have:
- ✅ Supabase project access
- ✅ Database credentials
- ✅ SQL editor access
- ✅ Backup completed
- ✅ Read this entire guide

---

## Migration Strategy

### Option 1: Fresh Start (Recommended for Development)
- Drop existing schema
- Run complete new schema
- Manually re-create test data

### Option 2: Incremental Migration (Recommended for Production)
- Keep existing tables (users, twins, twin_sessions)
- Add new tables
- Migrate data if needed
- Update existing tables with new columns

---

## Migration Steps

### Step 1: Prepare Migration Script

Create a new file: `database/migration-to-complete-schema.sql`

```sql
-- ============================================================================
-- BEYONDCAMPUS MIGRATION SCRIPT
-- From: Basic Schema (users, twins, twin_sessions)
-- To: Complete Schema (20 tables, all features)
-- ============================================================================
-- IMPORTANT: Review this entire script before executing!
-- ============================================================================

BEGIN;

-- ============================================================================
-- PART 1: ENHANCE EXISTING TABLES
-- ============================================================================

-- 1.1 Enhance users table with new columns
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS avatar_url TEXT;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS phone TEXT;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS bio TEXT;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS location TEXT;

-- 1.2 Enhance twins table with new columns
ALTER TABLE public.twins ADD COLUMN IF NOT EXISTS avatar_url TEXT;
ALTER TABLE public.twins ADD COLUMN IF NOT EXISTS custom_instructions TEXT;
ALTER TABLE public.twins ADD COLUMN IF NOT EXISTS training_progress INTEGER DEFAULT 0;
ALTER TABLE public.twins ADD COLUMN IF NOT EXISTS total_conversations INTEGER DEFAULT 0;
ALTER TABLE public.twins ADD COLUMN IF NOT EXISTS total_messages INTEGER DEFAULT 0;
ALTER TABLE public.twins ADD COLUMN IF NOT EXISTS metadata JSONB DEFAULT '{}';
ALTER TABLE public.twins ADD COLUMN IF NOT EXISTS last_trained_at TIMESTAMPTZ;

-- Update twins status enum to include ARCHIVED
ALTER TABLE public.twins DROP CONSTRAINT IF EXISTS twins_status_check;
ALTER TABLE public.twins ADD CONSTRAINT twins_status_check
  CHECK (status IN ('TRAINING', 'PUBLISHED', 'ARCHIVED'));

-- 1.3 Enhance twin_sessions table with new columns
ALTER TABLE public.twin_sessions ADD COLUMN IF NOT EXISTS langgraph_thread_id TEXT;
ALTER TABLE public.twin_sessions ADD COLUMN IF NOT EXISTS langgraph_assistant_id TEXT;
ALTER TABLE public.twin_sessions ADD COLUMN IF NOT EXISTS message_count INTEGER DEFAULT 0;
ALTER TABLE public.twin_sessions ADD COLUMN IF NOT EXISTS duration_seconds INTEGER;
ALTER TABLE public.twin_sessions ADD COLUMN IF NOT EXISTS avg_response_time_ms INTEGER;
ALTER TABLE public.twin_sessions ADD COLUMN IF NOT EXISTS error_details JSONB;

-- Update session status enum to include TIMEOUT
ALTER TABLE public.twin_sessions DROP CONSTRAINT IF EXISTS twin_sessions_status_check;
ALTER TABLE public.twin_sessions ADD CONSTRAINT twin_sessions_status_check
  CHECK (status IN ('ACTIVE', 'COMPLETED', 'ERROR', 'TIMEOUT'));

-- ============================================================================
-- PART 2: CREATE NEW TABLES
-- ============================================================================

-- Now run the complete schema for new tables...
-- Copy tables from beyondcampus-complete-schema.sql starting from user_preferences

COMMIT;
```

### Step 2: Run Migration on Supabase

#### Via Supabase SQL Editor:

1. **Go to Supabase Dashboard**
   - Navigate to SQL Editor

2. **Create New Query**
   - Click "New query"

3. **Paste Schema**
   - Open `database/beyondcampus-complete-schema.sql`
   - Copy the entire content
   - Paste into SQL editor

4. **Execute in Sections**
   - **DO NOT** run everything at once on first attempt
   - Run section by section:
     - Section 1: Core User Management
     - Section 2: AI Twins (verify existing tables)
     - Section 3: University Applications
     - Section 4: Document Management
     - And so on...

5. **Verify Each Section**
   ```sql
   -- After each section, verify tables were created
   SELECT table_name
   FROM information_schema.tables
   WHERE table_schema = 'public'
   AND table_name LIKE '%applications%';
   ```

---

### Step 3: Verify Migration

#### Check All Tables Exist

```sql
-- List all tables
SELECT table_name,
       (SELECT COUNT(*)
        FROM information_schema.columns
        WHERE table_name = t.table_name) as column_count
FROM information_schema.tables t
WHERE table_schema = 'public'
ORDER BY table_name;

-- Expected tables (20):
-- 1. users
-- 2. user_preferences
-- 3. twins
-- 4. twin_sessions
-- 5. twin_memories
-- 6. universities
-- 7. applications
-- 8. application_requirements
-- 9. documents
-- 10. document_shares
-- 11. achievements
-- 12. experiences
-- 13. education
-- 14. skills
-- 15. links
-- 16. roadmap_phases
-- 17. milestones
-- 18. tasks
-- 19. people
-- 20. connections
```

#### Check Indexes

```sql
-- List all indexes
SELECT schemaname, tablename, indexname
FROM pg_indexes
WHERE schemaname = 'public'
ORDER BY tablename, indexname;
```

#### Check RLS Policies

```sql
-- List all RLS policies
SELECT schemaname, tablename, policyname, cmd
FROM pg_policies
WHERE schemaname = 'public'
ORDER BY tablename, policyname;
```

#### Check Triggers

```sql
-- List all triggers
SELECT event_object_table, trigger_name, event_manipulation
FROM information_schema.triggers
WHERE trigger_schema = 'public'
ORDER BY event_object_table;
```

---

### Step 4: Seed Sample Data (Optional)

Create sample data for testing:

```sql
-- Insert sample universities
INSERT INTO public.universities (name, country, location, world_ranking, tuition_min, tuition_max) VALUES
('Stanford University', 'USA', 'California', 3, 55000, 60000),
('MIT', 'USA', 'Massachusetts', 1, 55000, 60000),
('University of Cambridge', 'UK', 'Cambridge', 5, 30000, 40000),
('National University of Singapore', 'Singapore', 'Singapore', 11, 25000, 35000);

-- Verify
SELECT * FROM public.universities;
```

---

## Data Migration (if needed)

### Migrate Existing Twin Data

If you have additional twin data in old format:

```sql
-- Example: Update twins with default metadata if missing
UPDATE public.twins
SET metadata = '{}'
WHERE metadata IS NULL;

UPDATE public.twins
SET training_progress = 0
WHERE training_progress IS NULL;

UPDATE public.twins
SET total_conversations = (
  SELECT COUNT(*)
  FROM twin_sessions
  WHERE twin_sessions.twin_id = twins.id
  AND type = 'trainer'
)
WHERE total_conversations = 0;
```

---

## Post-Migration Tasks

### 1. **Update Application Code**

Update import statements in your code:

```typescript
// Old
import { User, Twin, TwinSession } from '@/types/supabase'

// New
import {
  User, Twin, TwinSession,
  Application, Document, Task, University
} from '@/types/database'
```

### 2. **Test CRUD Operations**

Test each feature:

```typescript
// Test creating application
const app = await database.createApplication({
  user_id: userId,
  university_id: universityId,
  program: 'MS Computer Science',
  degree_level: 'Master',
  deadline: '2025-01-15',
  status: 'planning'
})

// Test creating document
const doc = await database.createDocument({
  user_id: userId,
  name: 'Resume',
  type: 'resume',
  file_url: 'https://...',
  status: 'completed'
})

// Test creating task
const task = await database.createTask({
  user_id: userId,
  title: 'Complete SOP',
  status: 'todo',
  priority: 'high'
})
```

### 3. **Update Environment Variables**

Ensure all required env vars are set:

```bash
# Database
DATABASE_URL="postgresql://..."
NEXT_PUBLIC_SUPABASE_URL="https://..."
NEXT_PUBLIC_SUPABASE_ANON_KEY="..."
SUPABASE_SERVICE_ROLE_KEY="..."

# LangGraph (for AI features)
TRAINER_SERVICE_URL="http://localhost:8123"
CHAT_SERVICE_URL="http://localhost:8124"
AI_SHARED_TOKEN="..."
```

---

## Rollback Plan

### If Migration Fails

#### Option 1: Restore from Backup

```bash
# Via Supabase Dashboard:
# Settings > Database > Backups > Restore

# Or via psql:
psql -h your-db-host -U postgres -d your-database < backup-YYYYMMDD.sql
```

#### Option 2: Drop New Tables

```sql
-- Drop only newly created tables (keep users, twins, twin_sessions)
DROP TABLE IF EXISTS public.connections CASCADE;
DROP TABLE IF EXISTS public.people CASCADE;
DROP TABLE IF EXISTS public.tasks CASCADE;
DROP TABLE IF EXISTS public.milestones CASCADE;
DROP TABLE IF EXISTS public.roadmap_phases CASCADE;
DROP TABLE IF EXISTS public.links CASCADE;
DROP TABLE IF EXISTS public.skills CASCADE;
DROP TABLE IF EXISTS public.education CASCADE;
DROP TABLE IF EXISTS public.experiences CASCADE;
DROP TABLE IF EXISTS public.achievements CASCADE;
DROP TABLE IF EXISTS public.document_shares CASCADE;
DROP TABLE IF EXISTS public.documents CASCADE;
DROP TABLE IF EXISTS public.application_requirements CASCADE;
DROP TABLE IF EXISTS public.applications CASCADE;
DROP TABLE IF EXISTS public.universities CASCADE;
DROP TABLE IF EXISTS public.twin_memories CASCADE;
DROP TABLE IF EXISTS public.user_preferences CASCADE;
```

---

## Testing Checklist

After migration, verify:

- [ ] All 20 tables exist
- [ ] All indexes are created
- [ ] All RLS policies are active
- [ ] All triggers are working
- [ ] User authentication works
- [ ] Can create new records in each table
- [ ] Can query records with RLS policies
- [ ] Foreign key constraints work
- [ ] Timestamps auto-update on UPDATE
- [ ] Storage buckets are configured (see storage-buckets-setup.md)

---

## Performance Optimization

### After Migration

1. **Analyze Tables**
```sql
ANALYZE public.users;
ANALYZE public.twins;
ANALYZE public.applications;
ANALYZE public.documents;
ANALYZE public.tasks;
-- etc. for all tables
```

2. **Check Query Performance**
```sql
-- Enable query timing
\timing

-- Test common queries
SELECT * FROM public.applications WHERE user_id = 'some-uuid';
SELECT * FROM public.documents WHERE user_id = 'some-uuid' AND type = 'resume';
SELECT * FROM public.tasks WHERE user_id = 'some-uuid' AND status = 'todo';
```

3. **Monitor Slow Queries**
```sql
-- Check slow queries
SELECT query, calls, total_time, mean_time
FROM pg_stat_statements
ORDER BY mean_time DESC
LIMIT 10;
```

---

## Troubleshooting

### Issue: "Column already exists"
**Solution**: Some columns may already exist from previous migrations. The migration script uses `ADD COLUMN IF NOT EXISTS` to handle this.

### Issue: "Foreign key constraint violation"
**Solution**: Ensure referenced tables are created first. The schema is ordered correctly, but if running in parts, maintain order.

### Issue: "Permission denied"
**Solution**: Ensure you're using the service role key for migration, not the anon key.

### Issue: "Too many connections"
**Solution**: Close unused connections or increase connection pool size in Supabase settings.

---

## Next Steps

After successful migration:

1. ✅ Verify all tables and policies
2. ✅ Set up storage buckets (see storage-buckets-setup.md)
3. ✅ Update database.ts with query functions
4. ✅ Build APIs for new features
5. ✅ Update frontend to use new tables
6. ✅ Test end-to-end flows
7. ✅ Deploy to production

---

## Support & Resources

- **Supabase Docs**: https://supabase.com/docs
- **PostgreSQL Docs**: https://www.postgresql.org/docs/
- **Migration Best Practices**: https://supabase.com/docs/guides/database/migrations

---

## Migration Timeline Estimate

- **Development Environment**: 30-60 minutes
- **Staging Environment**: 1-2 hours (with testing)
- **Production Environment**: 2-4 hours (with rollback plan ready)

**Recommended**: Migrate development → test thoroughly → staging → test thoroughly → production

Your database is now ready for full-featured BeyondCampus application! 🚀
