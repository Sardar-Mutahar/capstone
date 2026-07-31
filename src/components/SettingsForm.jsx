import React, { useState, useMemo, useCallback } from 'react';
import { Eye, EyeOff, Check, Loader2 } from 'lucide-react';
import {
  validateDisplayName,
  validateUsername,
  validateEmail,
  validatePassword,
  validateConfirmPassword,
  calculatePasswordStrength,
  validateForm,
} from '../utils/validation';

const COLORS = {
  background: '#F6F4F0',
  panel: '#FFFFFF',
  text: '#1B1E1F',
  success: '#0F766E',
  error: '#B0453A',
  border: '#DEDBD4',
  subtext: '#6B6660',
  strengthFair: '#C98A3E',
  strengthGood: '#7C9A64',
};

const FIELD_VALIDATORS = {
  displayName: (v) => validateDisplayName(v),
  username: (v) => validateUsername(v),
  email: (v) => validateEmail(v),
  password: (v) => validatePassword(v),
};

const initialFormData = {
  displayName: '',
  username: '',
  email: '',
  password: '',
  confirmPassword: '',
};

const initialNotifications = {
  productUpdates: true,
  securityAlerts: true,
  marketingEmails: false,
};

const STRENGTH_COLORS = [
  COLORS.error,
  COLORS.error,
  COLORS.strengthFair,
  COLORS.strengthGood,
  COLORS.success,
];

function Toggle({ id, label, description, checked, onChange }) {
  return (
    <div style={styles.toggleRow}>
      <div>
        <label htmlFor={id} style={styles.toggleLabel}>
          {label}
        </label>
        {description && <p style={styles.toggleDescription}>{description}</p>}
      </div>
      <button
        type="button"
        id={id}
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        style={{
          ...styles.toggleTrack,
          backgroundColor: checked ? COLORS.success : COLORS.border,
        }}
      >
        <span
          style={{
            ...styles.toggleThumb,
            transform: checked ? 'translateX(18px)' : 'translateX(0px)',
          }}
        />
      </button>
    </div>
  );
}

function FieldError({ id, message }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" style={styles.errorText}>
      {message}
    </p>
  );
}

export default function SettingsForm({ onSave }) {
  const [formData, setFormData] = useState(initialFormData);
  const [notifications, setNotifications] = useState(initialNotifications);
  const [touched, setTouched] = useState({});
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState('idle'); // idle | submitting | saved
  const [formError, setFormError] = useState('');

  const strength = useMemo(
    () => calculatePasswordStrength(formData.password),
    [formData.password]
  );

  const handleChange = useCallback((field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (status === 'saved') setStatus('idle');
  }, [status]);

  const runFieldValidation = useCallback(
    (field, currentFormData) => {
      let message = '';
      if (field === 'confirmPassword') {
        message = validateConfirmPassword(
          currentFormData.password,
          currentFormData.confirmPassword
        );
      } else if (FIELD_VALIDATORS[field]) {
        message = FIELD_VALIDATORS[field](currentFormData[field]);
      }
      setErrors((prev) => ({ ...prev, [field]: message }));
      return message;
    },
    []
  );

  const handleBlur = useCallback(
    (field) => {
      setTouched((prev) => ({ ...prev, [field]: true }));
      runFieldValidation(field, formData);
      // Re-check confirm password whenever password itself is blurred,
      // since its validity depends on both fields.
      if (field === 'password' && touched.confirmPassword) {
        runFieldValidation('confirmPassword', formData);
      }
    },
    [formData, runFieldValidation, touched.confirmPassword]
  );

  const handleSubmit = useCallback(
    (e) => {
      e.preventDefault();
      setTouched({
        displayName: true,
        username: true,
        email: true,
        password: true,
        confirmPassword: true,
      });

      const { errors: nextErrors, isValid } = validateForm(formData);
      setErrors(nextErrors);

      if (!isValid) {
        setFormError('Please fix the highlighted fields before saving.');
        return;
      }

      setFormError('');
      setStatus('submitting');

      // Simulate an async save.
      setTimeout(() => {
        setStatus('saved');
        if (onSave) {
          onSave({ ...formData, notifications });
        }
      }, 1000);
    },
    [formData, notifications, onSave]
  );

  const isSubmitting = status === 'submitting';
  const isSaved = status === 'saved';

  return (
    <div style={styles.page}>
      <div style={styles.panel}>
        <h1 style={styles.heading}>Account settings</h1>
        <p style={styles.subheading}>Update your profile, password, and notification preferences.</p>

        <form onSubmit={handleSubmit} noValidate>
          {/* Display Name */}
          <div style={styles.field}>
            <label htmlFor="displayName" style={styles.label}>
              Display Name
            </label>
            <input
              id="displayName"
              name="displayName"
              type="text"
              placeholder="Enter your display name"
              value={formData.displayName}
              onChange={(e) => handleChange('displayName', e.target.value)}
              onBlur={() => handleBlur('displayName')}
              aria-label="Display Name"
              aria-invalid={!!errors.displayName}
              aria-describedby={errors.displayName ? 'displayName-error' : undefined}
              style={inputStyle(errors.displayName && touched.displayName)}
            />
            {touched.displayName && (
              <FieldError id="displayName-error" message={errors.displayName} />
            )}
          </div>

          {/* Username */}
          <div style={styles.field}>
            <label htmlFor="username" style={styles.label}>
              Username
            </label>
            <input
              id="username"
              name="username"
              type="text"
              placeholder="Enter your username"
              value={formData.username}
              onChange={(e) => handleChange('username', e.target.value)}
              onBlur={() => handleBlur('username')}
              aria-label="Username"
              aria-invalid={!!errors.username}
              aria-describedby={errors.username ? 'username-error' : undefined}
              style={inputStyle(errors.username && touched.username)}
            />
            {touched.username && <FieldError id="username-error" message={errors.username} />}
          </div>

          {/* Email */}
          <div style={styles.field}>
            <label htmlFor="email" style={styles.label}>
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="you@example.com"
              value={formData.email}
              onChange={(e) => handleChange('email', e.target.value)}
              onBlur={() => handleBlur('email')}
              aria-label="Email"
              aria-invalid={!!errors.email}
              aria-describedby={errors.email ? 'email-error' : undefined}
              style={inputStyle(errors.email && touched.email)}
            />
            {touched.email && <FieldError id="email-error" message={errors.email} />}
          </div>

          {/* Password */}
          <div style={styles.field}>
            <label htmlFor="password" style={styles.label}>
              Password
            </label>
            <div style={styles.passwordWrapper}>
              <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Leave blank to keep current password"
                value={formData.password}
                onChange={(e) => handleChange('password', e.target.value)}
                onBlur={() => handleBlur('password')}
                aria-label="Password"
                aria-invalid={!!errors.password}
                aria-describedby={errors.password ? 'password-error' : undefined}
                style={{ ...inputStyle(errors.password && touched.password), paddingRight: 44 }}
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                style={styles.eyeButton}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            {formData.password && (
              <div style={styles.strengthWrapper} aria-hidden="false">
                <div style={styles.strengthBars}>
                  {[0, 1, 2, 3].map((i) => (
                    <span
                      key={i}
                      style={{
                        ...styles.strengthBar,
                        backgroundColor:
                          i < strength.score ? STRENGTH_COLORS[strength.score] : COLORS.border,
                      }}
                    />
                  ))}
                </div>
                <span style={styles.strengthLabel}>{strength.label}</span>
              </div>
            )}

            {touched.password && <FieldError id="password-error" message={errors.password} />}
          </div>

          {/* Confirm Password */}
          <div style={styles.field}>
            <label htmlFor="confirmPassword" style={styles.label}>
              Confirm Password
            </label>
            <input
              id="confirmPassword"
              name="confirmPassword"
              type={showPassword ? 'text' : 'password'}
              placeholder="Re-enter your new password"
              value={formData.confirmPassword}
              onChange={(e) => handleChange('confirmPassword', e.target.value)}
              onBlur={() => handleBlur('confirmPassword')}
              aria-label="Confirm Password"
              aria-invalid={!!errors.confirmPassword}
              aria-describedby={errors.confirmPassword ? 'confirmPassword-error' : undefined}
              style={inputStyle(errors.confirmPassword && touched.confirmPassword)}
            />
            {touched.confirmPassword && (
              <FieldError id="confirmPassword-error" message={errors.confirmPassword} />
            )}
          </div>

          {/* Notifications */}
          <fieldset style={styles.fieldset}>
            <legend style={styles.legend}>Notifications</legend>
            <Toggle
              id="notif-product"
              label="Product updates"
              description="News about features and improvements."
              checked={notifications.productUpdates}
              onChange={(v) => setNotifications((p) => ({ ...p, productUpdates: v }))}
            />
            <Toggle
              id="notif-security"
              label="Security alerts"
              description="Sign-in attempts and account changes."
              checked={notifications.securityAlerts}
              onChange={(v) => setNotifications((p) => ({ ...p, securityAlerts: v }))}
            />
            <Toggle
              id="notif-marketing"
              label="Marketing emails"
              description="Offers, tips, and promotions."
              checked={notifications.marketingEmails}
              onChange={(v) => setNotifications((p) => ({ ...p, marketingEmails: v }))}
            />
          </fieldset>

          {formError && (
            <p role="alert" style={{ ...styles.errorText, marginTop: 4 }}>
              {formError}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            style={{
              ...styles.submitButton,
              backgroundColor: isSaved ? COLORS.success : COLORS.text,
              opacity: isSubmitting ? 0.75 : 1,
              cursor: isSubmitting ? 'not-allowed' : 'pointer',
            }}
          >
            {isSubmitting && (
              <>
                <Loader2 size={16} style={styles.spinner} />
                Saving...
              </>
            )}
            {isSaved && !isSubmitting && (
              <>
                <Check size={16} />
                Saved!
              </>
            )}
            {!isSubmitting && !isSaved && 'Save changes'}
          </button>
        </form>
      </div>

      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}

function inputStyle(hasError) {
  return {
    ...styles.input,
    borderColor: hasError ? COLORS.error : COLORS.border,
  };
}

const styles = {
  page: {
    minHeight: '100vh',
    backgroundColor: COLORS.background,
    display: 'flex',
    justifyContent: 'center',
    padding: '48px 16px',
    fontFamily:
      '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    color: COLORS.text,
  },
  panel: {
    backgroundColor: COLORS.panel,
    border: `1px solid ${COLORS.border}`,
    borderRadius: 12,
    padding: '32px 36px',
    width: '100%',
    maxWidth: 440,
    boxShadow: '0 1px 2px rgba(27,30,31,0.04)',
  },
  heading: {
    fontSize: 22,
    fontWeight: 600,
    margin: 0,
  },
  subheading: {
    fontSize: 14,
    color: '#6B6660',
    marginTop: 6,
    marginBottom: 28,
  },
  field: {
    marginBottom: 20,
  },
  label: {
    display: 'block',
    fontSize: 13,
    fontWeight: 600,
    marginBottom: 6,
  },
  input: {
    width: '100%',
    boxSizing: 'border-box',
    padding: '10px 12px',
    fontSize: 14,
    borderRadius: 8,
    border: `1px solid ${COLORS.border}`,
    backgroundColor: '#FFFFFF',
    color: COLORS.text,
    outline: 'none',
  },
  passwordWrapper: {
    position: 'relative',
  },
  eyeButton: {
    position: 'absolute',
    right: 8,
    top: '50%',
    transform: 'translateY(-50%)',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    color: '#6B6660',
    display: 'flex',
    alignItems: 'center',
    padding: 6,
  },
  strengthWrapper: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
  },
  strengthBars: {
    display: 'flex',
    gap: 4,
    flex: 1,
  },
  strengthBar: {
    height: 4,
    flex: 1,
    borderRadius: 2,
    transition: 'background-color 150ms ease',
  },
  strengthLabel: {
    fontSize: 12,
    color: '#6B6660',
    minWidth: 44,
    textAlign: 'right',
  },
  errorText: {
    color: COLORS.error,
    fontSize: 12,
    marginTop: 6,
    marginBottom: 0,
  },
  fieldset: {
    border: `1px solid ${COLORS.border}`,
    borderRadius: 8,
    padding: '4px 16px',
    marginBottom: 24,
    marginTop: 8,
  },
  legend: {
    fontSize: 13,
    fontWeight: 600,
    padding: '0 6px',
  },
  toggleRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '14px 0',
    borderBottom: `1px solid ${COLORS.border}`,
    gap: 16,
  },
  toggleLabel: {
    fontSize: 14,
    fontWeight: 500,
    cursor: 'pointer',
  },
  toggleDescription: {
    fontSize: 12,
    color: '#6B6660',
    margin: '2px 0 0 0',
  },
  toggleTrack: {
    width: 40,
    height: 22,
    borderRadius: 11,
    border: 'none',
    position: 'relative',
    cursor: 'pointer',
    flexShrink: 0,
    padding: 2,
    transition: 'background-color 150ms ease',
  },
  toggleThumb: {
    display: 'block',
    width: 18,
    height: 18,
    borderRadius: '50%',
    backgroundColor: '#FFFFFF',
    transition: 'transform 150ms ease',
  },
  submitButton: {
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: '12px 16px',
    fontSize: 14,
    fontWeight: 600,
    color: '#FFFFFF',
    border: 'none',
    borderRadius: 8,
    transition: 'background-color 150ms ease, opacity 150ms ease',
  },
  spinner: {
    animation: 'spin 0.8s linear infinite',
  },
};