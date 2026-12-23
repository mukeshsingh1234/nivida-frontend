import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { DocumentsList, isLockedDocument, type TenderDocument } from './DocumentsList';

const doc = (name: string, protection: TenderDocument['protection']): TenderDocument => ({
  name,
  url: `https://uktenders.gov.in/files/${name}`,
  protection,
});

describe('DocumentsList', () => {
  it('offers a download for readable and password-supplied files', () => {
    render(
      <DocumentsList
        documents={[doc('NIT.pdf', 'readable'), doc('BOQ.xls', 'password_supplied')]}
      />,
    );
    const nit = screen.getByRole('link', { name: /Download NIT\.pdf/ });
    expect(nit).toHaveAttribute('href', 'https://uktenders.gov.in/files/NIT.pdf');
    expect(nit).toHaveAttribute('target', '_blank');
    expect(screen.getByRole('link', { name: /Download BOQ\.xls/ })).toBeInTheDocument();
    expect(screen.queryByText('Password protected')).not.toBeInTheDocument();
  });

  it.each([
    ['protected', 'Password protected'],
    ['login_required', 'Login needed'],
    ['failed', "Couldn't open"],
  ] as const)(
    'shows a %s file with a badge and the portal link, never a download',
    (protection, label) => {
      render(
        <DocumentsList documents={[doc('Drawings.pdf', protection)]} portal="uktenders.gov.in" />,
      );
      const row = screen.getByRole('listitem');
      expect(within(row).getByText(label)).toBeInTheDocument();
      expect(
        within(row).getByRole('link', { name: /Open Drawings\.pdf on uktenders\.gov\.in/ }),
      ).toBeInTheDocument();
      expect(within(row).queryByRole('link', { name: /Download/ })).not.toBeInTheDocument();
    },
  );

  it('says "portal" when the portal name is not given', () => {
    render(<DocumentsList documents={[doc('A.pdf', 'protected')]} />);
    expect(screen.getByRole('link', { name: /Open A\.pdf on portal/ })).toBeInTheDocument();
  });

  it('says so when there are no documents', () => {
    render(<DocumentsList documents={[]} />);
    expect(screen.getByText('No documents were published with this tender.')).toBeInTheDocument();
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });

  it('counts only protected and login-only files as locked', () => {
    expect(isLockedDocument(doc('a', 'protected'))).toBe(true);
    expect(isLockedDocument(doc('a', 'login_required'))).toBe(true);
    expect(isLockedDocument(doc('a', 'failed'))).toBe(false);
    expect(isLockedDocument(doc('a', 'readable'))).toBe(false);
    expect(isLockedDocument(doc('a', 'password_supplied'))).toBe(false);
  });
});
