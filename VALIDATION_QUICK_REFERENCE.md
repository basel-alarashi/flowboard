# Validation Quick Reference

## Most Used Validators

### Email & Auth
```typescript
CommonValidators.email          // RFC 5322, lowercase
CommonValidators.password       // 8+ chars, uppercase, lowercase, number, special
```

### Strings
```typescript
CommonValidators.name           // 1-100 chars, letters/spaces/hyphens/apostrophes
CommonValidators.stringField(min, max, 'Name')  // Custom length
CommonValidators.nonEmptyString // 1+ chars, trimmed
```

### Numbers
```typescript
CommonValidators.positiveInt    // > 0
CommonValidators.nonNegativeInt // >= 0
```

### IDs
```typescript
CommonValidators.uuid           // Valid UUID v4
```

### Arrays
```typescript
CommonValidators.tags           // Array<string>, max 10, each max 50 chars
```

---

## Quick Route Setup

```typescript
import { validateBody, validateParams } from '@validation';
import { AuthSchemas, ParamSchemas, TaskSchemas } from '@validation/schemas';

// Single validation
router.post('/login', validateBody(AuthSchemas.login), controller);

// Params + Body
router.patch('/tasks/:id', 
  validateParams(ParamSchemas.id),
  validateBody(TaskSchemas.update),
  controller
);

// With rate limiting
router.post('/register',
  rateLimit(RateLimitPresets.auth),
  validateBody(AuthSchemas.register),
  controller
);
```

---

## Quick Schema Usage

```typescript
// Create custom schema
const MySchema = z.object({
  name: CommonValidators.stringField(1, 100, 'Name'),
  email: CommonValidators.email,
  tags: CommonValidators.tags,
});

// Export type
export type MyRequest = z.infer<typeof MySchema>;

// Use in controller
export const handler = async (
  req: Request<{}, {}, MyRequest>,
  res: Response
) => {
  const { name, email, tags } = req.body; // Fully typed
};
```

---

## Error Response Format

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Request validation failed",
    "details": {
      "email": "error message",
      "password": "error message"
    }
  }
}
```

---

## Common Patterns

### Create Endpoint
```typescript
router.post(
  '/items',
  requireAuth,
  validateBody(ItemSchemas.create),
  rateLimit(RateLimitPresets.api),
  create
);
```

### Update Endpoint
```typescript
router.patch(
  '/items/:id',
  requireAuth,
  validateParams(ParamSchemas.id),
  validateBody(ItemSchemas.update),
  update
);
```

### Delete Endpoint
```typescript
router.delete(
  '/items/:id',
  requireAuth,
  validateParams(ParamSchemas.id),
  remove
);
```

---

## Files Reference

| File | Purpose |
|------|---------|
| `validation/schemas.ts` | All Zod schemas |
| `validation/middleware.ts` | Validation middleware |
| `validation/sanitizer.ts` | Input cleaning |
| `middlewares/rate-limit.middleware.ts` | Rate limiting |
| `types/errors.ts` | Error classes |

---

## Common Field Lengths

- **Email**: max 254 chars (RFC 5321)
- **Name**: 1-100 chars
- **Title/Name**: 1-200 chars
- **Description**: 0-2000 chars
- **Password**: 8-128 chars
- **Tags**: max 10, each 50 chars
- **Enum values**: LOW, MEDIUM, HIGH, URGENT

---

## Sanitization Functions

```typescript
sanitizeString(input)        // Remove HTML entities, null bytes
sanitizeEmail(input)         // Lowercase, trim
sanitizeObject(input)        // Recursively sanitize
stripHtmlTags(input)         // Remove <script>, etc.
normalizeWhitespace(input)   // Trim and normalize spaces
sanitizeFilename(input)      // Prevent directory traversal
trimDeep(input)              // Trim all strings
```

---

## Rate Limit Presets

| Preset | Window | Limit | Use |
|--------|--------|-------|-----|
| `auth` | 15 min | 10 | Login/register |
| `strict` | 1 min | 5 | Sensitive ops |
| `normal` | 1 min | 30 | Standard endpoints |
| `api` | 1 min | 50 | General API |
| `relaxed` | 1 min | 100 | High-volume |
