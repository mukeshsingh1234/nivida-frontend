import { Bookmark, Check, Dot, Lock, Pencil, X } from 'lucide-react';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';

import { Badge } from '@/components/atoms/Badge';
import { Button } from '@/components/atoms/Button';
import { Checkbox } from '@/components/atoms/Checkbox';
import { Icon } from '@/components/atoms/Icon';
import { Input } from '@/components/atoms/Input';
import { Link } from '@/components/atoms/Link';
import { Select } from '@/components/atoms/Select';
import { Skeleton } from '@/components/atoms/Skeleton';
import { Spinner } from '@/components/atoms/Spinner';
import { Textarea } from '@/components/atoms/Textarea';
import { DaysLeft } from '@/components/molecules/DaysLeft';
import { FormField } from '@/components/molecules/FormField';
import { Header } from '@/components/molecules/Header';
import { ScoreBar } from '@/components/molecules/ScoreBar';

/**
 * Development-only preview of every atom and molecule in every state.
 * Not a product page: it returns 404 in production builds.
 */

const DAY = 24 * 60 * 60 * 1000;

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4 rounded-lg border border-border bg-surface p-5 shadow-sm">
      <h2 className="text-h2 text-ink">{title}</h2>
      {children}
    </section>
  );
}

function Row({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap items-center gap-2">{children}</div>;
}

export default function ComponentsPreviewPage() {
  if (process.env.NODE_ENV === 'production') notFound();

  const now = new Date();
  const closingIn = (ms: number) => new Date(now.getTime() + ms).toISOString();

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-6 p-6 md:p-8">
      <h1 className="text-h1 text-primary-500">Nivida components</h1>

      <Section title="Button">
        <Row>
          <Button>Save tender</Button>
          <Button variant="secondary">View documents</Button>
          <Button variant="ghost">Cancel</Button>
          <Button variant="danger">Delete source</Button>
        </Row>
        <Row>
          <Button size="sm" icon={Bookmark}>
            Save
          </Button>
          <Button size="sm" variant="secondary">
            Filters
          </Button>
          <Button size="sm" loading loadingLabel="Saving…">
            Save tender
          </Button>
          <Button size="sm" disabled>
            Disabled
          </Button>
        </Row>
        <Button fullWidth variant="secondary">
          Full width
        </Button>
      </Section>

      <Section title="Input, Textarea and Select">
        <Input placeholder="Search tenders, organisations or IDs" aria-label="Search" />
        <Input defaultValue="Dehradun" aria-label="District" />
        <Input defaultValue="12a" invalid aria-label="Invalid example" />
        <Input defaultValue="Disabled" disabled aria-label="Disabled example" />
        <Textarea
          aria-label="Business description"
          defaultValue="We are a Class A civil contractor in Dehradun doing road and building work up to 5 crore."
        />
        <Select
          aria-label="Source type"
          placeholder="Choose a type"
          defaultValue=""
          options={[
            { value: 'website', label: 'Website' },
            { value: 'api_json', label: 'JSON API' },
          ]}
        />
      </Section>

      <Section title="Checkbox">
        <Row>
          <Checkbox label="Uttarakhand" defaultChecked />
          <Checkbox label="Uttar Pradesh" />
          <Checkbox label="Works" defaultChecked />
          <Checkbox label="Disabled" disabled />
          <Checkbox label="Disabled and checked" disabled defaultChecked />
        </Row>
      </Section>

      <Section title="Badge">
        <Row>
          <Badge>Works</Badge>
          <Badge tone="info" icon={Dot}>
            New
          </Badge>
          <Badge tone="success" icon={Check}>
            Relevant
          </Badge>
          <Badge tone="warning" icon={Pencil}>
            Amended
          </Badge>
          <Badge tone="danger" icon={X}>
            Cancelled
          </Badge>
          <Badge tone="locked" icon={Lock}>
            Documents locked
          </Badge>
        </Row>
      </Section>

      <Section title="Spinner, Skeleton, Icon and Link">
        <Spinner label="Loading recommendations…" />
        <div className="flex flex-col gap-2" aria-busy="true">
          <Skeleton shape="heading" width="1/2" />
          <Skeleton />
          <Skeleton width="2/3" />
        </div>
        <Row>
          <Icon icon={Bookmark} size="sm" />
          <Icon icon={Bookmark} size="md" />
          <Icon icon={Bookmark} size="lg" label="Saved" />
        </Row>
        <Row>
          <Link href="/dashboard">Go to the dashboard</Link>
          <Link href="https://uktenders.gov.in" external>
            Open on the portal
          </Link>
        </Row>
      </Section>

      <Section title="FormField">
        <FormField
          label="Describe your business"
          help="Write it the way you would explain it to a client. 50 to 1000 characters."
        >
          {(field) => (
            <Textarea
              {...field}
              defaultValue="We are a Class A civil contractor in Dehradun doing road and building work up to 5 crore."
            />
          )}
        </FormField>
        <FormField label="Maximum tender value (Rs)" error="Enter a number, for example 50000000.">
          {(field) => <Input {...field} defaultValue="5 crores" />}
        </FormField>
        <FormField label="States" help="Pick every state where you can work." group>
          {() => (
            <Row>
              <Checkbox label="Uttarakhand" defaultChecked />
              <Checkbox label="Himachal Pradesh" />
            </Row>
          )}
        </FormField>
      </Section>

      <Section title="DaysLeft">
        <Row>
          <DaysLeft closingAt={closingIn(12 * DAY)} now={now} />
          <DaysLeft closingAt={closingIn(2 * DAY)} now={now} />
          <DaysLeft closingAt={closingIn(DAY)} now={now} />
          <DaysLeft closingAt={closingIn(60 * 1000)} now={now} />
          <DaysLeft closingAt={closingIn(-DAY)} now={now} />
        </Row>
      </Section>

      <Section title="ScoreBar">
        <ScoreBar score={0.88} />
        <ScoreBar score={0.58} />
        <ScoreBar score={0.12} />
      </Section>

      <Section title="Header">
        <Header currentPath="/dashboard" userName="Rakesh Sharma" />
        <Header currentPath="/admin/sources" userName="owner@sharmabuilders.in" isAdmin />
      </Section>
    </main>
  );
}
