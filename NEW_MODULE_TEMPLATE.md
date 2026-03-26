# New Module Template

Copy this template and customize for your module. Replace `[MODULE]` with your module name.

---

## 1. Add Schemas to `validation/schemas.ts`

```typescript
/**
 * [MODULE] Schemas
 */
export const [MODULE]Schemas = {
  create: z.object({
    name: CommonValidators.stringField(1, 100, '[MODULE] name'),
    // Add more fields here
  }),

  update: z.object({
    name: CommonValidators.stringField(1, 100, '[MODULE] name').optional(),
    // Add more fields here
  }),
};

// Export types for controller type safety
export type Create[MODULE]Request = z.infer<typeof [MODULE]Schemas.create>;
export type Update[MODULE]Request = z.infer<typeof [MODULE]Schemas.update>;
```

---

## 2. Create `modules/[module]/[module].types.ts`

```typescript
export interface [MODULE] {
  id: string;
  // Add properties
  createdAt: Date;
  updatedAt: Date;
}
```

---

## 3. Create `modules/[module]/[module].service.ts`

```typescript
import { sequelize } from '../../config/database';
import { [MODULE] } from '../../models/[module].model';
import { NotFoundError, ForbiddenError } from '../../types/errors';

export async function get[MODULE]s(userId: string) {
  return [MODULE].findAll({ where: { userId } });
}

export async function get[MODULE](id: string) {
  const item = await [MODULE].findByPk(id);
  if (!item) throw new NotFoundError('[MODULE]');
  return item;
}

export async function create[MODULE](data: any, userId: string) {
  return [MODULE].create({ ...data, userId });
}

export async function update[MODULE](id: string, updates: any) {
  const item = await [MODULE].findByPk(id);
  if (!item) throw new NotFoundError('[MODULE]');
  return item.update(updates);
}

export async function delete[MODULE](id: string) {
  const item = await [MODULE].findByPk(id);
  if (!item) throw new NotFoundError('[MODULE]');
  return item.destroy();
}
```

---

## 4. Create `modules/[module]/[module].controller.ts`

```typescript
import { ApiResponse } from '@flowboard/shared';
import { AuthenticatedRequest } from '../../middlewares/auth.middleware';
import { Response } from 'express';
import { asyncHandler } from '../../utils/async-handler';
import {
  get[MODULE]s,
  get[MODULE],
  create[MODULE],
  update[MODULE],
  delete[MODULE],
} from './[module].service';
import type { Create[MODULE]Request, Update[MODULE]Request } from '../../validation';
import type { [MODULE] } from './[module].types';

export const getAll = asyncHandler(async (
  req: AuthenticatedRequest,
  res: Response<ApiResponse<[MODULE][]>>
) => {
  const userId = req.user!.userId;
  const data = await get[MODULE]s(userId);
  res.json({ success: true, data });
});

export const get = asyncHandler(async (
  req: AuthenticatedRequest,
  res: Response<ApiResponse<[MODULE] | null>>
) => {
  const { id } = req.params as { id: string };
  const data = await get[MODULE](id);
  res.json({ success: true, data });
});

export const create = asyncHandler(async (
  req: AuthenticatedRequest,
  res: Response<ApiResponse<[MODULE]>>
) => {
  const body = req.body as Create[MODULE]Request;
  const userId = req.user!.userId;
  const data = await create[MODULE](body, userId);
  res.status(201).json({ success: true, data });
});

export const update = asyncHandler(async (
  req: AuthenticatedRequest,
  res: Response<ApiResponse<[MODULE]>>
) => {
  const { id } = req.params as { id: string };
  const updates = req.body as Update[MODULE]Request;
  const data = await update[MODULE](id, updates);
  res.json({ success: true, data });
});

export const remove = asyncHandler(async (
  req: AuthenticatedRequest,
  res: Response<ApiResponse<null>>
) => {
  const { id } = req.params as { id: string };
  await delete[MODULE](id);
  res.status(204).json({ success: true, data: null });
});
```

---

## 5. Create `modules/[module]/[module].routes.ts`

```typescript
import { Router } from 'express';
import { requireAuth } from '../../middlewares/auth.middleware';
import { getAll, get, create, update, remove } from './[module].controller';
import { validateBody, validateParams } from '../../validation';
import { [MODULE]Schemas, ParamSchemas } from '../../validation/schemas';

const router = Router();

router.get('/', requireAuth, getAll);
router.get('/:id', requireAuth, validateParams(ParamSchemas.id), get);
router.post('/', requireAuth, validateBody([MODULE]Schemas.create), create);
router.patch('/:id', requireAuth, validateParams(ParamSchemas.id), validateBody([MODULE]Schemas.update), update);
router.delete('/:id', requireAuth, validateParams(ParamSchemas.id), remove);

export default router;
```

---

## 6. Update `routes.ts`

```typescript
import { Router } from 'express';
import authRoutes from './modules/auth/auth.routes';
import boardRoutes from './modules/board/board.routes';
import taskRoutes from './modules/task/task.routes';
import [module]Routes from './modules/[module]/[module].routes';  // Add this

const router = Router();

router.use('/auth', authRoutes);
router.use('/boards', boardRoutes);
router.use('/tasks', taskRoutes);
router.use('/[modules]', [module]Routes);  // Add this - use plural

export default router;
```

---

## 7. Create Model (Sequelize)

**File:** `models/[module].model.ts`

```typescript
import { DataTypes, Optional } from 'sequelize';
import { Model } from 'sequelize';
import { sequelize } from '../config/database';

interface [MODULE]Attributes {
  id: string;
  // Add properties
  userId: string;
  createdAt?: Date;
  updatedAt?: Date;
}

interface [MODULE]CreationAttributes extends Optional<[MODULE]Attributes, 'id'> {}

export class [MODULE] extends Model<[MODULE]Attributes, [MODULE]CreationAttributes> implements [MODULE]Attributes {
  public id!: string;
  public userId!: string;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

[MODULE].init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    // Add attributes
  },
  {
    sequelize,
    tableName: '[module]s', // Plural
  }
);
```

---

## Checklist

- [ ] Add schemas to `validation/schemas.ts`
- [ ] Export types from schemas
- [ ] Create `types.ts` file
- [ ] Create `service.ts` file with business logic
- [ ] Create `controller.ts` file with validated types
- [ ] Create `routes.ts` file with validation middleware
- [ ] Create model file in `models/`
- [ ] Register routes in main `routes.ts`
- [ ] Update main `associations.ts` if relationships exist
- [ ] Test with API client (Postman)

---

## Quick Commands

### Generate all files for a module:
```bash
# Create directory
mkdir -p apps/api/src/modules/[module]

# Create files (edit after)
touch apps/api/src/modules/[module]/[module].types.ts
touch apps/api/src/modules/[module]/[module].service.ts
touch apps/api/src/modules/[module]/[module].controller.ts
touch apps/api/src/modules/[module]/[module].routes.ts
touch apps/api/src/models/[module].model.ts
```

### Then:
1. Copy template code into each file
2. Replace `[MODULE]` with your module name (PascalCase)
3. Replace `[module]` with your module name (camelCase)
4. Customize fields and business logic
5. Add to `validation/schemas.ts`
6. Register in `routes.ts`

---

## Validation Patterns by Endpoint Type

### Standard CRUD (5 routes)
```typescript
GET    /resource           → getAll (optional validateQuery for pagination)
GET    /resource/:id       → get (validateParams)
POST   /resource           → create (validateBody)
PATCH  /resource/:id       → update (validateParams + validateBody)
DELETE /resource/:id       → remove (validateParams)
```

### With Nested Resources (7+ routes)
```typescript
GET    /resource/:id/sub           → getSubs (validateParams)
POST   /resource/:id/sub           → createSub (validateParams + validateBody)
PATCH  /resource/:id/sub/:subId   → updateSub (validateParams + validateBody)
DELETE /resource/:id/sub/:subId   → removeSub (validateParams)
```

### With Actions
```typescript
POST   /resource/:id/action        → performAction (validateParams + validateBody)
PATCH  /resource/:id/status        → updateStatus (validateParams + validateBody)
```

---

## Common Validations

```typescript
// String fields
name: CommonValidators.stringField(1, 100, 'Name'),

// Enums
status: z.enum(['ACTIVE', 'INACTIVE', 'PENDING']),
role: z.enum(['ADMIN', 'USER', 'GUEST']),

// Numbers
quantity: CommonValidators.positiveInt,
priority: z.number().min(1).max(10),

// Arrays
tags: CommonValidators.tags,
ids: z.array(CommonValidators.uuid).min(1),

// Dates
startDate: CommonValidators.dateString,
createdBefore: CommonValidators.dateString.optional(),

// Optional fields
description: CommonValidators.stringField(0, 500).optional(),
```
