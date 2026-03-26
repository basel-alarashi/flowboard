# Module Integration Architecture

## High-Level Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                    INCOMING REQUEST                              │
└──────────────────────┬──────────────────────────────────────────┘
                       │
                       ▼
         ┌─────────────────────────────┐
         │  Main Router (routes.ts)    │
         │  - /auth → auth.routes      │
         │  - /boards → board.routes   │
         │  - /tasks → task.routes     │
         │  - /[module] → [module].routes │◄─── NEW
         └──────────────┬──────────────┘
                        │
                        ▼
          ┌──────────────────────────┐
          │  Module Routes File      │
          │ ([module].routes.ts)     │
          │                          │
          │ ✓ validateParams()       │
          │ ✓ validateBody()         │
          │ ✓ requireAuth            │
          │ ✓ rateLimit (optional)   │
          └──────────┬───────────────┘
                     │
                     ▼
          ┌──────────────────────────┐
          │  Controller              │
          │ ([module].controller.ts) │
          │                          │
          │ • Data already validated │
          │ • Type-safe req.body     │
          │ • Extract from req       │
          │ • Call service           │
          └──────────┬───────────────┘
                     │
                     ▼
          ┌──────────────────────────┐
          │  Service                 │
          │ ([module].service.ts)    │
          │                          │
          │ • Business logic         │
          │ • Database queries       │
          │ • Error handling         │
          │ • No req/res objects     │
          └──────────┬───────────────┘
                     │
                     ▼
          ┌──────────────────────────┐
          │  Model                   │
          │ (models/[module].model)  │
          │                          │
          │ • Sequelize ORM          │
          │ • Database layer         │
          └──────────┬───────────────┘
                     │
                     ▼
            ┌─────────────────┐
            │   DATABASE      │
            └─────────────────┘
```

---

## Validation Integration Points

### Level 1: Schema Definition
```
validation/schemas.ts
├── CommonValidators (reusable)
│   ├── email, password, name
│   ├── uuid, positiveInt
│   ├── stringField, tags
│   └── ... more utilities
│
└── [MODULE]Schemas (new)
    ├── create
    ├── update
    ├── delete (optional)
    └── bulkUpdate (optional)
```

### Level 2: Route Middleware
```
[module].routes.ts
│
├─ GET /
│  ├─ requireAuth
│  └─ validateQuery (optional - pagination)
│
├─ GET /:id
│  ├─ requireAuth
│  ├─ validateParams (id: UUID)
│  └─ Controller.get
│
├─ POST /
│  ├─ requireAuth
│  ├─ rateLimit (optional)
│  ├─ validateBody ([MODULE]Schemas.create)  ◄─── Validation Point
│  └─ Controller.create
│
├─ PATCH /:id
│  ├─ requireAuth
│  ├─ validateParams (id: UUID)
│  ├─ validateBody ([MODULE]Schemas.update)  ◄─── Validation Point
│  └─ Controller.update
│
└─ DELETE /:id
   ├─ requireAuth
   ├─ validateParams (id: UUID)
   └─ Controller.remove
```

### Level 3: Controller Type Safety
```typescript
// ✅ Types are inferred from schemas
export const create = asyncHandler(async (
  req: AuthenticatedRequest,
  res: Response<ApiResponse<[MODULE]>>
) => {
  const body = req.body as Create[MODULE]Request; // Type-safe
  // body.field → TypeScript knows all available fields
  const data = await create[MODULE](body, userId);
  res.status(201).json({ success: true, data });
});
```

---

## Error Handling Flow

```
Request
   │
   ▼
Validation Middleware
   │
   ├─ ✓ Valid → Pass to controller
   │
   └─ ✗ Invalid → ValidationError thrown
        │
        ▼
   Error Middleware (error.middleware.ts)
        │
        ▼
   Format Error Response
        │
        ▼
   {
     "success": false,
     "error": {
       "code": "VALIDATION_ERROR",
       "message": "Request validation failed",
       "details": {
         "field1": "error message",
         "field2": "error message"
       }
     }
   }
```

---

## Module File Relationships

```
modules/[module]/
│
├─ [module].routes.ts
│  │
│  ├─ imports: [module].controller.ts
│  ├─ imports: validation/schemas.ts (for [MODULE]Schemas)
│  ├─ imports: validation/middleware.ts (for validateBody, etc.)
│  └─ applies: [MODULE]Schemas to routes
│
├─ [module].controller.ts
│  │
│  ├─ imports: [module].service.ts
│  ├─ imports: validation (for type inference)
│  ├─ imports: types/errors.ts (for error handling)
│  └─ uses: type-safe req.body from schemas
│
├─ [module].service.ts
│  │
│  ├─ imports: models/[module].model.ts
│  ├─ imports: types/errors.ts
│  └─ exports: business logic functions
│
└─ [module].types.ts
   │
   └─ exports: interfaces for the module

models/
│
└─ [module].model.ts
   │
   ├─ uses: validation constraints (max lengths, enums)
   └─ mirrors: schema definitions
```

---

## Data Flow Example: Creating a Team

```
① REQUEST
POST /api/teams
{
  "name": "Engineering",
  "description": "Engineering team"
}

         ↓

② VALIDATION (team.routes.ts)
validateBody(TeamSchemas.create)
├─ Check: name is string, 1-100 chars
├─ Check: description is string 0-500 chars, optional
└─ ✓ Passes validation → continue

         ↓

③ CONTROLLER (team.controller.ts)
export const create = asyncHandler(async (
  req: AuthenticatedRequest,
  res: Response
) => {
  const { name, description } = req.body; // Already validated, typed
  const userId = req.user!.userId;        // From auth middleware
  const data = await createTeam(name, description, userId);
  res.status(201).json({ success: true, data });
});

         ↓

④ SERVICE (team.service.ts)
export async function createTeam(name, description, userId) {
  return sequelize.transaction(async (transaction) => {
    // Business logic here
    const team = await Team.create(
      { name, description, ownerId: userId },
      { transaction }
    );
    return team;
  });
}

         ↓

⑤ MODEL (models/team.model.ts)
Team.init({
  name: {
    type: DataTypes.STRING(100),  // Matches validation max 100
    allowNull: false,
  },
  description: {
    type: DataTypes.STRING(500),  // Matches validation max 500
    allowNull: true,
  },
  ownerId: {
    type: DataTypes.UUID,
    allowNull: false,
  },
})

         ↓

⑥ DATABASE
INSERT INTO teams (id, name, description, ownerId, createdAt, updatedAt)
VALUES (uuid, 'Engineering', 'Engineering team', userId, now, now)

         ↓

⑦ RESPONSE
{
  "success": true,
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "name": "Engineering",
    "description": "Engineering team",
    "ownerId": "...",
    "createdAt": "2026-03-27T...",
    "updatedAt": "2026-03-27T..."
  }
}
```

---

## Adding Rate Limiting to a Module

### Optional but Recommended

```typescript
import { rateLimit, RateLimitPresets } from '../../middlewares/rate-limit.middleware';

const router = Router();

// Standard crud with rate limiting on creates/updates
router.post('/',
  requireAuth,
  rateLimit(RateLimitPresets.api),  // 50 requests/minute
  validateBody([MODULE]Schemas.create),
  create
);

router.post('/:id/expensive-operation',
  requireAuth,
  rateLimit(RateLimitPresets.strict),  // 5 requests/minute
  validateBody([MODULE]Schemas.expensiveOp),
  expensiveOperation
);
```

---

## Common Patterns

### ✅ Pattern 1: Simple CRUD Module

```typescript
// 5 routes, no special logic
// Examples: team, project, workspace, document

Routes:
  GET    /                    → getAll
  GET    /:id                 → get
  POST   /                    → create
  PATCH  /:id                 → update
  DELETE /:id                 → remove
```

### ✅ Pattern 2: Module with Nested Resources

```typescript
// Parent + child resources
// Examples: board (with columns), project (with tasks)

Routes:
  GET    /                        → getParents
  POST   /                        → createParent
  GET    /:id/children            → getChildren
  POST   /:id/children            → createChild
  DELETE /:id/children/:childId   → removeChild
```

### ✅ Pattern 3: Module with Actions

```typescript
// Resource with state-changing actions
// Examples: document (publish, archive), order (approve, reject)

Routes:
  GET    /                    → getAll
  POST   / :id/publish        → publishAction
  POST   /:id/archive         → archiveAction
  POST   /:id/send-invitation → sendAction
```

### ✅ Pattern 4: Bulk Operations

```typescript
// Batch operations on multiple resources
// Examples: bulk delete, bulk update status

Routes:
  POST   /bulk-update         → bulkUpdate
  POST   /bulk-delete         → bulkDelete
  PATCH  /bulk-status         → bulkUpdateStatus
```

---

## Checklist for Adding Any New Module

1. **Schemas** ✓
   - [ ] Define in `validation/schemas.ts`
   - [ ] Export types

2. **Files** ✓
   - [ ] Create `modules/[module]/[module].types.ts`
   - [ ] Create `modules/[module]/[module].service.ts`
   - [ ] Create `modules/[module]/[module].controller.ts`
   - [ ] Create `modules/[module]/[module].routes.ts`
   - [ ] Create `models/[module].model.ts`

3. **Integration** ✓
   - [ ] Add routes to main `routes.ts`
   - [ ] Add associations in `models/associations.ts`
   - [ ] Add routes to middleware if needed

4. **Testing** ✓
   - [ ] Test each endpoint with Postman
   - [ ] Verify validation errors
   - [ ] Verify success responses
   - [ ] Test rate limiting (if added)

---

## Full Module Integration (Complete Dependency Graph)

```
┌─────────────────────────────────────────────────────────┐
│  routes.ts (main entry)                                 │
│  ├─ /auth → auth.routes.ts                              │
│  ├─ /boards → board.routes.ts                           │
│  ├─ /tasks → task.routes.ts                             │
│  └─ /[modules] → [module].routes.ts ◄─── NEW            │
└──────────────┬────────────────────────────────────────┘
               │
               ▼
┌──────────────────────────────┐
│ [module].routes.ts           │
├──────────────────────────────┤
│ Dependencies:                │
│ • [MODULE]Schemas            │
│ • [module].controller        │
│ • validateBody()             │
│ • validateParams()           │
│ • requireAuth                │
└──────┬───────────────────────┘
       │
       ▼
┌──────────────────────────────┐
│ [module].controller.ts       │
├──────────────────────────────┤
│ Dependencies:                │
│ • [module].service           │
│ • Create[MODULE]Request(type)│
│ • asyncHandler               │
│ • [module].types             │
└──────┬───────────────────────┘
       │
       ▼
┌──────────────────────────────┐
│ [module].service.ts          │
├──────────────────────────────┤
│ Dependencies:                │
│ • [MODULE] model             │
│ • Error classes              │
│ • Database utils             │
└──────┬───────────────────────┘
       │
       ▼
┌──────────────────────────────┐
│ models/[module].model.ts     │
├──────────────────────────────┤
│ Dependencies:                │
│ • Sequelize ORM              │
│ • Database config            │
│ • [module].types (optional)  │
└──────┬───────────────────────┘
       │
       ▼
    DATABASE
```

---

## Summary

**To add a new module:**

1. **Define schemas** in `validation/schemas.ts` → 5 min
2. **Create module structure** (types, service, controller, routes) → 15 min
3. **Apply validation middleware** to routes → 5 min
4. **Create model** to match schema constraints → 10 min
5. **Register routes** in main `routes.ts` → 1 min

**Total: ~36 minutes per module**

Everything else is **automatically integrated**:
- ✅ Validation
- ✅ Error handling
- ✅ Type safety
- ✅ Security (sanitization, rate limiting)
- ✅ Middleware (auth, errors)
