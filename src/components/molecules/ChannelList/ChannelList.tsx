import { Clock } from 'lucide-react';

import { Badge } from '@/components/atoms/Badge';
import { Button } from '@/components/atoms/Button';
import { Select } from '@/components/atoms/Select';
import { Switch } from '@/components/atoms/Switch';
import { CHANNEL_LABEL, type ChannelType } from '@/components/molecules/ChannelForms';
import { ConfirmAction } from '@/components/molecules/ConfirmAction';
import { FormField } from '@/components/molecules/FormField';

export type AlertTiming = 'instant' | 'daily';

const TIMING_OPTIONS: { value: AlertTiming; label: string }[] = [
  { value: 'instant', label: 'At once' },
  { value: 'daily', label: 'Once a day, at 8:00 am' },
];

/** One item of GET /me/channels (api-contracts.md). */
export interface ChannelListItem {
  id: number;
  type: ChannelType;
  address: string;
  verified: boolean;
  enabled: boolean;
  timing: AlertTiming;
}

export interface ChannelListProps {
  channels: ChannelListItem[];
  onToggle: (channel: ChannelListItem, enabled: boolean) => void;
  onTimingChange: (channel: ChannelListItem, timing: AlertTiming) => void;
  /** Opens the code form for a channel that is not verified yet. */
  onEnterCode: (channel: ChannelListItem) => void;
  /** The channel whose "Remove" question is open. */
  removingId?: number;
  onRemovingChange: (id: number | undefined) => void;
  onRemove: (channel: ChannelListItem) => void;
  /** A removal is running. */
  removeBusy?: boolean;
}

/** The alert channels in Settings, each with its on/off switch (design-system.md, ChannelList). */
export function ChannelList({
  channels,
  onToggle,
  onTimingChange,
  onEnterCode,
  removingId,
  onRemovingChange,
  onRemove,
  removeBusy = false,
}: ChannelListProps) {
  return (
    <ul
      aria-label="Your channels"
      className="divide-y divide-border rounded-lg border border-border"
    >
      {channels.map((channel) => {
        const label = CHANNEL_LABEL[channel.type];
        return (
          <li key={channel.id} className="flex flex-col gap-2 p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="flex min-w-0 flex-col">
                <span className="text-label text-ink">{label}</span>
                <span className="break-all text-body-sm text-ink-muted">{channel.address}</span>
              </span>
              {channel.verified ? (
                <Switch
                  label={`Alerts on ${label}, ${channel.address}`}
                  checked={channel.enabled}
                  onChange={(enabled) => onToggle(channel, enabled)}
                />
              ) : (
                <span className="flex flex-wrap items-center gap-2">
                  <Badge tone="warning" icon={Clock}>
                    Not verified
                  </Badge>
                  <Button variant="outline" size="sm" onClick={() => onEnterCode(channel)}>
                    Enter code
                  </Button>
                </span>
              )}
            </div>
            {channel.enabled ? (
              <div className="md:max-w-xs">
                <FormField
                  label={`When to send on ${label}`}
                  help={
                    channel.timing === 'daily'
                      ? 'A tender that closes before the next email is sent at once.'
                      : undefined
                  }
                >
                  {(field) => (
                    <Select
                      {...field}
                      options={TIMING_OPTIONS}
                      value={channel.timing}
                      onChange={({ target }) =>
                        onTimingChange(channel, target.value as AlertTiming)
                      }
                    />
                  )}
                </FormField>
              </div>
            ) : null}
            <ConfirmAction
              label="Remove"
              subject={`${label}, ${channel.address}`}
              question={`Remove ${channel.address}? To use it again you need a new code.`}
              confirmLabel="Remove channel"
              open={removingId === channel.id}
              onOpenChange={(open) => onRemovingChange(open ? channel.id : undefined)}
              onConfirm={() => onRemove(channel)}
              busy={removeBusy && removingId === channel.id}
              busyLabel="Removing…"
            />
          </li>
        );
      })}
    </ul>
  );
}
