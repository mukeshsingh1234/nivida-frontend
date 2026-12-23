import { Button } from '@/components/atoms/Button';
import { PublicCard } from '@/components/molecules/PublicCard';
import { FormError } from '@/components/molecules/shared/form';

export interface UnsubscribeCardProps {
  channel: { type: 'email' | 'whatsapp'; address: string };
  alreadyOff: boolean;
  /** The choice being sent. */
  sending?: 'channel' | 'all';
  error?: string;
  onStop: (scope: 'channel' | 'all') => void;
}

/** Stop alerts on one channel or on all of them (design-system.md, UnsubscribeCard). */
export function UnsubscribeCard({
  channel,
  alreadyOff,
  sending,
  error,
  onStop,
}: UnsubscribeCardProps) {
  const place = channel.type === 'email' ? 'this email' : 'this WhatsApp number';
  return (
    <PublicCard title={alreadyOff ? 'Alerts are already off' : 'Stop tender alerts?'}>
      <p className="break-words text-body text-ink-muted">
        {alreadyOff
          ? `You don't get Nivida alerts on ${channel.address}. You can also stop them on your other channels.`
          : `Nivida sends alerts about new tenders to ${channel.address}.`}
      </p>
      <FormError>{error}</FormError>
      <div className="flex flex-col gap-2">
        {alreadyOff ? null : (
          <Button
            fullWidth
            loading={sending === 'channel'}
            loadingLabel="Stopping…"
            disabled={sending !== undefined}
            onClick={() => onStop('channel')}
          >
            Stop alerts on {place}
          </Button>
        )}
        <Button
          variant="outline"
          fullWidth
          loading={sending === 'all'}
          loadingLabel="Stopping…"
          disabled={sending !== undefined}
          onClick={() => onStop('all')}
        >
          Stop all alerts
        </Button>
      </div>
    </PublicCard>
  );
}
