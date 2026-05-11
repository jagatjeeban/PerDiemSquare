import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { zustandStorage } from './mmkv';

type LocationState = {
  selectedLocationId: string | null;
  setSelectedLocationId: (locationId: string) => void;
};

export const useLocationStore = create<LocationState>()(
  persist(
    set => ({
      selectedLocationId: null,
      setSelectedLocationId: locationId => {
        set({ selectedLocationId: locationId });
      },
    }),
    {
      name: 'location-selection',
      storage: createJSONStorage(() => zustandStorage),
      partialize: state => ({ selectedLocationId: state.selectedLocationId }),
    },
  ),
);
