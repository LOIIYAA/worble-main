export const SHARED_CONTRACT_VERSION = '1.0' as const;

export const STAGE_WIDTH = 1440;
export const STAGE_HEIGHT = 900;

export type WorldId = 'garden' | 'playroom' | 'kitchen';
export type GameMode = 'explore' | 'create';
export type DetailType = 'spelling' | 'syllables' | 'unknown';

export type WobyPose = 'default' | 'curious' | 'happy' | 'painter' | 'resting';

export interface AssetDefinition {
  id: string;
  vocabularyId: string;
  worldId: WorldId;
  label: string;
  image: string;
  audio: {
    word: string;
    detail: string;
    detailType: DetailType;
  };
  definition: string;
  tiles: string[];
}

export interface SceneObject {
  instanceId: string;
  assetId: string;
  kind: 'catalog' | 'drawing';
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  zIndex: number;
}

export interface DrawingAsset {
  id: string;
  pngBlob: Blob;
  width: number;
  height: number;
}

export interface DrawingStudioProps {
  onCommit: (asset: DrawingAsset) => void | Promise<void>;
  onClose: () => void;
}

export interface PuzzleModalProps {
  asset: AssetDefinition;
  mode: GameMode;
  onComplete: () => void;
  onSkip: () => void;
  onClose: () => void;
}

export interface VocabularyModalProps {
  asset: AssetDefinition;
  mode: GameMode;
  onClose: () => void;
  onPlayPuzzle: () => void;
}

export interface SavedWorld {
  schemaVersion: 1;
  id: string;
  ownerId: string;
  worldId: WorldId;
  title: string;
  story: string;
  objects: SceneObject[];
  drawingIds: string[];
  createdAt: string;
  updatedAt: string;
  thumbnailId?: string;
}

export interface BackgroundLayerDefinition {
  id: string;
  src: string;
  label: string;
  x: number;
  y: number;
  width: number;
  height: number;
  zIndex: number;
  mode?: 'both' | 'explore' | 'create';
}

export interface WorldMetadata {
  id: WorldId;
  name: string;
  tagline: string;
  description: string;
  thumbnail: string;
  music: string;
  welcomeAudio: string;
  ambientColor: string;
  accentColor: string;
  accentTextColor: string;
  surfaceTint: string;
  objectCount: number;
}

export interface ObjectProgressRecord {
  unlocked: boolean;
  unlockedVia?: 'puzzle' | 'skip';
  puzzleCompleted: boolean;
  completedAt?: string;
  updatedAt: string;
}

export interface LocalProfile {
  ownerId: string;
  nickname: string;
  seenWelcome: boolean;
  musicMuted: boolean;
  voiceMuted: boolean;
  createdAt: string;
}

export interface WorldDraft {
  id: string;
  worldId: WorldId;
  title: string;
  story: string;
  objects: SceneObject[];
  drawingIds: string[];
  updatedAt: string;
}

export interface CustomDrawingMeta {
  id: string;
  ownerId: string;
  width: number;
  height: number;
  createdAt: string;
}
