# Senior-Level Backend Validation Guide

This document outlines the comprehensive validation system implemented for the Flowboard API.

## Overview

The validation system follows enterprise best practices and consists of:

1. **Schema Validation** - Using Zod for type-safe validation
2. **Validation Middleware** - Express middleware for request validation
3. **Sanitization** - Input cleaning and security measures
4. **Rate Limiting** - Abuse prevention
5. **Error Handling** - Consistent error responses

---

## Architecture

### Directory Structure

```
src/
├── validation/
│   ├── schemas.ts          # Zod schemas for all DTOs
│   ├── middleware.ts       # Validation middleware
│   ├── sanitizer.ts        # Input sanitization utilities
│   └── index.ts            # Barrel export
├── middlewares/
│   ├── auth.middleware.ts
│   ├── error.middleware.ts
│   └── rate-limit.middleware.ts
├── types/
│   └── errors.ts           # Custom error classes
└── modules/
    ├── auth/
    ├── board/
    └── task/
```

---

## 1. Schema Validation with Zod

### Common Validators

The `CommonValidators` object provides reusable field validators:

```typescript
import { CommonValidators, AuthSchemas } from '@validation';

// Email validation
.email              // RFC 5322 compliant, lowercase

// Password validation
.password           // 8+ chars, uppercase, lowercase, number, special char

// String fields
.nonEmptyString     // Non-empty with trim
.stringField(min, max, 'Field Name')  // Custom length constraints

// Numeric fields
.positiveInt        // Positive integers
.nonNegativeInt     // 0 or positive

// UUID validation
.uuid               // Valid UUID v4

// Arrays and tags
.tags               // Max 10 tags, each max 50 chars
```

### Pre-built Schema Collections

#### Authentication Schemas

```typescript
import { AuthSchemas } from '@validation';

// Register user
AuthSchemas.register
// { email, name, password }

// Login user
AuthSchemas.login
// { email, password }

// Update profile
AuthSchemas.updateProfile
// { name?, email? }
```

#### Board Schemas

```typescript
import { BoardSchemas } from '@validation';

// Create board
BoardSchemas.create
// { name, description? }

// Update board
BoardSchemas.update
// { name?, description? }

// Reorder columns
BoardSchemas.reorderColumns
// { boardId, columns: [{ id, order }] }
```

#### Task Schemas

```typescript
import { TaskSchemas } from '@validation';

// Create task
TaskSchemas.create
// { columnId, title, order, description?, priority, dueDate?, 
//   estimatedHours?, tags? }

// Update task
TaskSchemas.update
// All fields optional

// Move task
TaskSchemas.move
// { columnId, order }
```

---

## 2. Validation Middleware

### Usage in Routes

Apply validation middleware to routes:

```typescript
import { Router } from 'express';
import { validateBody, validateParams } from '@validation';
import { AuthSchemas, ParamSchemas } from '@validation/schemas';

const router = Router();

// Single validation - body only
router.post('/register', 
  validateBody(AuthSchemas.register), 
  registerController
);

// Parameter validation
router.get('/:id', 
  validateParams(ParamSchemas.id), 
  getController
);

// Multiple validations
router.patch('/:id',
  validateParams(ParamSchemas.id),
  validateBody(TaskSchemas.update),
  updateController
);

export default router;
```

### Middleware Functions

#### `validateBody(schema)`
Validates request body against a Zod schema.

```typescript
router.post('/auth/login', validateBody(AuthSchemas.login), loginController);
```

#### `validateParams(schema)`
Validates URL parameters.

```typescript
router.get('/boards/:id', validateParams(ParamSchemas.id), getBoardController);
```

#### `validateQuery(schema)`
Validates query string parameters.

```typescript
router.get('/tasks', validateQuery(QuerySchemas.pagination), getTasksController);
```

#### `validateMultiple(validators)`
Validates multiple parts of request simultaneously.

```typescript
router.patch('/tasks/:id',
  validateMultiple({
    params: ParamSchemas.id,
    body: TaskSchemas.update,
    query: QuerySchemas.filter
  }),
  updateTaskController
);
```

### Error Responses

Validation errors are automatically caught and formatted:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Request validation failed",
    "details": {
      "email": "Must be a valid email address",
      "password": "Password must contain at least one uppercase letter"
    }
  }
}
```

---

## 3. Sanitization

### Using Sanitizers

```typescript
import { 
  sanitizeString, 
  sanitizeEmail, 
  sanitizeObject,
  stripHtmlTags 
} from '@validation/sanitizer';

// Sanitize single string
const clean = sanitizeString(userInput); // Removes HTML entities, null bytes

// Sanitize email
const email = sanitizeEmail(userInput); // Lowercase, trim

// Sanitize entire object
const data = sanitizeObject({ name, email, bio });

// Remove HTML tags
const text = stripHtmlTags(userInput); // Removes <script>, etc.

// Prevent SQL injection patterns
if (isSuspiciousInput(userInput)) {
  throw new ValidationError('Invalid input detected');
}
```

### Sanitization Utilities

- `sanitizeString()` - Remove/escape harmful characters
- `sanitizeEmail()` - Lowercase and trim
- `sanitizeUrl()` - Validate URL protocol
- `stripHtmlTags()` - Remove HTML/script tags
- `normalizeWhitespace()` - Trim and normalize spaces
- `sanitizeFilename()` - Prevent directory traversal
- `sanitizeNumber()` - Validate numeric input
- `sanitizeStringArray()` - Clean array of strings
- `sanitizeObject()` - Recursively sanitize objects
- `trimDeep()` - Trim all strings recursively

---

## 4. Rate Limiting

### Pre-built Configurations

```typescript
import { rateLimit, RateLimitPresets } from '@middlewares/rate-limit.middleware';

// Auth endpoints (strict)
router.post('/login', 
  rateLimit(RateLimitPresets.auth), 
  loginController
);

// API endpoints (normal)
router.post('/tasks',
  rateLimit(RateLimitPresets.api),
  createTaskController
);

// Custom configuration
router.get('/expensive-operation',
  rateLimit({
    windowMs: 60 * 1000,      // 1 minute
    maxRequests: 10,          // 10 requests max
    message: 'Too many requests'
  }),
  expensiveOperationController
);
```

### Available Presets

| Preset | Window | Limit | Use Case |
|--------|--------|-------|----------|
| `strict` | 1 min | 5 | Sensitive operations |
| `normal` | 1 min | 30 | Standard endpoints |
| `relaxed` | 1 min | 100 | High-volume endpoints |
| `auth` | 15 min | 10 | Login/register (brute force prevention) |
| `api` | 1 min | 50 | General API endpoints |

### Rate Limit Headers

All rate-limited responses include headers:

```
X-RateLimit-Limit: 50
X-RateLimit-Remaining: 42
X-RateLimit-Reset: 1234567890
Retry-After: 45
```

---

## 5. Custom Validators

### Creating Custom Field Validators

```typescript
import { z } from 'zod';

// Custom phone validator
const phoneValidator = z
  .string()
  .regex(/^\+?[1-9]\d{1,14}$/, 'Invalid phone number')
  .describe('International E.164 format');

// Custom date range validator
const futureDateValidator = z
  .coerce.date()
  .min(new Date(), 'Date must be in the future')
  .describe('Date in future');

// Custom enum with custom message
const priorityValidator = z
  .enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT'])
  .describe('Task priority level');
```

### Creating Custom Schemas

```typescript
import { z } from 'zod';
import { CommonValidators } from '@validation/schemas';

export const CustomSchemas = {
  createUser: z.object({
    email: CommonValidators.email,
    phone: phoneValidator,
    name: CommonValidators.name,
    birthDate: z.coerce.date(),
    preferences: z.object({
      notifications: z.boolean().default(true),
      language: z.enum(['en', 'es', 'fr']).default('en'),
    }),
  }),

  updateSettings: z.object({
    theme: z.enum(['light', 'dark']).optional(),
    timezone: z.string().min(1).optional(),
    emailNotifications: z.boolean().optional(),
  }).strict(), // Reject unknown properties
};
```

### Strict Mode (Recommended)

Use `.strict()` to reject unknown properties:

```typescript
const schema = z.object({
  name: z.string(),
  email: z.string(),
}).strict(); // Will reject any additional properties

// ❌ Fails - 'phone' is not allowed
schema.parse({ name: 'John', email: 'john@example.com', phone: '123' });

// ✅ Passes
schema.parse({ name: 'John', email: 'john@example.com' });
```

---

## 6. Implementation Best Practices

### ✅ DO

1. **Always validate at the route level**
   ```typescript
   router.post('/tasks', validateBody(TaskSchemas.create), controller);
   ```

2. **Use type inference from schemas**
   ```typescript
   type CreateTaskRequest = z.infer<typeof TaskSchemas.create>;
   export const create = async (req: Request<{}, {}, CreateTaskRequest>) => {
     // req.body is now fully typed
   };
   ```

3. **Combine param and body validation**
   ```typescript
   router.patch('/:id',
     validateParams(ParamSchemas.id),
     validateBody(TaskSchemas.update),
     controller
   );
   ```

4. **Use rate limiting on sensitive endpoints**
   ```typescript
   router.post('/auth/login', rateLimit(RateLimitPresets.auth), controller);
   router.post('/auth/register', rateLimit(RateLimitPresets.auth), controller);
   ```

5. **Sanitize before storing in database**
   ```typescript
   const cleanData = sanitizeObject(req.body);
   await User.create(cleanData);
   ```

### ❌ DON'T

1. ❌ Skip validation on any endpoint
2. ❌ Perform manual validation in controllers
3. ❌ Use `any` types - leverage Zod's type inference
4. ❌ Trust user input without sanitization
5. ❌ Catch validation errors manually - let middleware handle it
6. ❌ Store unsanitized user input in database

---

## 7. Error Handling

### Validation Error Response Format

All validation errors follow this format:

```typescript
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Request validation failed",
    "details": {
      "email": "Must be a valid email address",
      "password": "Password must contain at least one uppercase letter",
      "name": "Name must not exceed 100 characters"
    }
  }
}
```

### Rate Limit Error Response

```typescript
HTTP/1.1 429 Too Many Requests
X-RateLimit-Remaining: 0
Retry-After: 45

{
  "success": false,
  "error": {
    "code": "RATE_LIMIT_EXCEEDED",
    "message": "Too many requests, please try again later"
  }
}
```

---

## 8. Adding Validation to New Endpoints

### Step-by-Step Guide

1. **Define schema in `validation/schemas.ts`**
   ```typescript
   const newSchema = z.object({
     field1: CommonValidators.stringField(1, 100),
     field2: z.number().positive(),
   });
   ```

2. **Add to appropriate schema collection**
   ```typescript
   export const CustomSchemas = {
     // ... existing schemas
     new: newSchema,
   };
   ```

3. **Apply validation to route**
   ```typescript
   router.post('/endpoint', validateBody(CustomSchemas.new), controller);
   ```

4. **Use type in controller**
   ```typescript
   type NewRequest = z.infer<typeof CustomSchemas.new>;
   export const handler = async (req: Request<{}, {}, NewRequest>) => {
     const { field1, field2 } = req.body; // Fully typed
   };
   ```

---

## 9. Testing Validation

### Unit Testing Schemas

```typescript
import { describe, it, expect } from 'vitest';
import { AuthSchemas } from '@validation/schemas';

describe('AuthSchemas.register', () => {
  it('should validate correct input', () => {
    const valid = {
      email: 'user@example.com',
      name: 'John Doe',
      password: 'SecurePass123!',
    };
    expect(() => AuthSchemas.register.parse(valid)).not.toThrow();
  });

  it('should reject invalid email', () => {
    const invalid = {
      email: 'not-an-email',
      name: 'John Doe',
      password: 'SecurePass123!',
    };
    expect(() => AuthSchemas.register.parse(invalid)).toThrow();
  });

  it('should reject weak password', () => {
    const invalid = {
      email: 'user@example.com',
      name: 'John Doe',
      password: 'weak',
    };
    expect(() => AuthSchemas.register.parse(invalid)).toThrow();
  });
});
```

---

## 10. Migration from Old Validation

### Before (Manual Validation)

```typescript
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    throw new Error('Email and password required');
  }

  if (!email.includes('@')) {
    throw new Error('Invalid email');
  }

  // ... rest of handler
});
```

### After (Zod Validation)

```typescript
// Route
router.post('/login', validateBody(AuthSchemas.login), login);

// Controller
export const login = asyncHandler(async (req: Request<{}, {}, LoginRequest>, res) => {
  const { email, password } = req.body; // Already validated
  
  // ... rest of handler - validation is guaranteed
});
```

---

## 11. Performance Considerations

- **Schemas are cached** - Zod compiles schemas on first use
- **Validation runs synchronously** - Fast enough for most use cases
- **Rate limiting is memory-based** - Use Redis in production for distributed systems
- **Sanitization is O(n)** - Scales with input size

---

## 12. Security Considerations

✅ **Included:**
- SQL injection pattern detection
- HTML/script tag removal
- XSS prevention through sanitization
- Rate limiting for brute force prevention
- Input length validation
- Type validation and coercion
- URL protocol validation

⚠️ **Additional Measures:**
- Use parameterized queries (already done with Sequelize)
- HTTPS only in production
- CORS configuration
- Helmet.js for security headers
- CSRF protection for state-changing operations

---

## Summary

This validation system provides:

- ✅ Type-safe validation with Zod
- ✅ Reusable schema definitions
- ✅ Middleware-based validation
- ✅ Comprehensive sanitization
- ✅ Rate limiting
- ✅ Consistent error handling
- ✅ Enterprise-grade security
- ✅ Easy to test and maintain

For questions or to add new validators, refer to `validation/schemas.ts` and `validation/middleware.ts`.
