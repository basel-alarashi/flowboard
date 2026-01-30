type ValidationResult = {
    isValid: boolean;
    error: string;
};

export function validateEmail(email: string): ValidationResult {
    // Trim whitespace
    email = email.trim();

    // Check if empty
    if (!email) {
        return { isValid: false, error: 'Email is required' };
    }

    // Basic email regex pattern
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    // Check format
    if (!emailRegex.test(email)) {
        return { isValid: false, error: 'Invalid email format' };
    }

    // Check for common disposable email domains
    const disposableDomains = [
        'tempmail.com', 'mailinator.com', 'guerrillamail.com',
        '10minutemail.com', 'throwawaymail.com', 'yopmail.com'
    ];

    const domain = email.split('@')[1].toLowerCase();
    if (disposableDomains.some(d => domain.includes(d))) {
        return { isValid: false, error: 'Disposable email addresses are not allowed' };
    }

    // Check length
    if (email.length > 254) {
        return { isValid: false, error: 'Email is too long' };
    }

    // Check local part length (before @)
    const localPart = email.split('@')[0];
    if (localPart.length > 64) {
        return { isValid: false, error: 'Local part of email is too long' };
    }

    return { isValid: true, error: '' };
}