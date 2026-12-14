import { createSeedState } from '../data/seedData';
import { SkillSwapState } from '../types';

const STORAGE_KEY = 'skillswap_state_v1';
const THEME_KEY = 'skillswap_theme_v1';

export function loadPersistedState(): SkillSwapState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = createSeedState();
      savePersistedState(seed);
      return seed;
    }
    const parsed = JSON.parse(raw) as SkillSwapState;
    if (
      !parsed ||
      !Array.isArray(parsed.members) ||
      !Array.isArray(parsed.offers) ||
      !Array.isArray(parsed.bookings) ||
      !Array.isArray(parsed.ledger)
    ) {
      const seed = createSeedState();
      savePersistedState(seed);
      return seed;
    }
    return parsed;
  } catch {
    const seed = createSeedState();
    savePersistedState(seed);
    return seed;
  }
}

export function savePersistedState(state: SkillSwapState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function resetPersistedState(): SkillSwapState {
  const seed = createSeedState();
  savePersistedState(seed);
  return seed;
}

export function loadTheme(): 'light' | 'dark' {
  try {
    return localStorage.getItem(THEME_KEY) === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

export function saveTheme(theme: 'light' | 'dark'): void {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Ignore
  }
}
