import { FileText, Lock } from 'lucide-react';

import { Badge, type BadgeTone } from '@/components/atoms/Badge';
import { Icon } from '@/components/atoms/Icon';
import { Link } from '@/components/atoms/Link';

/** protection_status of a tender document (architecture.md, tender_documents). */
export type DocumentProtection =
  'readable' | 'protected' | 'password_supplied' | 'login_required' | 'failed';

/** One document as GET /tenders/{id} returns it (api-contracts.md, Tenders). */
export interface TenderDocument {
  name: string;
  url: string;
  protection: DocumentProtection;
}

export interface DocumentsListProps {
  documents: TenderDocument[];
  /** The portal the tender came from, for "Open on uktenders.gov.in". */
  portal?: string;
}

/** Files the user cannot download from us: what the badge says and its tone. */
const BLOCKED: Partial<Record<DocumentProtection, { label: string; tone: BadgeTone }>> = {
  protected: { label: 'Password protected', tone: 'locked' },
  login_required: { label: 'Login needed', tone: 'locked' },
  failed: { label: "Couldn't open", tone: 'neutral' },
};

/** True when a document is password protected or login-only: the "Documents locked" badge. */
export function isLockedDocument(document: TenderDocument): boolean {
  return document.protection === 'protected' || document.protection === 'login_required';
}

/** The files of a tender and whether the user can open them (design-system.md, DocumentsList). */
export function DocumentsList({ documents, portal = 'portal' }: DocumentsListProps) {
  if (documents.length === 0) {
    return (
      <p className="text-body-sm text-ink-muted">No documents were published with this tender.</p>
    );
  }
  return (
    <ul className="divide-y divide-border rounded-lg border border-border bg-surface">
      {documents.map((document, index) => {
        const blocked = BLOCKED[document.protection];
        return (
          <li
            key={`${document.url}-${index}`}
            className="flex flex-col gap-2 p-3 md:flex-row md:items-center md:justify-between"
          >
            <span className="flex min-w-0 items-center gap-2 text-body text-ink">
              <Icon icon={blocked ? Lock : FileText} />
              <span className="break-all">{document.name}</span>
            </span>
            {blocked ? (
              <span className="flex flex-wrap items-center gap-2 text-body-sm">
                <Badge tone={blocked.tone} icon={Lock}>
                  {blocked.label}
                </Badge>
                <Link href={document.url} external>
                  Open <span className="sr-only">{document.name}</span> on {portal}
                </Link>
              </span>
            ) : (
              <span className="text-body-sm">
                <Link href={document.url} external>
                  Download <span className="sr-only">{document.name}</span>
                </Link>
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
