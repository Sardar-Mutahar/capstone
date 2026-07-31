// Pure validation helpers for the settings form.
// Kept framework-agnostic (no React) so they're trivial to unit test.

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const USERNAME_REGEX = /^[A-Za-z0-9_]+$/;

export function validateDisplayName(value) {
  const v = (value || '').trim();
  if (!v) return 'Display name is required.';
  if (v.length < 2) return 'Display name must be at least 2 characters.';
  if (v.length > 40) return 'Display name must be 40 characters or fewer.';
  return '';
}

export function validateUsername(value) {
  const v = (value || '').trim();
  if (!v) return 'Username is required.';
  if (v.length < 3 || v.length > 20) return 'Username must be 3-20 characters.';
  if (!USERNAME_REGEX.test(v)) return 'Username can only contain letters, numbers, and underscores.';
  return '';
}

export function validateEmail(value) {
  const v = (value || '').trim();
  if (!v) return 'Email is required.';
  if (!EMAIL_REGEX.test(v)) return 'Enter a valid email address.';
  return '';
}

export function validatePassword(value) {
  const v = value || '';
  if (!v) return ''; // optional — blank keeps the current password
  if (v.length < 8) return 'Password must be at least 8 characters.';
  if (!/[A-Z]/.test(v)) return 'Password needs at least 1 uppercase letter.';
  if (!/[0-9]/.test(v)) return 'Password needs at least 1 number.';
  return '';
}

export function validateConfirmPassword(password, confirmPassword) {
  const p = password || '';
  const c = confirmPassword || '';
  if (!p) {
    if (c) return 'Enter a new password above, or clear this field.';
    return '';
  }
  if (!c) return 'Please confirm your new password.';
  if (c !== p) return 'Passwords do not match.';
  return '';
}

export function calculatePasswordStrength(password) {
  const v = password || '';
  if (!v) return { score: 0, label: 'Weak' };

  let score = 0;
  if (v.length >= 8) score += 1;
  if (/[A-Z]/.test(v)) score += 1;
  if (/[0-9]/.test(v)) score += 1;
  if (/[^A-Za-z0-9]/.test(v) || v.length >= 12) score += 1;

  const labels = ['Weak', 'Weak', 'Fair', 'Good', 'Strong'];
  return { score, label: labels[score] };
}

export function validateForm(formData) {
  const errors = {
    displayName: validateDisplayName(formData.displayName),
    username: validateUsername(formData.username),
    email: validateEmail(formData.email),
    password: validatePassword(formData.password),
    confirmPassword: validateConfirmPassword(formData.password, formData.confirmPassword),
  };

  const isValid = Object.values(errors).every((err) => !err);
  return { errors, isValid };
}

