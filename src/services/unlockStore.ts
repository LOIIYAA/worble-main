import type { LocalProfile, ObjectProgressRecord, WorldId } from '../contracts/game';
import { getUnlockKey } from '../data/assetCatalog';

const PROFILE_KEY = 'worble.profile.v1';
const PROGRESS_KEY = 'worble.progress.v1';

export type ProgressMap = Record<string, ObjectProgressRecord>;

export function loadLocalProfile(): LocalProfile {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<LocalProfile>;
      if (parsed.ownerId) {
        return {
          ownerId: parsed.ownerId,
          nickname: parsed.nickname ?? '',
          seenWelcome: Boolean(parsed.seenWelcome),
          musicMuted: Boolean(parsed.musicMuted),
          voiceMuted: Boolean(parsed.voiceMuted),
          createdAt: parsed.createdAt ?? new Date().toISOString(),
        };
      }
    }
  } catch {
    // Fallback to fresh local guest profile
  }

  const fresh: LocalProfile = {
    ownerId: 'local-guest',
    nickname: '',
    seenWelcome: false,
    musicMuted: false,
    voiceMuted: false,
    createdAt: new Date().toISOString(),
  };
  saveLocalProfile(fresh);
  return fresh;
}

export function saveLocalProfile(profile: LocalProfile): void {
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore quota errors
  }
}

export function loadProgressMap(): ProgressMap {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (raw) {
      return JSON.parse(raw) as ProgressMap;
    }
  } catch {
    // Ignore malformed JSON
  }
  return {};
}

export function saveProgressMap(map: ProgressMap): void {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(map));
  } catch {
    // Ignore quota errors
  }
}

export function isObjectUnlocked(
  map: ProgressMap,
  ownerId: string,
  worldId: WorldId,
  objectId: string,
): boolean {
  return Boolean(map[getUnlockKey(ownerId, worldId, objectId)]?.unlocked);
}

export function isPuzzleCompleted(
  map: ProgressMap,
  ownerId: string,
  worldId: WorldId,
  objectId: string,
): boolean {
  return Boolean(map[getUnlockKey(ownerId, worldId, objectId)]?.puzzleCompleted);
}

/**
 * Separately records `unlocked` and `puzzleCompleted` flags.
 * Replaying a puzzle never relocks an object.
 */
export function recordUnlock(
  map: ProgressMap,
  ownerId: string,
  worldId: WorldId,
  objectId: string,
  via: 'puzzle' | 'skip',
): ProgressMap {
  const key = getUnlockKey(ownerId, worldId, objectId);
  const existing = map[key];
  const now = new Date().toISOString();
  const next: ProgressMap = {
    ...map,
    [key]: {
      unlocked: true,
      unlockedVia: existing?.unlockedVia ?? via,
      puzzleCompleted: existing?.puzzleCompleted || via === 'puzzle',
      completedAt: via === 'puzzle' ? existing?.completedAt ?? now : existing?.completedAt,
      updatedAt: now,
    },
  };
  saveProgressMap(next);
  return next;
}

export function recordExplorePuzzleComplete(
  map: ProgressMap,
  ownerId: string,
  worldId: WorldId,
  objectId: string,
): ProgressMap {
  const key = getUnlockKey(ownerId, worldId, objectId);
  const existing = map[key];
  const now = new Date().toISOString();
  // Explore puzzle completion does NOT unlock Create mode objects!
  const next: ProgressMap = {
    ...map,
    [key]: {
      unlocked: existing?.unlocked ?? false,
      unlockedVia: existing?.unlockedVia,
      puzzleCompleted: true,
      completedAt: existing?.completedAt ?? now,
      updatedAt: now,
    },
  };
  saveProgressMap(next);
  return next;
}
