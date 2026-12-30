import type { SavedWorld, WorldId } from './game';

export interface WorldRepository {
  list(ownerId: string): Promise<SavedWorld[]>;
  get(ownerId: string, id: string): Promise<SavedWorld | null>;
  save(world: SavedWorld): Promise<void>;
  remove(ownerId: string, id: string): Promise<void>;
  putBlob(ownerId: string, id: string, blob: Blob): Promise<void>;
  getBlob(ownerId: string, id: string): Promise<Blob | null>;
}

export type AudioPlaybackResult = 'played' | 'muted' | 'missing' | 'blocked' | 'error' | 'cancelled';

export interface AudioStateSnapshot {
  musicMuted: boolean;
  voiceMuted: boolean;
  currentMusicWorld: WorldId | null;
  isVoicePlaying: boolean;
  activeVoicePath: string | null;
}

export interface ParentAccountUser {
  uid: string;
  email: string;
  displayName?: string;
}

export interface AuthServiceState {
  configured: boolean;
  mode: 'local-only' | 'cloud-ready';
  user: ParentAccountUser | null;
  statusMessage: string;
}

export interface AuthService {
  getState(): AuthServiceState;
  subscribe(listener: (state: AuthServiceState) => void): () => void;
  signIn(email: string, password: string): Promise<{ ok: boolean; message: string }>;
  signUp(email: string, password: string, displayName?: string): Promise<{ ok: boolean; message: string }>;
  signOut(): Promise<void>;
}

export interface CloudSyncAdapter {
  isConfigured(): boolean;
  uploadWorld(ownerId: string, world: SavedWorld): Promise<{ ok: boolean; message: string }>;
}
