import { describe, expect, it } from 'vitest';

import { ApiError } from '@/lib/api-client';

import { tenderFixtures } from '../../../../tests/mocks/fixtures';
import { tendersService } from '../services/tenders.service';

describe('tendersService', () => {
  it('getTender reads GET /tenders/{id}', async () => {
    await expect(tendersService.getTender(90412)).resolves.toEqual(tenderFixtures.tender);
  });

  it('getTender turns TENDER_NOT_FOUND into an ApiError with the backend message', async () => {
    const error = await tendersService.getTender(1).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({
      status: 404,
      code: 'TENDER_NOT_FOUND',
      message: "This tender doesn't exist or was removed.",
    });
  });
});
