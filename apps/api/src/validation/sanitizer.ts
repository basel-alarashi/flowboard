/**
 * Sanitization utilities for cleaning and securing user input
 * Following OWASP guidelines for input validation and sanitization
 */

/**
 * Sanitize a string by removing/escaping potentially harmful characters
 */
export const sanitizeString = (input: string): string => {
  if (typeof input !== 'string') return '';

  return input
    .trim()
    // Remove null bytes
    .replace(/\0/g, '')
    // Escape HTML entities
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
};

/**
 * Sanitize email by lowercasing and trimming
 */
export const sanitizeEmail = (email: string): string => {
  return email.toLowerCase().trim().replace(/\s+/g, '');
};

/**
 * Sanitize URL to prevent injection attacks
 */
export const sanitizeUrl = (url: string): string => {
  try {
    const parsed = new URL(url);
    // Only allow http and https protocols
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      return '';
    }
    return parsed.toString();
  } catch {
    return '';
  }
};

/**
 * Remove HTML/script tags from input
 */
export const stripHtmlTags = (input: string): string => {
  return input.replace(/<[^>]*>/g, '');
};

/**
 * Remove leading/trailing whitespace and normalize internal whitespace
 */
export const normalizeWhitespace = (input: string): string => {
  return input
    .trim()
    .replace(/\s+/g, ' ');
};

/**
 * Sanitize filename to prevent directory traversal
 */
export const sanitizeFilename = (filename: string): string => {
  return filename
    .replace(/\.\./g, '')
    .replace(/[\/\\]/g, '')
    .replace(/\0/g, '')
    .substring(0, 255);
};

/**
 * Sanitize number input
 */
export const sanitizeNumber = (input: any): number | null => {
  const num = Number(input);
  return isNaN(num) ? null : num;
};

/**
 * Sanitize array of strings
 */
export const sanitizeStringArray = (input: unknown[]): string[] => {
  if (!Array.isArray(input)) return [];

  return input
    .filter((item): item is string => typeof item === 'string')
    .map(sanitizeString);
};

/**
 * Sanitize object recursively
 */
export const sanitizeObject = <T extends Record<string, any>>(obj: T): T => {
  if (!obj || typeof obj !== 'object') return obj;

  const sanitized = { ...obj } as any;

  for (const key in sanitized) {
    const value = sanitized[key];

    if (typeof value === 'string') {
      sanitized[key] = sanitizeString(value);
    } else if (Array.isArray(value)) {
      sanitized[key] = value.map((item: any) =>
        typeof item === 'string' ? sanitizeString(item) : item
      );
    } else if (value !== null && typeof value === 'object') {
      sanitized[key] = sanitizeObject(value);
    }
  }

  return sanitized as T;
};

/**
 * Validate and sanitize UUID
 */
export const sanitizeUuid = (uuid: string): string => {
  const trimmed = uuid.trim();
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(trimmed) ? trimmed : '';
};

/**
 * Trim request data to prevent storing unnecessary whitespace
 */
export const trimDeep = <T extends Record<string, any>>(obj: T): T => {
  if (!obj || typeof obj !== 'object') return obj;

  const trimmed = { ...obj } as any;

  for (const key in trimmed) {
    const value = trimmed[key];

    if (typeof value === 'string') {
      trimmed[key] = value.trim();
    } else if (Array.isArray(value)) {
      trimmed[key] = value.map((item: any) =>
        typeof item === 'string' ? item.trim() : item
      );
    } else if (value !== null && typeof value === 'object') {
      trimmed[key] = trimDeep(value);
    }
  }

  return trimmed as T;
};

/**
 * Limit string length to prevent buffer overflow attacks
 */
export const limitStringLength = (input: string, maxLength: number): string => {
  return typeof input === 'string'
    ? input.substring(0, maxLength)
    : '';
};

/**
 * Rate limiter key generator
 */
export const generateRateLimitKey = (req: any, prefix: string = ''): string => {
  const ip = req.ip || req.connection?.remoteAddress || 'unknown';
  const userId = req.user?.userId || 'anonymous';
  return `${prefix}:${ip}:${userId}`;
};

/**
 * Check for common SQL injection patterns
 * (Note: Use parameterized queries as primary defense)
 */
export const isSuspiciousInput = (input: string): boolean => {
  if (typeof input !== 'string') return false;

  const suspiciousPatterns = [
    /(\bunion\b.*\bselect\b|\bselect\b.*\bfrom\b)/i,
    /(\bdrop\b|\bdelete\b|\btruncate\b)/i,
    /(\bexec\b|\bexecute\b|\bscript\b)/i,
    /(<script|javascript:|onerror=)/i,
  ];

  return suspiciousPatterns.some((pattern) => pattern.test(input));
};

/**
 * Sanitize and validate entire request data
 */
export const sanitizeRequestData = <T extends Record<string, any>>(data: T): T => {
  const sanitized = sanitizeObject(data);
  return trimDeep(sanitized);
};
