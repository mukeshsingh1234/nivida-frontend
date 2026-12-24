'use client';

import { BusinessDescriptionStep } from '@/components/molecules/BusinessDescriptionStep';
import { BusinessFiltersStep } from '@/components/molecules/BusinessFiltersStep';
import { ChannelList } from '@/components/molecules/ChannelList';
import { ChannelsStep, type OnboardingChannel } from '@/components/molecules/ChannelsStep';
import { FeedbackButtons } from '@/components/molecules/FeedbackButtons';
import { StepProgress } from '@/components/molecules/StepProgress';

import { Section } from './Section';

/** Development-only preview of the onboarding steps (Phase 4) and FeedbackButtons (Phase 5). Nothing is saved. */

const noop = () => {};
const binding = (name: string) => ({ name, onChange: noop, onBlur: noop, ref: noop });
const STEPS = ['Business', 'Filters', 'Alerts'];
const EMAIL: OnboardingChannel = {
  id: 31,
  type: 'email',
  address: 'owner@sharmabuilders.in',
  verified: true,
};
const WHATSAPP: OnboardingChannel = {
  id: 32,
  type: 'whatsapp',
  address: '+919876543210',
  verified: false,
};

export function OnboardingPreview() {
  const channelProps = {
    type: 'whatsapp' as const,
    typeField: binding('type'),
    addressField: binding('address'),
    codeField: binding('code'),
    onAdd: noop,
    onVerify: noop,
    onEnterCode: noop,
    onCancelVerify: noop,
    onFinish: noop,
  };
  return (
    <>
      <Section title="StepProgress">
        <StepProgress steps={STEPS} current={1} />
      </Section>
      <BusinessDescriptionStep
        field={binding('description')}
        length={0}
        onUseExample={noop}
        onSubmit={noop}
      />
      <BusinessFiltersStep
        fields={{
          states: binding('states'),
          types: binding('types'),
          min_value: binding('min_value'),
          max_value: binding('max_value'),
        }}
        minValue={1_000_000}
        errors={{ states: 'Pick at least one state.' }}
        onSubmit={noop}
        onBack={noop}
      />
      <ChannelsStep {...channelProps} channels={[EMAIL, WHATSAPP]} verifying={WHATSAPP} />
      <Section title="ChannelList, Switch and ConfirmAction">
        <ChannelList
          channels={[
            { ...EMAIL, enabled: true, timing: 'daily' },
            {
              ...EMAIL,
              id: 30,
              address: 'office@sharmabuilders.in',
              enabled: false,
              timing: 'instant',
            },
            { ...WHATSAPP, enabled: false, timing: 'instant' },
          ]}
          onToggle={noop}
          onTimingChange={noop}
          onEnterCode={noop}
          removingId={30}
          onRemovingChange={noop}
          onRemove={noop}
        />
      </Section>
      <Section title="FeedbackButtons and ReasonChips">
        <FeedbackButtons title="No answer" onChange={noop} />
        <FeedbackButtons title="Relevant" value={{ relevant: true }} onChange={noop} />
        <FeedbackButtons
          title="Not relevant"
          value={{ relevant: false, reason: 'wrong_area' }}
          onChange={noop}
        />
      </Section>
    </>
  );
}
