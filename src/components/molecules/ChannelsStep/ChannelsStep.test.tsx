import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { ChannelsStep, type ChannelsStepProps, type OnboardingChannel } from '.';

const binding = (name: string) => ({ name, onChange: vi.fn(), onBlur: vi.fn(), ref: vi.fn() });
const whatsapp: OnboardingChannel = {
  id: 32,
  type: 'whatsapp',
  address: '+919876543210',
  verified: false,
};
const email: OnboardingChannel = {
  id: 31,
  type: 'email',
  address: 'owner@sharmabuilders.in',
  verified: true,
};

function renderStep(props: Partial<ChannelsStepProps> = {}) {
  const prevent = (event: { preventDefault: () => void }) => event.preventDefault();
  const handlers = {
    onAdd: vi.fn(prevent),
    onVerify: vi.fn(prevent),
    onEnterCode: vi.fn(),
    onCancelVerify: vi.fn(),
    onFinish: vi.fn(),
  };
  render(
    <ChannelsStep
      channels={[]}
      type="whatsapp"
      typeField={binding('type')}
      addressField={binding('address')}
      codeField={binding('code')}
      {...handlers}
      {...props}
    />,
  );
  return { ...handlers, user: userEvent.setup() };
}

describe('ChannelsStep', () => {
  it('asks for a WhatsApp number and can be skipped', async () => {
    const { user, onAdd, onFinish } = renderStep();
    expect(screen.queryByRole('list', { name: 'Your channels' })).not.toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'WhatsApp number' })).toHaveAttribute('type', 'tel');
    expect(screen.getByText(/Without a verified channel you get no alerts/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Send code' }));
    expect(onAdd).toHaveBeenCalledOnce();
    await user.click(screen.getByRole('button', { name: 'Skip for now' }));
    expect(onFinish).toHaveBeenCalledOnce();
  });

  it('asks for an email address when the type is email', () => {
    renderStep({ type: 'email', errors: { address: 'This channel is already added.' } });
    const address = screen.getByRole('textbox', { name: 'Email address' });
    expect(address).toHaveAttribute('type', 'email');
    expect(address).toHaveAccessibleDescription('This channel is already added.');
  });

  it('asks for the code sent to a new channel', async () => {
    const { user, onVerify, onCancelVerify } = renderStep({
      channels: [whatsapp],
      verifying: whatsapp,
    });
    expect(screen.getByText('Not verified')).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: '6-digit code' })).toHaveAccessibleDescription(
      'Sent to +919876543210 on WhatsApp.',
    );
    expect(screen.queryByRole('button', { name: 'Skip for now' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Verify' }));
    expect(onVerify).toHaveBeenCalledOnce();
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onCancelVerify).toHaveBeenCalledOnce();
  });

  it('opens the code form again for a channel that is not verified', async () => {
    const { user, onEnterCode } = renderStep({ channels: [email, whatsapp] });
    await user.click(screen.getByRole('button', { name: 'Enter code' }));
    expect(onEnterCode).toHaveBeenCalledWith(whatsapp);
  });

  it('shows a wrong code under the field and is busy while verifying', () => {
    renderStep({
      verifying: whatsapp,
      submitting: true,
      errors: { code: "That code didn't match. Check the latest message we sent." },
    });
    expect(screen.getByRole('textbox', { name: '6-digit code' })).toHaveAccessibleDescription(
      "That code didn't match. Check the latest message we sent.",
    );
    expect(screen.getByRole('button', { name: /Verifying…/ })).toBeDisabled();
  });

  it('leads to the dashboard once a channel is verified', async () => {
    const { user, onFinish } = renderStep({ channels: [email] });
    expect(screen.getByText('Verified')).toBeInTheDocument();
    expect(screen.queryByText(/Without a verified channel/)).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Go to dashboard' }));
    expect(onFinish).toHaveBeenCalledOnce();
  });
});
