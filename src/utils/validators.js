/**
 * Form and data validators.
 */

export function validateEmail(email) {
  if (!email) return 'Email is required.';
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!re.test(email)) return 'Please enter a valid email address.';
  return '';
}

export function validatePassword(password) {
  if (!password) return 'Password is required.';
  if (password.length < 8) return 'Password must be at least 8 characters.';
  return '';
}

export function getPasswordStrength(password) {
  if (!password) return { score: 0, label: '', color: '' };

  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[a-z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  if (score <= 2) return { score: 1, label: 'Weak', color: 'bg-red-500' };
  if (score <= 4) return { score: 2, label: 'Fair', color: 'bg-yellow-500' };
  if (score <= 5) return { score: 3, label: 'Good', color: 'bg-blue-500' };
  return { score: 4, label: 'Strong', color: 'bg-green-500' };
}

export function validateName(name) {
  if (!name || !name.trim()) return 'Name is required.';
  if (name.trim().length < 2) return 'Name must be at least 2 characters.';
  return '';
}

export function validateAnalysisText(text) {
  if (!text || !text.trim()) return 'Please write something before analysing.';
  if (text.trim().length < 20) return 'Please write at least 20 characters for a meaningful analysis.';
  if (text.length > 2000) return 'Text must not exceed 2000 characters.';
  return '';
}

export function validateLogField(value, min, max, fieldName) {
  if (value === '' || value === null || value === undefined) return `${fieldName} is required.`;
  const num = Number(value);
  if (isNaN(num)) return `${fieldName} must be a number.`;
  if (num < min || num > max) return `${fieldName} must be between ${min} and ${max}.`;
  return '';
}
