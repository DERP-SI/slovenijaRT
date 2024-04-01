import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export const useUserDataStore = create(
    persist(
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
        (set, _get) => ({
            gps: false,
            setGps: (value: boolean) => set({ gps: value }),
        }),
        {
            name: "user-data",
            storage: createJSONStorage(() => localStorage),
        },
    ),
);

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const useCacheStore = create((_set) => ({}));
