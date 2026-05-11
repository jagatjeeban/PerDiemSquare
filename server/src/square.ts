import { z } from 'zod';

import { serverEnv } from './env';

const SquareAddressSchema = z
  .object({
    address_line_1: z.string().optional(),
    address_line_2: z.string().optional(),
    locality: z.string().optional(),
    administrative_district_level_1: z.string().optional(),
    postal_code: z.string().optional(),
    country: z.string().optional(),
  })
  .passthrough();

const SquareLocationSchema = z
  .object({
    id: z.string().optional(),
    name: z.string().nullable().optional(),
    status: z.string().nullable().optional(),
    timezone: z.string().nullable().optional(),
    address: SquareAddressSchema.nullable().optional(),
  })
  .passthrough();

const SquareLocationsResponseSchema = z
  .object({
    locations: z.array(SquareLocationSchema).default([]),
  })
  .passthrough();

const SquareErrorSchema = z
  .object({
    category: z.string().optional(),
    code: z.string().optional(),
    detail: z.string().optional(),
  })
  .passthrough();

const SquareErrorResponseSchema = z
  .object({
    errors: z.array(SquareErrorSchema).optional(),
  })
  .passthrough();

export type AppLocation = {
  id: string;
  name: string;
  timezone: string;
  address: string;
  status: 'ACTIVE';
};

export class SquareApiError extends Error {
  constructor(
    message: string,
    readonly statusCode: number,
    readonly details?: unknown,
  ) {
    super(message);
    this.name = 'SquareApiError';
  }
}

function formatAddress(address: z.infer<typeof SquareAddressSchema> | null | undefined) {
  if (!address) {
    return 'Address unavailable';
  }

  const cityLine = [
    address.locality,
    address.administrative_district_level_1,
    address.postal_code,
  ]
    .filter(Boolean)
    .join(', ');

  return [address.address_line_1, address.address_line_2, cityLine, address.country]
    .filter(Boolean)
    .join(', ') || 'Address unavailable';
}

export function normalizeSquareLocation(
  location: z.infer<typeof SquareLocationSchema>,
): AppLocation | null {
  if (!location.id || location.status !== 'ACTIVE') {
    return null;
  }

  return {
    id: location.id,
    name: location.name?.trim() || 'Unnamed location',
    timezone: location.timezone?.trim() || 'UTC',
    address: formatAddress(location.address),
    status: 'ACTIVE',
  };
}

async function parseJsonResponse(response: Response) {
  try {
    return (await response.json()) as unknown;
  } catch {
    return {};
  }
}

export async function listActiveLocations(): Promise<AppLocation[]> {
  const response = await fetch(`${serverEnv.SQUARE_BASE_URL}/v2/locations`, {
    headers: {
      Authorization: `Bearer ${serverEnv.SQUARE_ACCESS_TOKEN}`,
      'Content-Type': 'application/json',
      'Square-Version': serverEnv.SQUARE_VERSION,
    },
  });

  const payload = await parseJsonResponse(response);

  if (!response.ok) {
    const parsedError = SquareErrorResponseSchema.safeParse(payload);
    const firstError = parsedError.success ? parsedError.data.errors?.[0] : undefined;

    throw new SquareApiError(
      firstError?.detail || firstError?.code || 'Square request failed',
      response.status,
      parsedError.success ? parsedError.data.errors : payload,
    );
  }

  const parsedLocations = SquareLocationsResponseSchema.safeParse(payload);

  if (!parsedLocations.success) {
    throw new SquareApiError('Square returned an unexpected locations payload', 502, {
      issues: parsedLocations.error.issues,
    });
  }

  return parsedLocations.data.locations
    .map(normalizeSquareLocation)
    .filter((location): location is AppLocation => location !== null);
}
