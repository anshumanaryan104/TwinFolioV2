# BeyondCampus Database Setup - Complete Guide

## 📋 Overview

This directory contains the complete database schema and setup instructions for the BeyondCampus AI Career Counseling Platform.

**Database:** PostgreSQL (via Supabase)
**ORM:** Supabase Client (TypeScript)
**Total Tables:** 20
**Storage Buckets:** 3
**Features:** AI Twins, Applications, Documents, Portfolio, Roadmap, Networking

---

## 🗂️ Files in This Directory

| File | Purpose |
|------|---------|
| `beyondcampus-complete-schema.sql` | Complete database schema with all 20 tables |
| `storage-buckets-setup.md` | Supabase Storage configuration guide |
| `migration-guide.md` | Step-by-step migration instructions |
| `API-IMPLEMENTATION-ROADMAP.md` | API development roadmap and priorities |
| `supabase-schema.sql` | Original schema (legacy reference) |

---

## 🚀 Quick Start (5 Steps)

### Step 1: Backup Current Database
```bash
# Via Supabase Dashboard: Settings > Database > Backups > Create Backup
```

### Step 2: Run Database Migration
```sql
-- Open Supabase SQL Editor
-- Copy content from beyondcampus-complete-schema.sql
-- Run the script

-- Verify tables created:
SELECT COUNT(*) FROM information_schema.tables
WHERE table_schema = 'public';
-- Should return 20 tables
```

### Step 3: Set Up Storage Buckets
```bash
# Follow instructions in storage-buckets-setup.md
# Create 3 buckets: avatars, documents, portfolios
# Apply storage policies via SQL
```

### Step 4: Update Environment Variables
```bash
# Add to .env.local:
DATABASE_URL="postgresql://..."
NEXT_PUBLIC_SUPABASE_URL="https://..."
NEXT_PUBLIC_SUPABASE_ANON_KEY="..."
SUPABASE_SERVICE_ROLE_KEY="..."
```

### Step 5: Test Connection
```typescript
// Test in your app:
import { databaseExtended } from '@/lib/database-extended'

const apps = await databaseExtended.applications.getByUser(userId)
console.log('Applications:', apps)
```

---

## 📊 Database Schema Overview

### Core User Management (2 tables)
- `users` - User profiles and authentication
- `user_preferences` - User settings and preferences

### AI Twins & Chat (3 tables)
- `twins` - AI digital clones/representatives
- `twin_sessions` - Training and chat sessions
- `twin_memories` - Organized training content

### University Applications (3 tables)
- `universities` - Master list of universities
- `applications` - User's university applications
- `application_requirements` - Requirements tracking

### Document Management (2 tables)
- `documents` - File storage tracking
- `document_shares` - Document sharing system

### Profile & Portfolio (5 tables)
- `achievements` - Awards and certifications
- `experiences` - Work experience
- `education` - Educational background
- `skills` - User skills and expertise
- `links` - Social media and portfolio links

### Roadmap & Tasks (3 tables)
- `roadmap_phases` - Study abroad journey phases
- `milestones` - Key milestones
- `tasks` - Task management

### Networking (2 tables)
- `people` - Mentor/student profiles with AI Twins
- `connections` - User connections

---

## 🔐 Security Features

### Row Level Security (RLS)
- ✅ Enabled on all 20 tables
- ✅ Users can only access their own data
- ✅ Published twins are publicly viewable
- ✅ Universities table is public read

### Storage Security
- ✅ User-specific folders (e.g., `{user_id}/documents/`)
- ✅ Signed URLs for private documents
- ✅ Public URLs for avatars
- ✅ File size limits enforced

### API Security
- ✅ NextAuth authentication required
- ✅ Correlation IDs for request tracking
- ✅ Rate limiting on AI endpoints
- ✅ Input validation on all endpoints

---

## 💻 Using the Database

### Import Types
```typescript
import type {
  User, Twin, Application, Document, Task, University
} from '@/types/database'
```

### Use Extended Database Functions
```typescript
import { databaseExtended } from '@/lib/database-extended'

// Applications
const apps = await databaseExtended.applications.getByUser(userId)
const app = await databaseExtended.applications.create({
  user_id: userId,
  university_id: uniId,
  program: 'MS Computer Science',
  degree_level: 'Master',
  deadline: '2025-01-15',
  status: 'planning'
})

// Documents
const docs = await databaseExtended.documents.getByUser(userId)

// Tasks
const tasks = await databaseExtended.tasks.getByStatus(userId, 'todo')

// Universities
const unis = await databaseExtended.universities.search('Stanford')
```

### File Uploads
```typescript
import { storage } from '@/lib/storage'

// Upload avatar
const { error } = await storage.upload(
  'avatars',
  `${userId}/avatar.jpg`,
  file
)

// Get public URL
const url = storage.getPublicUrl('avatars', `${userId}/avatar.jpg`)

// Upload document (private)
const { data: signedUrl } = await storage.getSignedUrl(
  'documents',
  `${userId}/resume.pdf`,
  3600 // 1 hour expiry
)
```

---

## 🔧 Development Workflow

### 1. Database Changes
```sql
-- Make changes in Supabase SQL Editor
-- Update beyondcampus-complete-schema.sql
-- Commit changes to git
```

### 2. Update Types
```bash
# Regenerate types if schema changes
# Update src/types/database.ts manually
```

### 3. Add Query Functions
```typescript
// Add to src/lib/database-extended.ts
export const myTable = {
  async create(data) { ... },
  async get(id) { ... },
  async getByUser(userId) { ... }
}
```

### 4. Build APIs
```typescript
// Create API route
// src/app/api/my-feature/route.ts
import { databaseExtended } from '@/lib/database-extended'

export async function GET(request) {
  const session = await getServerSession(authOptions)
  const data = await databaseExtended.myTable.getByUser(session.user.id)
  return NextResponse.json({ data })
}
```

---

## 📈 Performance Optimization

### Indexes Created
- ✅ 40+ indexes on foreign keys
- ✅ Search indexes on name fields
- ✅ Date indexes for deadline queries
- ✅ Status indexes for filtering

### Query Optimization Tips
```typescript
// Good: Use select with specific fields
const { data } = await supabase
  .from('applications')
  .select('id, program, deadline, university:universities(name)')
  .eq('user_id', userId)

// Bad: Select all fields when only need few
const { data } = await supabase
  .from('applications')
  .select('*')
```

### Caching Strategy
```typescript
// Cache frequently accessed data
const universities = await cache.get('universities') ||
  await databaseExtended.universities.getAll()
```

---

## 🧪 Testing

### Test Database Queries
```typescript
// test/database.test.ts
describe('Applications', () => {
  it('should create application', async () => {
    const app = await databaseExtended.applications.create({
      user_id: testUserId,
      university_id: testUniId,
      program: 'Test Program',
      degree_level: 'Master',
      deadline: '2025-01-01',
      status: 'planning'
    })

    expect(app.id).toBeDefined()
    expect(app.program).toBe('Test Program')
  })
})
```

### Test RLS Policies
```typescript
// Verify users can only see their own data
const session = await getServerSession({ user: { id: userId1 } })
const apps = await databaseExtended.applications.getByUser(userId1)

// Should not include userId2's applications
const otherUserApps = apps.filter(a => a.user_id === userId2)
expect(otherUserApps.length).toBe(0)
```

---

## 🐛 Troubleshooting

### Common Issues

**Issue: "relation does not exist"**
```bash
Solution: Run migration script again, tables not created
```

**Issue: "permission denied for table"**
```bash
Solution: Check RLS policies are applied correctly
```

**Issue: "Foreign key constraint violation"**
```bash
Solution: Ensure referenced records exist before creating
```

**Issue: "JWT expired"**
```bash
Solution: Refresh Supabase auth token
```

### Debug Queries
```typescript
// Enable query logging
const { data, error } = await supabase
  .from('applications')
  .select()
  .eq('user_id', userId)

console.log('Query result:', data, error)
```

---

## 📚 Additional Resources

- [Supabase Documentation](https://supabase.com/docs)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [NextAuth.js Documentation](https://next-auth.js.org/)
- [Row Level Security Guide](https://supabase.com/docs/guides/auth/row-level-security)

---

## 📝 Migration Checklist

Before deploying to production:

- [ ] Backup current database
- [ ] Test migration on development
- [ ] Verify all 20 tables created
- [ ] Check all indexes exist
- [ ] Verify RLS policies active
- [ ] Test authentication flow
- [ ] Set up storage buckets
- [ ] Update environment variables
- [ ] Test CRUD operations
- [ ] Run performance tests
- [ ] Update API documentation
- [ ] Train team on new schema
- [ ] Monitor for errors

---

## 🎯 Next Steps

1. **Complete Migration**
   - Follow migration-guide.md
   - Set up storage buckets
   - Verify all tables

2. **Implement APIs**
   - Follow API-IMPLEMENTATION-ROADMAP.md
   - Start with Phase 1 (critical features)
   - Test each endpoint

3. **Update Frontend**
   - Replace mock data with real APIs
   - Update type imports
   - Test UI flows

4. **Deploy**
   - Test on staging
   - Run security audit
   - Deploy to production

---

## 👥 Team Notes

### Division of Work

**Backend Developer:**
- Database migration
- API implementation
- Query optimization
- Security audits

**Frontend Developer:**
- Update UI to use new APIs
- Remove mock data
- Handle loading states
- Error handling

**AI Developer:**
- LangGraph integration
- AI training logic
- Chat functionality
- Memory management

---

## 📞 Support

For questions or issues:
- Check migration-guide.md for step-by-step instructions
- Review API-IMPLEMENTATION-ROADMAP.md for API examples
- Refer to storage-buckets-setup.md for file uploads
- See beyondcampus-complete-schema.sql for schema reference

---

**Database Version:** 1.0.0
**Last Updated:** 2025-01-15
**Total Tables:** 20
**Total APIs Needed:** 62
**Estimated Setup Time:** 2-4 hours

Your complete database infrastructure is ready! 🚀
