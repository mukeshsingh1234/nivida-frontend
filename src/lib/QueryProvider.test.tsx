import { useQueryClient } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { STALE_TIME_MS } from './query-client';
import { QueryProvider } from './QueryProvider';

function StaleTime() {
  const client = useQueryClient();
  return <p>{String(client.getDefaultOptions().queries?.staleTime)}</p>;
}

describe('QueryProvider', () => {
  it('gives its children a QueryClient with the app defaults', () => {
    render(
      <QueryProvider>
        <StaleTime />
      </QueryProvider>,
    );

    expect(screen.getByText(String(STALE_TIME_MS))).toBeInTheDocument();
  });
});
