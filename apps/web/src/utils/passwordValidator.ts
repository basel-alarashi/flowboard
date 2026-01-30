type ValidationResult = {
    isValid: boolean;
    error: string;
};

export function validatePassword(password: string): ValidationResult {
    const minLength = 8;
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumbers = /\d/.test(password);
    const hasSpecialChar = /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password);

    if (password.length < minLength) {
        return {
            isValid: false,
            error: `Password must be at least ${minLength} characters long`
        };
    }

    if (!hasUpperCase) {
        return {
            isValid: false,
            error: 'Password must contain at least one uppercase letter'
        };
    }

    if (!hasLowerCase) {
        return {
            isValid: false,
            error: 'Password must contain at least one lowercase letter'
        };
    }

    if (!hasNumbers) {
        return {
            isValid: false,
            error: 'Password must contain at least one number'
        };
    }

    if (!hasSpecialChar) {
        return {
            isValid: false,
            error: 'Password must contain at least one special character'
        };
    }

    // Check for common passwords
    const commonPasswords = [
        'password', '123456', '12345678', 'qwerty', 'abc123',
        'password1', 'admin', 'welcome', 'monkey', 'letmein'
    ];

    if (commonPasswords.includes(password.toLowerCase())) {
        return {
            isValid: false,
            error: 'This password is too common. Please choose a stronger one.'
        };
    }

    return {
        isValid: true,
        error: 'Password is strong!'
    };
}