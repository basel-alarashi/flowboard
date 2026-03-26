# Adding a New Module with Validation

This guide walks you through adding a new module (e.g., `team`) to the Flowboard API with complete validation integration.

## Quick Summary

1. **Define schemas** in `validation/schemas.ts`
2. **Create module files** (routes, controller, service, types)
3. **Apply validation middleware** to routes
4. **Export schemas** as types for controllers
5. **Register routes** in main `routes.ts`

---

## Step-by-Step: Adding a "Team" Module

### Step 1: Define Validation Schemas

**File:** `apps/api/src/validation/schemas.ts`

Add your module schemas to the appropriate section or create a new one:

```typescript
/**
 * Team Schemas
 */
export const TeamSchemas = {
  create: z.object({
    name: CommonValidators.stringField(1, 100, 'Team name'),
    description: CommonValidators.stringField(0, 500, 'Description').optional(),
  }),

  update: z.object({
    name: CommonValidators.stringField(1, 100, 'Team name').optional(),
    description: CommonValidators.stringField(0, 500, 'Description').optional(),
  }),

  addMember: z.object({
    userId: CommonValidators.uuid,
    role: z.enum(['OWNER', 'ADMIN', 'MEMBER']).default('MEMBER'),
  }),

  updateMember: z.object({
    role: z.enum(['OWNER', 'ADMIN', 'MEMBER']),
  }),

  removeMember: z.object({
    userId: CommonValidators.uuid,
  }),
};

// Export types
export type CreateTeamRequest = z.infer<typeof TeamSchemas.create>;
export type UpdateTeamRequest = z.infer<typeof TeamSchemas.update>;
export type AddMemberRequest = z.infer<typeof TeamSchemas.addMember>;
export type UpdateMemberRequest = z.infer<typeof TeamSchemas.updateMember>;
export type RemoveMemberRequest = z.infer<typeof TeamSchemas.removeMember>;
```

### Step 2: Create Module Directory Structure

```
apps/api/src/modules/team/
├── team.controller.ts
├── team.routes.ts
├── team.service.ts
├── team.types.ts
└── index.ts (optional)
```

### Step 3: Create Module Types

**File:** `apps/api/src/modules/team/team.types.ts`

```typescript
export interface Team {
  id: string;
  name: string;
  description?: string;
  ownerId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface TeamMember {
  id: string;
  teamId: string;
  userId: string;
  role: 'OWNER' | 'ADMIN' | 'MEMBER';
  joinedAt: Date;
}
```

### Step 4: Create Module Service

**File:** `apps/api/src/modules/team/team.service.ts`

```typescript
import { sequelize } from '../../config/database';
import { Team } from '../../models/team.model'; // You'll need to create this model
import { TeamMember } from '../../models/team-member.model'; // And this one
import { NotFoundError, ForbiddenError } from '../../types/errors';

export async function getTeams(userId: string) {
  // Get teams where user is a member or owner
  return Team.findAll({
    include: [{
      model: TeamMember,
      as: 'members',
      where: { userId },
    }],
  });
}

export async function getTeam(id: string, userId: string) {
  const team = await Team.findByPk(id, {
    include: [{
      model: TeamMember,
      as: 'members',
    }],
  });

  if (!team) {
    throw new NotFoundError('Team');
  }

  // Check if user is a member
  const isMember = team.members?.some(m => m.userId === userId);
  if (!isMember) {
    throw new ForbiddenError('You are not a member of this team');
  }

  return team;
}

export async function createTeam(name: string, description: string | undefined, userId: string) {
  return sequelize.transaction(async (transaction) => {
    const team = await Team.create(
      { name, description, ownerId: userId },
      { transaction }
    );

    // Add creator as owner
    await TeamMember.create(
      {
        teamId: team.id,
        userId,
        role: 'OWNER',
      },
      { transaction }
    );

    return team;
  });
}

export async function updateTeam(id: string, updates: { name?: string; description?: string }, userId: string) {
  const team = await Team.findByPk(id);

  if (!team) {
    throw new NotFoundError('Team');
  }

  // Check if user is owner
  const isOwner = team.ownerId === userId;
  if (!isOwner) {
    throw new ForbiddenError('Only team owner can update team');
  }

  return team.update(updates);
}

export async function deleteTeam(id: string, userId: string) {
  const team = await Team.findByPk(id);

  if (!team) {
    throw new NotFoundError('Team');
  }

  // Check if user is owner
  if (team.ownerId !== userId) {
    throw new ForbiddenError('Only team owner can delete team');
  }

  return team.destroy();
}

export async function addTeamMember(teamId: string, userId: string, role: string, requesterId: string) {
  const team = await Team.findByPk(teamId);

  if (!team) {
    throw new NotFoundError('Team');
  }

  // Check if requester is admin or owner
  const requesterMember = await TeamMember.findOne({
    where: { teamId, userId: requesterId },
  });

  if (!requesterMember || !['ADMIN', 'OWNER'].includes(requesterMember.role)) {
    throw new ForbiddenError('Only admins can add members');
  }

  return TeamMember.create({
    teamId,
    userId,
    role,
  });
}

export async function removeTeamMember(teamId: string, userId: string, requesterId: string) {
  const team = await Team.findByPk(teamId);

  if (!team) {
    throw new NotFoundError('Team');
  }

  // Check if requester is owner
  if (team.ownerId !== requesterId) {
    throw new ForbiddenError('Only team owner can remove members');
  }

  const member = await TeamMember.findOne({
    where: { teamId, userId },
  });

  if (!member) {
    throw new NotFoundError('Team member');
  }

  return member.destroy();
}
```

### Step 5: Create Module Controller

**File:** `apps/api/src/modules/team/team.controller.ts`

```typescript
import { ApiResponse } from '@flowboard/shared';
import { AuthenticatedRequest } from '../../middlewares/auth.middleware';
import { Response } from 'express';
import { asyncHandler } from '../../utils/async-handler';
import {
  getTeams,
  getTeam,
  createTeam,
  updateTeam,
  deleteTeam,
  addTeamMember,
  removeTeamMember,
} from './team.service';
import type {
  CreateTeamRequest,
  UpdateTeamRequest,
  AddMemberRequest,
  UpdateMemberRequest,
  RemoveMemberRequest,
} from '../../validation';
import type { Team } from './team.types';

export const getAll = asyncHandler(async (
  req: AuthenticatedRequest,
  res: Response<ApiResponse<Team[]>>
) => {
  const userId = req.user!.userId;
  const data = await getTeams(userId);
  res.json({ success: true, data });
});

export const get = asyncHandler(async (
  req: AuthenticatedRequest,
  res: Response<ApiResponse<Team | null>>
) => {
  const { id } = req.params as { id: string };
  const userId = req.user!.userId;
  const data = await getTeam(id, userId);
  res.json({ success: true, data });
});

export const create = asyncHandler(async (
  req: AuthenticatedRequest,
  res: Response<ApiResponse<Team>>
) => {
  const { name, description } = req.body as CreateTeamRequest;
  const userId = req.user!.userId;
  const data = await createTeam(name, description, userId);
  res.status(201).json({ success: true, data });
});

export const update = asyncHandler(async (
  req: AuthenticatedRequest,
  res: Response<ApiResponse<Team>>
) => {
  const { id } = req.params as { id: string };
  const userId = req.user!.userId;
  const updates = req.body as UpdateTeamRequest;
  const data = await updateTeam(id, updates, userId);
  res.json({ success: true, data });
});

export const remove = asyncHandler(async (
  req: AuthenticatedRequest,
  res: Response<ApiResponse<null>>
) => {
  const { id } = req.params as { id: string };
  const userId = req.user!.userId;
  await deleteTeam(id, userId);
  res.status(204).json({ success: true, data: null });
});

export const addMember = asyncHandler(async (
  req: AuthenticatedRequest,
  res: Response<ApiResponse<any>>
) => {
  const { id } = req.params as { id: string };
  const { userId, role } = req.body as AddMemberRequest;
  const requesterId = req.user!.userId;
  const data = await addTeamMember(id, userId, role, requesterId);
  res.status(201).json({ success: true, data });
});

export const removeMember = asyncHandler(async (
  req: AuthenticatedRequest,
  res: Response<ApiResponse<null>>
) => {
  const { id, memberId } = req.params as { id: string; memberId: string };
  const requesterId = req.user!.userId;
  await removeTeamMember(id, memberId, requesterId);
  res.status(204).json({ success: true, data: null });
});
```

### Step 6: Create Module Routes

**File:** `apps/api/src/modules/team/team.routes.ts`

```typescript
import { Router } from 'express';
import { requireAuth } from '../../middlewares/auth.middleware';
import {
  getAll,
  get,
  create,
  update,
  remove,
  addMember,
  removeMember,
} from './team.controller';
import { validateBody, validateParams } from '../../validation';
import { TeamSchemas, ParamSchemas } from '../../validation/schemas';

const router = Router();

// Create secondary schema for team ID in params
const teamIdSchema = ParamSchemas.id.transform(obj => ({ id: obj.id })); // Reuse UUID validator

// Team CRUD
router.get('/', requireAuth, getAll);
router.get('/:id', requireAuth, validateParams(ParamSchemas.id), get);
router.post('/', requireAuth, validateBody(TeamSchemas.create), create);
router.patch('/:id', requireAuth, validateParams(ParamSchemas.id), validateBody(TeamSchemas.update), update);
router.delete('/:id', requireAuth, validateParams(ParamSchemas.id), remove);

// Team members
router.post('/:id/members', requireAuth, validateParams(ParamSchemas.id), validateBody(TeamSchemas.addMember), addMember);
router.delete('/:id/members/:memberId', requireAuth, validateParams(ParamSchemas.id), removeMember);

export default router;
```

### Step 7: Register Routes in Main Routes File

**File:** `apps/api/src/routes.ts`

```typescript
import { Router } from 'express';
import authRoutes from './modules/auth/auth.routes';
import boardRoutes from './modules/board/board.routes';
import taskRoutes from './modules/task/task.routes';
import teamRoutes from './modules/team/team.routes';  // Add this

const router = Router();

router.use('/auth', authRoutes);
router.use('/boards', boardRoutes);
router.use('/tasks', taskRoutes);
router.use('/teams', teamRoutes);  // Add this

export default router;
```

---

## General Pattern for Any New Module

### 1. **Define Schemas** (5 minutes)

```typescript
export const YourSchemas = {
  create: z.object({ /* fields */ }),
  update: z.object({ /* fields */ }),
  // ... other operations
};

export type CreateYourRequest = z.infer<typeof YourSchemas.create>;
```

### 2. **Create Service** (10-15 minutes)

- Pure business logic
- No `req`, `res`
- Handle database queries
- Throw appropriate error classes

### 3. **Create Controller** (5-10 minutes)

- Use `asyncHandler`
- Extract validated data from `req.body`
- Call service functions
- Return formatted responses
- Use type inference from schemas

### 4. **Create Routes** (5 minutes)

- Apply validation middleware before controller
- Use `validateBody()`, `validateParams()`, `validateQuery()`
- Reference schemas from validation module

### 5. **Register Routes** (1 minute)

- Add to main `routes.ts`

---

## Validation Middleware Pattern

### Standard CRUD Routes

```typescript
// GET all (no validation needed typically)
router.get('/', requireAuth, getAll);

// GET by ID
router.get('/:id', requireAuth, validateParams(ParamSchemas.id), get);

// POST create
router.post('/', requireAuth, validateBody(YourSchemas.create), create);

// PATCH update
router.patch('/:id', 
  requireAuth, 
  validateParams(ParamSchemas.id), 
  validateBody(YourSchemas.update), 
  update
);

// DELETE
router.delete('/:id', requireAuth, validateParams(ParamSchemas.id), remove);
```

### Nested Routes

```typescript
// POST nested resource
router.post('/:id/sub-resources',
  requireAuth,
  validateParams(ParamSchemas.id),
  validateBody(YourSchemas.createSub),
  createSub
);

// DELETE nested resource
router.delete('/:id/sub-resources/:subId',
  requireAuth,
  validateParams(z.object({ id: CommonValidators.uuid, subId: CommonValidators.uuid })),
  removeSub
);
```

### With Query Parameters

```typescript
router.get('/',
  requireAuth,
  validateQuery(QuerySchemas.pagination),
  getAll
);
```

---

## Validation Schemas Checklist

When creating schemas for a new module, include:

### ✅ Create Schema
- Required fields
- Field length constraints
- Field type validation
- Enum validation for choices

### ✅ Update Schema
- All fields optional
- Same validators as create (minus required)

### ✅ Custom Schemas
- Nested object validation
- Array validation
- Cross-field validation

```typescript
export const YourSchemas = {
  // CREATE - all required fields
  create: z.object({
    name: CommonValidators.stringField(1, 100, 'Name'),
    status: z.enum(['ACTIVE', 'INACTIVE']),
    tags: CommonValidators.tags,
  }),

  // UPDATE - all optional
  update: z.object({
    name: CommonValidators.stringField(1, 100, 'Name').optional(),
    status: z.enum(['ACTIVE', 'INACTIVE']).optional(),
    tags: CommonValidators.tags.optional(),
  }),

  // BULK operation
  bulkUpdate: z.object({
    ids: z.array(CommonValidators.uuid).min(1),
    status: z.enum(['ACTIVE', 'INACTIVE']),
  }),
};
```

---

## Model Integration

When creating module models (Sequelize), ensure they align with validation:

```typescript
import { DataTypes } from 'sequelize';
import { Model } from 'sequelize';
import { sequelize } from '../config/database';

export class Team extends Model {
  public id!: string;
  public name!: string;
  public description?: string;
  public ownerId!: string;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Team.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING(100),  // Match validation maxLength
      allowNull: false,
    },
    description: {
      type: DataTypes.STRING(500),  // Match validation maxLength
      allowNull: true,
    },
    ownerId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
  },
  {
    sequelize,
    tableName: 'teams',
  }
);
```

---

## Testing Validation

### Unit Test Example

```typescript
import { describe, it, expect } from 'vitest';
import { TeamSchemas } from '../validation/schemas';

describe('TeamSchemas.create', () => {
  it('should validate correct team creation', () => {
    const valid = {
      name: 'Engineering Team',
      description: 'Our engineering team',
    };
    expect(() => TeamSchemas.create.parse(valid)).not.toThrow();
  });

  it('should reject empty name', () => {
    const invalid = {
      name: '',
      description: 'No name',
    };
    expect(() => TeamSchemas.create.parse(invalid)).toThrow();
  });

  it('should accept optional description', () => {
    const valid = { name: 'Team' };
    expect(() => TeamSchemas.create.parse(valid)).not.toThrow();
  });
});
```

---

## Common Mistakes to Avoid

❌ **DON'T:**
1. Define validation in controllers instead of schemas
2. Skip validation on "internal" endpoints
3. Create separate validation files per module
4. Use manual `if` checks after Zod validation
5. Forget to export types from schemas
6. Mix validation logic with business logic

✅ **DO:**
1. Always add schemas to `validation/schemas.ts`
2. Apply middleware on every route
3. Keep all schemas in one organized place
4. Use Zod errors directly
5. Export types for controller type safety
6. Keep service layer pure

---

## Quick Reference: Team Module Files

```
validation/schemas.ts
├── TeamSchemas.create
├── TeamSchemas.update
├── TeamSchemas.addMember
└── ...

modules/team/
├── team.routes.ts (with validation middleware)
├── team.controller.ts (type-safe handlers)
├── team.service.ts (business logic)
├── team.types.ts (interfaces)
└── index.ts (exports)

models/
├── team.model.ts
└── team-member.model.ts

routes.ts (register /teams route)
```

---

## Summary

Adding a new module to the validation system:

1. **Schemas** → `validation/schemas.ts`
2. **Types** → `modules/<name>/types.ts`
3. **Service** → `modules/<name>/service.ts`
4. **Controller** → `modules/<name>/controller.ts` (use schema types)
5. **Routes** → `modules/<name>/routes.ts` (use validation middleware)
6. **Register** → `routes.ts` (add new router)

That's it! The validation system is automatically integrated.
