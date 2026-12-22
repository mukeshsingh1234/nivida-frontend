import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { LoginForm, type LoginFormProps } from './LoginForm';

const binding = (name: string) => ({ name, onChange: vi.fn(), onBlur: vi.fn(), ref: vi.fn() });

function renderForm(props: Partial<LoginFormProps> = {}) {
  const handlers = {
    onSubmitEmail: vi.fn((event: { preventDefault: () => void }) => event.preventDefault()),
    onSubmitCode: vi.fn((event: { preventDefault: () => void }) => event.preventDefault()),
    onChangeEmail: vi.fn(),
    onResendCode: vi.fn(),
  };
  render(
    <LoginForm
      step="email"
      emailInput={binding('email')}
      codeInput={binding('code')}
      {...handlers}
      {...props}
    />,
  );
  return handlers;
}

describe('LoginForm: email step', () => {
  it('shows the wordmark, the title and a labelled email field', () => {
    renderForm();
    expect(screen.getByText('Nivida')).toHaveClass('text-wordmark', 'text-primary-500');
    expect(screen.getByRole('heading', { level: 1, name: 'Sign in' })).toBeInTheDocument();
    const email = screen.getByRole('textbox', { name: 'Email' });
    expect(email).toHaveAttribute('type', 'email');
    expect(email).toHaveAttribute('autocomplete', 'email');
    expect(screen.queryByRole('textbox', { name: '6-digit code' })).toBeNull();
  });

  it('submits with the Send code button', async () => {
    const user = userEvent.setup();
    const { onSubmitEmail } = renderForm();
    await user.click(screen.getByRole('button', { name: 'Send code' }));
    expect(onSubmitEmail).toHaveBeenCalledOnce();
  });

  it('shows the field error under the email', () => {
    renderForm({ emailError: 'Enter a valid email address.' });
    const email = screen.getByRole('textbox', { name: 'Email' });
    expect(email).toHaveAttribute('aria-invalid', 'true');
    expect(email).toHaveAccessibleDescription('Enter a valid email address.');
  });

  it('shows a busy button while sending', () => {
    renderForm({ submitting: true });
    const button = screen.getByRole('button', { name: /Sending code/ });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-busy', 'true');
  });

  it('shows other errors in an alert above the form', () => {
    renderForm({ formError: 'Too many codes requested. Try again after an hour.' });
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Too many codes requested. Try again after an hour.',
    );
    expect(screen.getByRole('alert')).toHaveClass('bg-danger-bg', 'text-danger');
  });
});

describe('LoginForm: code step', () => {
  const codeStep: Partial<LoginFormProps> = {
    step: 'code',
    email: 'owner@sharmabuilders.in',
    notice: 'If this email can sign in, we have sent a 6-digit code.',
  };

  it('names the email, shows the backend notice and a one-time-code field', () => {
    renderForm(codeStep);
    expect(
      screen.getByText('Enter the 6-digit code sent to owner@sharmabuilders.in.'),
    ).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(
      'If this email can sign in, we have sent a 6-digit code.',
    );
    const code = screen.getByRole('textbox', { name: '6-digit code' });
    expect(code).toHaveAttribute('autocomplete', 'one-time-code');
    expect(code).toHaveAttribute('inputmode', 'numeric');
    expect(code).toHaveAttribute('maxlength', '6');
    expect(code).toHaveAccessibleDescription('The code works for 10 minutes.');
  });

  it('falls back to "your email" without an email', () => {
    renderForm({ step: 'code' });
    expect(screen.getByText('Enter the 6-digit code sent to your email.')).toBeInTheDocument();
  });

  it('submits, changes the email and resends the code', async () => {
    const user = userEvent.setup();
    const handlers = renderForm(codeStep);
    await user.click(screen.getByRole('button', { name: 'Sign in' }));
    await user.click(screen.getByRole('button', { name: 'Use another email' }));
    await user.click(screen.getByRole('button', { name: 'Send a new code' }));
    expect(handlers.onSubmitCode).toHaveBeenCalledOnce();
    expect(handlers.onChangeEmail).toHaveBeenCalledOnce();
    expect(handlers.onResendCode).toHaveBeenCalledOnce();
  });

  it('shows the code error under the code field', () => {
    renderForm({ ...codeStep, codeError: 'The code is wrong or has expired. Request a new one.' });
    expect(screen.getByRole('textbox', { name: '6-digit code' })).toHaveAccessibleDescription(
      'The code is wrong or has expired. Request a new one.',
    );
  });

  it('shows busy buttons while signing in and resending', () => {
    renderForm({ ...codeStep, submitting: true, resending: true });
    expect(screen.getByRole('button', { name: /Signing in/ })).toBeDisabled();
    expect(screen.getByRole('button', { name: /Sending…/ })).toBeDisabled();
  });
});
