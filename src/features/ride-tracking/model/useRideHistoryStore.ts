import type { RideHistoryEntry } from "@entities/ride/lib/mockRideHistory";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { rideStorage } from "@features/ride-tracking/model/useRideStore";

type RideHistoryState = {
  history: RideHistoryEntry[];
};

type RideHistoryActions = {
  addEntry: (entry: RideHistoryEntry) => void;
  clearHistory: () => void;
};

const zustandMMKVStorage = {
  setItem: (name: string, value: string) => {
    return rideStorage.set(name, value);
  },
  getItem: (name: string) => {
    const value = rideStorage.getString(name);
    return value ?? null;
  },
  removeItem: (name: string) => {
    return rideStorage.remove(name);
  },
};

export const useRideHistoryStore = create<RideHistoryState & RideHistoryActions>()(
  persist(
    (set) => ({
      history: [],
      addEntry: (entry) =>
        set((state) => ({
          history: [entry, ...state.history],
        })),
      clearHistory: () => set({ history: [] }),
    }),
    {
      name: "ride-history-cache",
      storage: createJSONStorage(() => zustandMMKVStorage),
    },
  ),
);
