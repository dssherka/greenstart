import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, use, useEffect, useRef, useState, type ReactNode } from 'react';

import { parseGarden, type GardenPlant, type Health } from '@/data/garden';
import { STORAGE_KEYS } from '@/data/storage-keys';

const STORAGE_KEY = STORAGE_KEYS.garden;

type GardenContextValue = {
  garden: GardenPlant[];
  isLoaded: boolean;
  getEntry: (plantId: string) => GardenPlant | undefined;
  addPlant: (plantId: string) => Promise<void>;
  removePlant: (plantId: string) => Promise<void>;
  /** Logs a status; adds the plant to the garden first if needed (the "+" shortcut from testing). */
  logStatus: (plantId: string, health: Health, note?: string) => Promise<void>;
};

const GardenContext = createContext<GardenContextValue | null>(null);

function newId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function GardenProvider({ children }: { children: ReactNode }) {
  const [garden, setGarden] = useState<GardenPlant[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  // The latest garden, so back-to-back updates build on each other instead of a stale copy.
  const latest = useRef<GardenPlant[]>([]);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        const parsed = parseGarden(raw ? JSON.parse(raw) : []);
        latest.current = parsed;
        setGarden(parsed);
      })
      .catch(() => {})
      .finally(() => setIsLoaded(true));
  }, []);

  async function save(next: GardenPlant[]) {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    latest.current = next;
    setGarden(next);
  }

  const getEntry = (plantId: string) => garden.find((e) => e.plantId === plantId);

  async function addPlant(plantId: string) {
    if (latest.current.some((e) => e.plantId === plantId)) return;
    await save([...latest.current, { plantId, addedAt: new Date().toISOString(), logs: [] }]);
  }

  async function removePlant(plantId: string) {
    await save(latest.current.filter((e) => e.plantId !== plantId));
  }

  async function logStatus(plantId: string, health: Health, note?: string) {
    const now = new Date().toISOString();
    const log = { id: newId(), at: now, health, ...(note?.trim() ? { note: note.trim() } : {}) };
    const exists = latest.current.some((e) => e.plantId === plantId);
    const base = exists ? latest.current : [...latest.current, { plantId, addedAt: now, logs: [] }];
    await save(base.map((e) => (e.plantId === plantId ? { ...e, logs: [log, ...e.logs] } : e)));
  }

  return (
    <GardenContext value={{ garden, isLoaded, getEntry, addPlant, removePlant, logStatus }}>
      {children}
    </GardenContext>
  );
}

export function useGarden() {
  const value = use(GardenContext);
  if (!value) throw new Error('useGarden must be used inside <GardenProvider>');
  return value;
}
