import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import SettingsForm from '../SettingsForm';
import {
  validateDisplayName,
  validateUsername,
  validateEmail,
  validatePassword,
  validateConfirmPassword,
  calculatePasswordStrength,
  validateForm,
} from '../validation';

describe('validation logic', () => {
  test('validateDisplayName enforces required + length bounds', () => {
    expect(validateDisplayName('')).toMatch(/required/i);
    expect(validateDisplayName('A')).toMatch(/at least 2/i);
    expect(validateDisplayName('A'.repeat(41))).toMatch(/40 characters/i);
    expect(validateDisplayName('Alex')).toBe('');
  });

  test('validateUsername enforces length + allowed characters', () => {
    expect(validateUsername('')).toMatch(/required/i);
    expect(validateUsername('ab')).toMatch(/3-20/i);
    expect(validateUsername('a'.repeat(21))).toMatch(/3-20/i);
    expect(validateUsername('bad name!')).toMatch(/letters, numbers/i);
    expect(validateUsername('good_user_123')).toBe('');
  });

  test('validateEmail enforces required + format', () => {
    expect(validateEmail('')).toMatch(/required/i);
    expect(validateEmail('not-an-email')).toMatch(/valid email/i);
    expect(validateEmail('a@b')).toMatch(/valid email/i);
    expect(validateEmail('user@example.com')).toBe('');
  });

  test('validatePassword is optional but enforces rules when filled', () => {
    expect(validatePassword('')).toBe('');
    expect(validatePassword('short1')).toMatch(/8 characters/i);
    expect(validatePassword('alllowercase1')).toMatch(/uppercase/i);
    expect(validatePassword('NoNumberHere')).toMatch(/number/i);
    expect(validatePassword('GoodPass123')).toBe('');
  });

  test('validateConfirmPassword matches against password', () => {
    expect(validateConfirmPassword('', '')).toBe('');
    expect(validateConfirmPassword('', 'stray')).toMatch(/enter a new password/i);
    expect(validateConfirmPassword('Secret123', '')).toMatch(/confirm/i);
    expect(validateConfirmPassword('Secret123', 'Different1')).toMatch(/do not match/i);
    expect(validateConfirmPassword('Secret123', 'Secret123')).toBe('');
  });

  test('calculatePasswordStrength scores 0-4 with matching labels', () => {
    expect(calculatePasswordStrength('')).toEqual({ score: 0, label: 'Weak' });
    expect(calculatePasswordStrength('short')).toEqual({ score: 0, label: 'Weak' });
    expect(calculatePasswordStrength('longenough')).toEqual({ score: 1, label: 'Weak' });
    expect(calculatePasswordStrength('Longenough1')).toEqual({ score: 3, label: 'Good' });
    expect(calculatePasswordStrength('Longenough1!')).toEqual({ score: 4, label: 'Strong' });
  });

  test('validateForm aggregates all field errors and reports overall validity', () => {
    const { errors, isValid } = validateForm({
      displayName: '',
      username: 'ab',
      email: 'bad',
      password: '',
      confirmPassword: '',
    });
    expect(isValid).toBe(false);
    expect(errors.displayName).toMatch(/required/i);
    expect(errors.username).toMatch(/3-20/i);
    expect(errors.email).toMatch(/valid email/i);

    const valid = validateForm({
      displayName: 'Alex Doe',
      username: 'alex_doe',
      email: 'alex@example.com',
      password: '',
      confirmPassword: '',
    });
    expect(valid.isValid).toBe(true);
  });
});

describe('SettingsForm component', () => {
  test('shows validation errors on submit when required fields are empty', async () => {
    render(<SettingsForm />);
    fireEvent.click(screen.getByRole('button', { name: /save changes/i }));

    expect(await screen.findByText(/display name is required/i)).toBeInTheDocument();
    expect(screen.getByText(/username is required/i)).toBeInTheDocument();
    expect(screen.getByText(/email is required/i)).toBeInTheDocument();
    expect(screen.getByText(/please fix the highlighted fields/i)).toBeInTheDocument();
  });

  test('validates a single field on blur', async () => {
    render(<SettingsForm />);
    const email = screen.getByLabelText('Email');
    fireEvent.change(email, { target: { value: 'not-an-email' } });
    fireEvent.blur(email);

    expect(await screen.findByText(/enter a valid email address/i)).toBeInTheDocument();
  });

  test('toggling show/hide password changes the input type', async () => {
    const user = userEvent.setup();
    render(<SettingsForm />);
    const password = screen.getByLabelText('Password');
    expect(password).toHaveAttribute('type', 'password');

    await user.click(screen.getByLabelText(/show password/i));
    expect(password).toHaveAttribute('type', 'text');
  });

  test('updates the password strength label as the user types', async () => {
    const user = userEvent.setup();
    render(<SettingsForm />);
    const password = screen.getByLabelText('Password');

    await user.type(password, 'Longenough1!');
    expect(await screen.findByText('Strong')).toBeInTheDocument();
  });

  test('submits successfully with valid data and calls onSave', async () => {
    const onSave = jest.fn();
    const user = userEvent.setup();
    render(<SettingsForm onSave={onSave} />);

    await user.type(screen.getByLabelText('Display Name'), 'Alex Doe');
    await user.type(screen.getByLabelText('Username'), 'alex_doe');
    await user.type(screen.getByLabelText('Email'), 'alex@example.com');

    await user.click(screen.getByRole('button', { name: /save changes/i }));

    expect(screen.getByRole('button', { name: /saving/i })).toBeDisabled();

    await waitFor(
      () => expect(screen.getByRole('button', { name: /saved/i })).toBeInTheDocument(),
      { timeout: 2000 }
    );

    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({
        displayName: 'Alex Doe',
        username: 'alex_doe',
        email: 'alex@example.com',
        notifications: {
          productUpdates: true,
          securityAlerts: true,
          marketingEmails: false,
        },
      })
    );
  });

  test('blocks submission when passwords do not match', async () => {
    const onSave = jest.fn();
    const user = userEvent.setup();
    render(<SettingsForm onSave={onSave} />);

    await user.type(screen.getByLabelText('Display Name'), 'Alex Doe');
    await user.type(screen.getByLabelText('Username'), 'alex_doe');
    await user.type(screen.getByLabelText('Email'), 'alex@example.com');
    await user.type(screen.getByLabelText('Password'), 'GoodPass123');
    await user.type(screen.getByLabelText('Confirm Password'), 'Mismatch1');

    await user.click(screen.getByRole('button', { name: /save changes/i }));

    expect(await screen.findByText(/passwords do not match/i)).toBeInTheDocument();
    expect(onSave).not.toHaveBeenCalled();
  });

  test('toggles a notification switch', async () => {
    const user = userEvent.setup();
    render(<SettingsForm />);
    const marketing = screen.getByLabelText('Marketing emails');
    expect(marketing).toHaveAttribute('aria-checked', 'false');

    await user.click(marketing);
    expect(marketing).toHaveAttribute('aria-checked', 'true');
  });
});