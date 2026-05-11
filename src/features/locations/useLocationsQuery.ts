import { useQuery } from '@tanstack/react-query';

import { ApiError } from '../../api/client';
import { fetchLocations } from '../../api/locations';

export const locationsQueryKey = ['locations'] as const;

export function useLocationsQuery() {
  return useQuery({
    queryKey: locationsQueryKey,
    queryFn: fetchLocations,
    staleTime: 5 * 60 * 1000,
    retry: (failureCount, error) => {
      if (error instanceof ApiError && error.status && error.status < 500) {
        return false;
      }

      return failureCount < 2;
    },
  });
}
