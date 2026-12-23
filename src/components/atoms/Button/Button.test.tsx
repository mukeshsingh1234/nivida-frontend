import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Bookmark } from 'lucide-react';
import { describe, expect, it, vi } from 'vitest';

import { Button } from './Button';

describe('Button', () => {
  it('renders a type="button" primary button with its label', () => {
    render(<Button>Save tender</Button>);
    const button = screen.getByRole('button', { name: 'Save tender' });
    expect(button).toHaveAttribute('type', 'button');
    expect(button).toHaveClass('bg-primary-600', 'text-on-primary', 'h-10');
  });

  it.each([
    ['secondary', 'bg-surface'],
    ['outline', 'border-border-strong'],
    ['ghost', 'bg-transparent'],
    ['danger', 'bg-danger'],
  ] as const)('has the %s variant', (variant, cls) => {
    render(<Button variant={variant}>Act</Button>);
    expect(screen.getByRole('button')).toHaveClass(cls);
  });

  it('has a small size and a full-width option', () => {
    render(
      <Button size="sm" fullWidth>
        Filters
      </Button>,
    );
    expect(screen.getByRole('button')).toHaveClass('h-8', 'w-full');
  });

  it('calls onClick from mouse and keyboard', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Save tender</Button>);

    await user.click(screen.getByRole('button'));
    screen.getByRole('button').focus();
    await user.keyboard('{Enter}');
    await user.keyboard(' ');

    expect(onClick).toHaveBeenCalledTimes(3);
  });

  it('shows a decorative icon before the label', () => {
    const { container } = render(<Button icon={Bookmark}>Save</Button>);
    const svg = container.querySelector('svg');
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg).toHaveAttribute('width', '16');
    expect(screen.getByRole('button', { name: 'Save' })).toBeInTheDocument();
  });

  it('is disabled and does not fire clicks', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <Button disabled onClick={onClick}>
        Save tender
      </Button>,
    );
    await user.click(screen.getByRole('button'));
    expect(screen.getByRole('button')).toBeDisabled();
    expect(onClick).not.toHaveBeenCalled();
  });

  it('while loading: disabled, busy, spinner and the loading label as its name', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const { container } = render(
      <Button loading loadingLabel="Saving…" icon={Bookmark} onClick={onClick}>
        Save tender
      </Button>,
    );
    const button = screen.getByRole('button', { name: 'Saving…' });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-busy', 'true');
    expect(container.querySelector('.nv-spinner')).toBeInTheDocument();
    expect(container.querySelector('svg')).not.toBeInTheDocument();
    // The normal label stays in the layout (invisible) so the width does not change.
    expect(screen.getByText('Save tender')).toHaveClass('invisible');
    await user.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('keeps its label when loading without a loading label', () => {
    render(<Button loading>Save tender</Button>);
    expect(screen.getByRole('button', { name: 'Save tender' })).toBeDisabled();
  });

  it('hides the loading label when not loading', () => {
    render(<Button loadingLabel="Saving…">Save tender</Button>);
    expect(screen.getByRole('button', { name: 'Save tender' })).not.toHaveAttribute('aria-busy');
    expect(screen.getByText('Saving…')).toHaveClass('invisible');
  });

  it('can be a submit button', () => {
    render(<Button type="submit">Send code</Button>);
    expect(screen.getByRole('button')).toHaveAttribute('type', 'submit');
  });

  it('can be a choice that is on or off', () => {
    const { rerender } = render(<Button variant="outline">Relevant</Button>);
    expect(screen.getByRole('button')).not.toHaveAttribute('aria-pressed');
    rerender(
      <Button variant="outline" pressed={false} pressedTone="success">
        Relevant
      </Button>,
    );
    expect(screen.getByRole('button', { pressed: false })).toHaveClass('bg-surface');
    rerender(
      <Button variant="outline" pressed pressedTone="success">
        Relevant
      </Button>,
    );
    expect(screen.getByRole('button', { pressed: true })).toHaveClass('bg-success-bg');
    expect(screen.getByRole('button')).not.toHaveClass('bg-surface');
  });
});
