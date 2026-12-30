import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { LocalProfile, WorldId } from '../contracts/game';
import type { AudioStateSnapshot, AuthServiceState } from '../contracts/services';
import { audioManager } from '../services/audioManager';
import { authService } from '../services/authService';
import {
  loadLocalProfile,
  loadProgressMap,
  recordExplorePuzzleComplete,
  recordUnlock,
  saveLocalProfile,
  type ProgressMap,
} from '../services/unlockStore';

interface WorbleContextValue {
  profile: LocalProfile;
  updateProfile: (patch: Partial<Pick<LocalProfile, 'nickname' | 'seenWelcome'>>) => void;
  progressMap: ProgressMap;
  unlockObject: (worldId: WorldId, objectId: string, via: 'puzzle' | 'skip') => void;
  completeExplorePuzzle: (worldId: WorldId, objectId: string) => void;
  audioState: AudioStateSnapshot;
  toggleMusicMute: () => void;
  toggleVoiceMute: () => void;
  authState: AuthServiceState;
}

const WorbleContext = createContext<WorbleContextValue | null>(null);

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<LocalProfile>(() => loadLocalProfile());
  const [progressMap, setProgressMap] = useState<ProgressMap>(() => loadProgressMap());
  const [audioState, setAudioState] = useState<AudioStateSnapshot>(() => audioManager.getSnapshot());
  const [authState, setAuthState] = useState<AuthServiceState>(() => authService.getState());

  useEffect(() => {
    const unsubAudio = audioManager.subscribe(setAudioState);
    const unsubAuth = authService.subscribe(setAuthState);
    return () => {
      unsubAudio();
      unsubAuth();
    };
  }, []);

  const updateProfile = useCallback((patch: Partial<Pick<LocalProfile, 'nickname' | 'seenWelcome'>>) => {
    setProfile((prev) => {
      const next = { ...prev, ...patch };
      saveLocalProfile(next);
      return next;
    });
  }, []);

  const unlockObject = useCallback(
    (worldId: WorldId, objectId: string, via: 'puzzle' | 'skip') => {
      setProgressMap((prev) => recordUnlock(prev, profile.ownerId, worldId, objectId, via));
    },
    [profile.ownerId],
  );

  const completeExplorePuzzle = useCallback(
    (worldId: WorldId, objectId: string) => {
      setProgressMap((prev) => recordExplorePuzzleComplete(prev, profile.ownerId, worldId, objectId));
    },
    [profile.ownerId],
  );

  const toggleMusicMute = useCallback(() => {
    audioManager.markUserGesture();
    audioManager.toggleMusicMute();
  }, []);

  const toggleVoiceMute = useCallback(() => {
    audioManager.markUserGesture();
    audioManager.toggleVoiceMute();
  }, []);

  return (
    <WorbleContext.Provider
      value={{
        profile,
        updateProfile,
        progressMap,
        unlockObject,
        completeExplorePuzzle,
        audioState,
        toggleMusicMute,
        toggleVoiceMute,
        authState,
      }}
    >
      {children}
    </WorbleContext.Provider>
  );
}

export function useWorble(): WorbleContextValue {
  const ctx = useContext(WorbleContext);
  if (!ctx) {
    throw new Error('useWorble must be used inside <AppProviders>.');
  }
  return ctx;
}
