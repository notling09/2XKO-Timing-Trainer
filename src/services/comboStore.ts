import { champions } from "../data/champions";
import type { Champion, Combo, ComboPayload } from "../types";

const STORAGE_KEY = "combo-trainer-combos";
const STORAGE_VERSION_KEY = "combo-trainer-seed-version";
const STORAGE_VERSION = "2026-04-16-full-seed";
const DELAY_MS = 150;
const SEED_DATA_URL = "/seed-data.json";

type SeedComboRecord = {
  id: number;
  champion: string;
  category: Combo["category"];
  name: string;
  inputs: string[];
  description: string;
  steps: string[];
  notes: string;
};

type SeedData = {
  champions: Array<{ id: number; name: string; color: string }>;
  combos: SeedComboRecord[];
};

let seedDataPromise: Promise<SeedData> | null = null;

function slugifyChampion(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

function cloneCombo(combo: Combo): Combo {
  return {
    ...combo,
    inputs: [...combo.inputs],
    steps: [...combo.steps],
  };
}

function cloneCombos(items: Combo[]): Combo[] {
  return items.map(cloneCombo);
}

function wait<T>(value: T): Promise<T> {
  return new Promise((resolve) => {
    window.setTimeout(() => resolve(value), DELAY_MS);
  });
}

async function loadSeedData(): Promise<SeedData> {
  if (!seedDataPromise) {
    seedDataPromise = fetch(SEED_DATA_URL).then(async (response) => {
      if (!response.ok) {
        throw new Error("Could not load seed data");
      }

      return (await response.json()) as SeedData;
    });
  }

  return seedDataPromise;
}

function mapSeedCombo(combo: SeedComboRecord): Combo {
  return {
    id: combo.id,
    championSlug: slugifyChampion(combo.champion),
    category: combo.category,
    name: combo.name,
    inputs: [...combo.inputs],
    description: combo.description,
    steps: [...combo.steps],
    notes: combo.notes,
  };
}

async function loadCombos(): Promise<Combo[]> {
  const rawValue = window.localStorage.getItem(STORAGE_KEY);
  const storedVersion = window.localStorage.getItem(STORAGE_VERSION_KEY);

  if (!rawValue || storedVersion !== STORAGE_VERSION) {
    const seedData = await loadSeedData();
    const initialCombos = seedData.combos.map(mapSeedCombo);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initialCombos));
    window.localStorage.setItem(STORAGE_VERSION_KEY, STORAGE_VERSION);
    return cloneCombos(initialCombos);
  }

  try {
    const parsed = JSON.parse(rawValue) as Combo[];
    if (!Array.isArray(parsed)) {
      throw new Error("Invalid combo storage");
    }

    return cloneCombos(parsed);
  } catch {
    const seedData = await loadSeedData();
    const fallbackCombos = seedData.combos.map(mapSeedCombo);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fallbackCombos));
    window.localStorage.setItem(STORAGE_VERSION_KEY, STORAGE_VERSION);
    return cloneCombos(fallbackCombos);
  }
}

function saveCombos(combos: Combo[]) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(combos));
}

export const comboStore = {
  async getChampions(): Promise<Champion[]> {
    return wait(champions.map((champion) => ({ ...champion })));
  },

  async getChampion(slug: string): Promise<Champion | null> {
    const champion = champions.find((entry) => entry.slug === slug) ?? null;
    return wait(champion ? { ...champion } : null);
  },

  async getCombos(championSlug: string): Promise<Combo[]> {
    const combos = (await loadCombos()).filter((combo) => combo.championSlug === championSlug);
    return wait(combos);
  },

  async getCombo(championSlug: string, comboId: number): Promise<Combo | null> {
    const combo =
      (await loadCombos()).find(
        (entry) => entry.championSlug === championSlug && entry.id === comboId,
      ) ?? null;

    return wait(combo ? cloneCombo(combo) : null);
  },

  async createCombo(championSlug: string, payload: ComboPayload): Promise<Combo> {
    const combos = await loadCombos();
    const nextId = Math.max(0, ...combos.map((combo) => combo.id)) + 1;

    const createdCombo: Combo = {
      id: nextId,
      championSlug,
      ...payload,
    };

    combos.push(createdCombo);
    saveCombos(combos);

    return wait(cloneCombo(createdCombo));
  },

  async updateCombo(
    championSlug: string,
    comboId: number,
    payload: ComboPayload,
  ): Promise<Combo | null> {
    const combos = await loadCombos();
    const comboIndex = combos.findIndex(
      (combo) => combo.championSlug === championSlug && combo.id === comboId,
    );

    if (comboIndex < 0) {
      return wait(null);
    }

    const updatedCombo: Combo = {
      id: comboId,
      championSlug,
      ...payload,
    };

    combos[comboIndex] = updatedCombo;
    saveCombos(combos);

    return wait(cloneCombo(updatedCombo));
  },

  async deleteCombo(championSlug: string, comboId: number): Promise<boolean> {
    const combos = await loadCombos();
    const filteredCombos = combos.filter(
      (combo) => !(combo.championSlug === championSlug && combo.id === comboId),
    );

    if (filteredCombos.length === combos.length) {
      return wait(false);
    }

    saveCombos(filteredCombos);
    return wait(true);
  },

  async resetCombos() {
    const seedData = await loadSeedData();
    saveCombos(seedData.combos.map(mapSeedCombo));
    window.localStorage.setItem(STORAGE_VERSION_KEY, STORAGE_VERSION);
  },
};
