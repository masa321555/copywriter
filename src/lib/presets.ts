import type { GenerationInput } from "@/types";

const STORAGE_KEY = "copywriter_presets_v1";

export interface Preset {
  id: string;
  name: string;
  createdAt: number;
  input: GenerationInput;
}

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

export function loadPresets(): Preset[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as Preset[];
  } catch {
    return [];
  }
}

function savePresets(presets: Preset[]): void {
  if (!isBrowser()) return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(presets));
}

export function addPreset(name: string, input: GenerationInput): Preset {
  const preset: Preset = {
    id: `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    name,
    createdAt: Date.now(),
    input,
  };
  const presets = loadPresets();
  presets.unshift(preset);
  savePresets(presets);
  return preset;
}

export function removePreset(id: string): void {
  const presets = loadPresets().filter((p) => p.id !== id);
  savePresets(presets);
}
