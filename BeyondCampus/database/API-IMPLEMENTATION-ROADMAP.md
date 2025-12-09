# API Implementation Roadmap for BeyondCampus

## Overview
Now that the database schema is complete, this document provides a prioritized roadmap for implementing all necessary APIs.

---

## Quick Start

### Files Created
1. ✅ `database/beyondcampus-complete-schema.sql` - Complete database schema
2. ✅ `src/types/database.ts` - TypeScript type definitions
3. ✅ `database/storage-buckets-setup.md` - Storage configuration
4. ✅ `database/migration-guide.md` - Migration instructions
5. ✅ `src/lib/database-extended.ts` - Query helper functions

### Next Steps
1. Run database migration (see migration-guide.md)
2. Set up storage buckets (see storage-buckets-setup.md)
3. Implement APIs following this roadmap
4. Test each API endpoint
5. Update frontend to use new APIs

---

## API Implementation Priority

### Phase 1: Core Features (Week 1) - CRITICAL

#### 1.1 Application Management APIs

**GET `/api/applications` - List User Applications**
```typescript
// Implementation location: src/app/api/applications/route.ts
import { databaseExtended } from '@/lib/database-extended'

export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const applications = await databaseExtended.applications.getByUser(session.user.id)
  return NextResponse.json({ applications })
}
```

**POST `/api/applications` - Create Application**
```typescript
export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json()
  const application = await databaseExtended.applications.create({
    user_id: session.user.id,
    ...body
  })

  return NextResponse.json({ success: true, application })
}
```

**PUT `/api/applications/[id]` - Update Application**
**DELETE `/api/applications/[id]` - Delete Application**
**GET `/api/applications/[id]` - Get Application Details**

---

#### 1.2 Document Management APIs

**POST `/api/documents/upload` - Upload Document**
```typescript
// Implementation: src/app/api/documents/upload/route.ts
import { storage } from '@/lib/storage'

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const formData = await request.formData()
  const file = formData.get('file') as File
  const type = formData.get('type') as string

  // Upload to Supabase Storage
  const filePath = `${session.user.id}/${type}/${Date.now()}-${file.name}`
  const { error: uploadError } = await storage.upload('documents', filePath, file)

  if (uploadError) throw new Error('Upload failed')

  // Create database record
  const document = await databaseExtended.documents.create({
    user_id: session.user.id,
    name: file.name,
    type,
    file_url: filePath,
    file_size: file.size,
    status: 'completed'
  })

  return NextResponse.json({ success: true, document })
}
```

**GET `/api/documents` - List User Documents**
**GET `/api/documents/[id]` - Get Document Details**
**DELETE `/api/documents/[id]` - Delete Document**

---

#### 1.3 Task Management APIs

**GET `/api/tasks` - List User Tasks**
**POST `/api/tasks` - Create Task**
**PUT `/api/tasks/[id]` - Update Task**
**DELETE `/api/tasks/[id]` - Delete Task**
**GET `/api/tasks/overdue` - Get Overdue Tasks**

---

#### 1.4 Twin Management APIs (Enhance Existing)

**GET `/api/twins` - List All Published Twins** ❌ MISSING
```typescript
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const limit = parseInt(searchParams.get('limit') || '20')
  const offset = parseInt(searchParams.get('offset') || '0')

  const { data, error } = await supabase
    .from('twins')
    .select('*', { count: 'exact' })
    .eq('status', 'PUBLISHED')
    .order('published_at', { ascending: false })
    .range(offset, offset + limit - 1)

  return NextResponse.json({
    twins: data || [],
    total: data?.length || 0,
    hasMore: (data?.length || 0) === limit
  })
}
```

**GET `/api/twins/[id]` - Get Twin by ID** ❌ MISSING
**PUT `/api/twins/[id]` - Update Twin** ❌ MISSING
**DELETE `/api/twins/[id]` - Delete Twin** ❌ MISSING
**GET `/api/user/twins` - Get User's Twins** ❌ MISSING

---

### Phase 2: University & Search (Week 2) - HIGH PRIORITY

#### 2.1 University APIs

**GET `/api/universities` - List Universities**
```typescript
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const country = searchParams.get('country')
  const limit = parseInt(searchParams.get('limit') || '50')

  let universities
  if (country) {
    universities = await databaseExtended.universities.getByCountry(country)
  } else {
    universities = await databaseExtended.universities.getAll(limit)
  }

  return NextResponse.json({ universities })
}
```

**GET `/api/universities/[id]` - Get University Details**
**GET `/api/universities/search?q={query}` - Search Universities**

---

#### 2.2 Search APIs

**GET `/api/search/twins?q={query}` - Search Twins**
**GET `/api/search/universities?q={query}` - Search Universities**
**GET `/api/search/people?q={query}` - Search People/Mentors**

---

### Phase 3: Portfolio & Profile (Week 3) - MEDIUM PRIORITY

#### 3.1 Portfolio APIs

**GET `/api/profile/achievements` - List Achievements**
**POST `/api/profile/achievements` - Add Achievement**
**DELETE `/api/profile/achievements/[id]` - Delete Achievement**

**GET `/api/profile/experiences` - List Experiences**
**POST `/api/profile/experiences` - Add Experience**
**DELETE `/api/profile/experiences/[id]` - Delete Experience**

**GET `/api/profile/education` - List Education**
**POST `/api/profile/education` - Add Education**
**DELETE `/api/profile/education/[id]` - Delete Education**

**GET `/api/profile/skills` - List Skills**
**POST `/api/profile/skills` - Add Skill**
**DELETE `/api/profile/skills/[id]` - Delete Skill**

**GET `/api/profile/links` - List Links**
**POST `/api/profile/links` - Add Link**
**DELETE `/api/profile/links/[id]` - Delete Link**

---

#### 3.2 Profile Management

**GET `/api/user/profile` - Get User Profile** ✅ EXISTS (verify)
**PUT `/api/user/profile` - Update User Profile** ✅ EXISTS (verify)
**POST `/api/user/avatar/upload` - Upload Avatar**

---

### Phase 4: Roadmap & Analytics (Week 4) - LOW PRIORITY

#### 4.1 Roadmap APIs

**GET `/api/roadmap/phases` - Get Roadmap Phases**
**POST `/api/roadmap/phases` - Create Phase**
**PUT `/api/roadmap/phases/[id]` - Update Phase**

**GET `/api/roadmap/milestones` - Get Milestones**
**POST `/api/roadmap/milestones` - Create Milestone**
**PUT `/api/roadmap/milestones/[id]` - Update Milestone**

---

#### 4.2 Analytics & Stats

**GET `/api/twins/[id]/analytics` - Twin Analytics**
```typescript
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const twinId = params.id

  // Verify ownership
  const twin = await database.findTwin(twinId, session.user.id)
  if (!twin) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  // Get analytics from twin_sessions
  const { data: sessions } = await supabase
    .from('twin_sessions')
    .select('*')
    .eq('twin_id', twinId)
    .eq('type', 'chat')

  const totalChats = sessions?.length || 0
  const uniqueVisitors = new Set(sessions?.map(s => s.user_id).filter(Boolean)).size

  return NextResponse.json({
    totalChats,
    uniqueVisitors,
    avgResponseTime: twin.metadata?.avg_response_time || 0,
    totalMessages: twin.total_messages || 0
  })
}
```

**GET `/api/stats` - Platform Statistics**
**GET `/api/user/dashboard` - User Dashboard Summary**

---

#### 4.3 Networking APIs

**GET `/api/people` - List People/Mentors**
**GET `/api/people/[id]` - Get Person Profile**
**GET `/api/people/search?q={query}` - Search People**

**POST `/api/connections` - Create Connection**
**GET `/api/connections` - List User Connections**
**PUT `/api/connections/[id]` - Update Connection Status**

---

## API Template Structure

For consistent API development, use this template:

```typescript
// src/app/api/[feature]/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { databaseExtended } from '@/lib/database-extended'
import { randomUUID } from 'crypto'

export async function GET(request: NextRequest) {
  const correlationId = randomUUID()
  const startTime = Date.now()

  try {
    // 1. Authentication
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json(
        { code: 'UNAUTHORIZED', error: 'Authentication required', correlation_id: correlationId },
        { status: 401 }
      )
    }

    // 2. Parse query parameters
    const { searchParams } = new URL(request.url)
    const limit = parseInt(searchParams.get('limit') || '20')

    // 3. Database query
    const data = await databaseExtended.someTable.getByUser(session.user.id)

    // 4. Return response with metrics
    const latency = Date.now() - startTime
    console.log(`[${correlationId}] API complete: ${latency}ms`)

    return NextResponse.json({
      data,
      correlation_id: correlationId,
      latency_ms: latency
    })
  } catch (error) {
    const latency = Date.now() - startTime
    console.error(`[${correlationId}] API error (${latency}ms):`, error)

    return NextResponse.json(
      {
        code: 'INTERNAL_ERROR',
        error: 'Internal server error',
        correlation_id: correlationId
      },
      { status: 500 }
    )
  }
}

export const runtime = 'nodejs'
```

---

## Testing Checklist

For each API endpoint:

- [ ] Authentication works correctly
- [ ] Authorization checks (user can only access own data)
- [ ] Input validation
- [ ] Error handling
- [ ] Correlation ID tracking
- [ ] Latency logging
- [ ] Database queries optimized
- [ ] RLS policies work
- [ ] Returns correct status codes
- [ ] Documentation updated

---

## API Documentation

Use this format for API documentation:

### Endpoint Name

**Method**: `GET/POST/PUT/DELETE`
**Path**: `/api/path`
**Auth**: Required/Optional

**Request:**
```json
{
  "field": "value"
}
```

**Response:**
```json
{
  "success": true,
  "data": {},
  "correlation_id": "uuid",
  "latency_ms": 123
}
```

**Errors:**
- `401` - Unauthorized
- `404` - Not found
- `500` - Internal error

---

## Environment Variables Checklist

Ensure these are set before implementing APIs:

```bash
# Database
DATABASE_URL="postgresql://..."
NEXT_PUBLIC_SUPABASE_URL="https://..."
NEXT_PUBLIC_SUPABASE_ANON_KEY="..."
SUPABASE_SERVICE_ROLE_KEY="..."

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="..."

# LangGraph (AI features)
TRAINER_SERVICE_URL="http://localhost:8123"
CHAT_SERVICE_URL="http://localhost:8124"
AI_SHARED_TOKEN="..."

# Storage Buckets
NEXT_PUBLIC_AVATARS_BUCKET="avatars"
NEXT_PUBLIC_DOCUMENTS_BUCKET="documents"
NEXT_PUBLIC_PORTFOLIOS_BUCKET="portfolios"
```

---

## Implementation Order Summary

### Week 1 (Critical)
1. Applications CRUD APIs (5 endpoints)
2. Documents CRUD + Upload APIs (5 endpoints)
3. Tasks CRUD APIs (5 endpoints)
4. Twin Management APIs (5 endpoints)

**Total: 20 APIs**

### Week 2 (High Priority)
5. Universities APIs (3 endpoints)
6. Search APIs (3 endpoints)
7. Application Requirements APIs (3 endpoints)

**Total: 9 APIs**

### Week 3 (Medium Priority)
8. Portfolio APIs (15 endpoints for all sections)
9. Profile Management APIs (3 endpoints)

**Total: 18 APIs**

### Week 4 (Low Priority)
10. Roadmap APIs (6 endpoints)
11. Analytics APIs (3 endpoints)
12. Networking APIs (6 endpoints)

**Total: 15 APIs**

---

## Final Notes

- Remember: LangGraph handles AI logic, Next.js handles everything else
- Use `databaseExtended` for all new table queries
- Maintain correlation IDs for debugging
- Log latency for all API calls
- Test with RLS policies enabled
- Keep API responses consistent
- Document as you build

Ready to start building! 🚀
