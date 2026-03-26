import { z } from 'zod';

/**
 * Common field validators (reusable across the application)
 */
export const CommonValidators = {
  // Email with RFC 5322 compliance
  email: z
    .string()
    .min(1, 'Email is required')
    .email('Must be a valid email address')
    .toLowerCase()
    .trim(),

  // Strong password requirements
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password must not exceed 128 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number')
    .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character'),

  // User name validation
  name: z
    .string()
    .min(1, 'Name is required')
    .max(100, 'Name must not exceed 100 characters')
    .trim()
    .refine(
      (name) => /^[a-zA-Z\s'-]+$/.test(name),
      'Name can only contain letters, spaces, hyphens, and apostrophes'
    ),

  // UUID validation
  uuid: z
    .string()
    .uuid('Must be a valid UUID'),

  // Enum value validation
  enumValue: (values: string[], fieldName: string) =>
    z
      .string()
      .refine(
        (val) => values.includes(val),
        `${fieldName} must be one of: ${values.join(', ')}`
      ),

  // String with length constraints
  stringField: (minLength = 1, maxLength = 255, fieldName = 'Field') =>
    z
      .string()
      .min(minLength, `${fieldName} must be at least ${minLength} characters`)
      .max(maxLength, `${fieldName} must not exceed ${maxLength} characters`)
      .trim(),

  // Non-empty string
  nonEmptyString: z
    .string()
    .min(1, 'This field cannot be empty')
    .trim(),

  // URL validation
  url: z
    .string()
    .url('Must be a valid URL'),

  // Date validation
  dateString: z
    .string()
    .refine(
      (date) => !isNaN(Date.parse(date)),
      'Must be a valid date'
    )
    .transform((date) => new Date(date)),

  // Numeric string validation
  numericString: (fieldName = 'Field') =>
    z
      .string()
      .refine(
        (val) => !isNaN(Number(val)),
        `${fieldName} must be numeric`
      )
      .transform((val) => Number(val)),

  // Positive integer
  positiveInt: z
    .number()
    .int('Must be an integer')
    .positive('Must be a positive number'),

  // Non-negative integer
  nonNegativeInt: z
    .number()
    .int('Must be an integer')
    .nonnegative('Must not be negative'),

  // Tags validation (array of strings)
  tags: z
    .array(
      z.string().min(1, 'Tag cannot be empty').max(50, 'Tag too long').trim()
    )
    .max(10, 'Cannot have more than 10 tags')
    .optional()
    .default([]),
};

/**
 * Authentication Schemas
 */
export const AuthSchemas = {
  register: z.object({
    email: CommonValidators.email,
    name: CommonValidators.name,
    password: CommonValidators.password,
  }),

  login: z.object({
    email: CommonValidators.email,
    password: z.string().min(1, 'Password is required'),
  }),

  refreshToken: z.object({
    refreshToken: z.string().min(1, 'Refresh token is required'),
  }),

  updateProfile: z.object({
    name: CommonValidators.name.optional(),
    email: CommonValidators.email.optional(),
  }),
};

/**
 * Board Schemas
 */
export const BoardSchemas = {
  create: z.object({
    name: CommonValidators.stringField(1, 100, 'Board name'),
    description: CommonValidators.stringField(0, 500, 'Description').optional(),
  }),

  update: z.object({
    name: CommonValidators.stringField(1, 100, 'Board name').optional(),
    description: CommonValidators.stringField(0, 500, 'Description').optional(),
  }),

  reorderColumns: z.object({
    boardId: CommonValidators.uuid,
    columns: z
      .array(
        z.object({
          id: CommonValidators.uuid,
          order: CommonValidators.nonNegativeInt,
        })
      )
      .min(1, 'At least one column must be provided')
      .refine(
        (columns) => {
          const orders = columns.map((c) => c.order);
          return new Set(orders).size === orders.length;
        },
        'Column orders must be unique'
      ),
  }),
};

/**
 * Column Schemas
 */
export const ColumnSchemas = {
  create: z.object({
    boardId: CommonValidators.uuid,
    title: CommonValidators.stringField(1, 100, 'Column title'),
    order: CommonValidators.nonNegativeInt,
  }),

  update: z.object({
    title: CommonValidators.stringField(1, 100, 'Column title').optional(),
  }),
};

/**
 * Task Schemas
 */
export const TaskSchemas = {
  create: z.object({
    columnId: CommonValidators.uuid,
    title: CommonValidators.stringField(1, 200, 'Task title'),
    order: CommonValidators.nonNegativeInt,
    description: CommonValidators.stringField(0, 2000, 'Description').optional(),
    priority: CommonValidators.enumValue(
      ['LOW', 'MEDIUM', 'HIGH', 'URGENT'],
      'Priority'
    ),
    dueDate: CommonValidators.dateString.optional(),
    estimatedHours: z
      .number()
      .nonnegative('Estimated hours must not be negative')
      .max(1000, 'Estimated hours seems too high')
      .optional(),
    tags: CommonValidators.tags,
  }),

  update: z.object({
    title: CommonValidators.stringField(1, 200, 'Task title').optional(),
    description: CommonValidators.stringField(0, 2000, 'Description').optional(),
    priority: CommonValidators.enumValue(
      ['LOW', 'MEDIUM', 'HIGH', 'URGENT'],
      'Priority'
    ).optional(),
    dueDate: CommonValidators.dateString.optional(),
    estimatedHours: z
      .number()
      .nonnegative('Estimated hours must not be negative')
      .max(1000, 'Estimated hours seems too high')
      .optional(),
    tags: CommonValidators.tags,
  }),

  move: z.object({
    columnId: CommonValidators.uuid,
    order: CommonValidators.nonNegativeInt,
  }),

  bulkUpdate: z.object({
    tasks: z
      .array(
        z.object({
          id: CommonValidators.uuid,
          order: CommonValidators.nonNegativeInt,
        })
      )
      .min(1, 'At least one task must be provided')
      .refine(
        (tasks) => {
          const orders = tasks.map((t) => t.order);
          return new Set(orders).size === orders.length;
        },
        'Task orders must be unique'
      ),
  }),
};

/**
 * Query string validators
 */
export const QuerySchemas = {
  pagination: z.object({
    page: z.coerce.number().int().positive('Page must be positive').default(1),
    limit: z.coerce
      .number()
      .int()
      .positive('Limit must be positive')
      .max(100, 'Limit cannot exceed 100')
      .default(20),
  }),

  search: z.object({
    q: z.string().max(200, 'Search query too long').optional(),
  }),

  filter: z.object({
    status: z.string().optional(),
    priority: z.string().optional(),
    sortBy: z.enum(['createdAt', 'updatedAt', 'name', 'priority']).optional(),
    sortOrder: z.enum(['asc', 'desc']).default('desc'),
  }),
};

/**
 * ID parameter validator
 */
export const ParamSchemas = {
  id: z.object({
    id: CommonValidators.uuid,
  }),

  boardId: z.object({
    boardId: CommonValidators.uuid,
  }),

  taskId: z.object({
    taskId: CommonValidators.uuid,
  }),
};

/**
 * Type exports for using schemas as type validators
 */
export type RegisterRequest = z.infer<typeof AuthSchemas.register>;
export type LoginRequest = z.infer<typeof AuthSchemas.login>;
export type CreateBoardRequest = z.infer<typeof BoardSchemas.create>;
export type UpdateBoardRequest = z.infer<typeof BoardSchemas.update>;
export type CreateTaskRequest = z.infer<typeof TaskSchemas.create>;
export type UpdateTaskRequest = z.infer<typeof TaskSchemas.update>;
export type MoveTaskRequest = z.infer<typeof TaskSchemas.move>;
