import { z } from 'zod';

import { getJson } from './client';
import type { Location } from '../types/location';

const LocationSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  timezone: z.string().min(1),
  address: z.string().min(1),
  status: z.literal('ACTIVE'),
});

const LocationsSchema = z.array(LocationSchema);

export function fetchLocations(): Promise<Location[]> {
  return getJson('/api/locations', LocationsSchema);
}
