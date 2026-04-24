import type { RideCoordinate } from "@entities/ride";
import { createMMKV } from "react-native-mmkv";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export const rideStorage = createMMKV({ id: "ride-storage" });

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

export type RideStatus = "idle" | "recording" | "paused" | "finished";

type RideState = {
  status: RideStatus;
  locations: RideCoordinate[];
  distance: number; // in meters
  duration: number; // in seconds
  isAutoPaused: boolean;
  currentSpeed: number | null; // in m/s
  altitude: number | null; // in m
  maxSpeed: number; // in m/s
  startTime: number | null; // in ms
};

type RideActions = {
  setStatus: (status: RideStatus) => void;
  setAutoPaused: (isPaused: boolean) => void;
  addLocation: (location: RideCoordinate, deltaDistance: number) => void;
  tickDuration: (seconds: number) => void;
  resetRide: () => void;
};

const initialState: RideState = {
  status: "idle",
  locations: [],
  distance: 0,
  duration: 0,
  isAutoPaused: false,
  currentSpeed: null,
  altitude: null,
  maxSpeed: 0,
  startTime: null,
};

export const useRideStore = create<RideState & RideActions>()(
  persist(
    (set) => ({
      ...initialState,
      setStatus: (status) =>
        set((state) => {
          if (status === "recording" && state.startTime === null) {
            return { status, startTime: Date.now() };
          }
          return { status };
        }),
      setAutoPaused: (isAutoPaused) => set({ isAutoPaused }),
      addLocation: (location, deltaDistance) =>
        set((state) => {
          const newDistance = state.distance + deltaDistance;
          const speed = location.speed ?? 0;
          return {
            locations: [...state.locations, location],
            distance: newDistance,
            currentSpeed: speed,
            altitude: location.altitude ?? null,
            maxSpeed: Math.max(state.maxSpeed, speed),
          };
        }),
      tickDuration: (seconds) =>
        set((state) => ({
          duration: state.duration + seconds,
        })),
      resetRide: () => set(initialState),
    }),
    {
      name: "ride-state-cache",
      storage: createJSONStorage(() => zustandMMKVStorage),
    },
  ),
);
