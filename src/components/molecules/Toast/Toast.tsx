'use client';

import { CircleAlert, CircleCheck } from 'lucide-react';
import { useEffect } from 'react';

import { Button } from '@/components/atoms/Button';
import { Icon } from '@/components/atoms/Icon';
import { cn } from '@/lib/cn';

export const TOAST_SUCCESS_MS = 5_000;

export interface ToastProps {
  tone: 'success' | 'danger';
  /** Shown as it is; for errors, the backend error.message. */
  message: string;
  /** For example { label: 'Retry', onClick: retry }. */
  action?: { label: string; onClick: () => void };
  onDismiss: () => void;
}

/**
 * A short message about an action that just finished (design-system.md, Toast).
 * Success closes itself after 5 seconds; danger stays until it is dismissed or acted on.
 */
export function Toast({ tone, message, action, onDismiss }: ToastProps) {
  useEffect(() => {
    if (tone !== 'success') return;
    const timer = setTimeout(onDismiss, TOAST_SUCCESS_MS);
    return () => clearTimeout(timer);
  }, [tone, message, onDismiss]);

  return (
    <div
      role={tone === 'success' ? 'status' : 'alert'}
      className="fixed inset-x-4 bottom-4 z-10 flex max-w-sm items-start gap-2 rounded-lg border border-border bg-surface p-3 shadow-md md:left-auto md:right-8 md:w-full"
    >
      <span className={cn('pt-1', tone === 'success' ? 'text-success' : 'text-danger')}>
        <Icon icon={tone === 'success' ? CircleCheck : CircleAlert} />
      </span>
      <p className="flex-1 pt-1 text-body-sm text-ink">{message}</p>
      {action && (
        <Button variant="ghost" size="sm" onClick={action.onClick}>
          {action.label}
        </Button>
      )}
      <Button variant="ghost" size="sm" onClick={onDismiss}>
        Dismiss
      </Button>
    </div>
  );
}
