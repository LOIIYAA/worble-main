import type { WorldId } from '../contracts/game';
import type { AudioPlaybackResult, AudioStateSnapshot } from '../contracts/services';
import { MUSIC_AUDIO } from '../data/assetCatalog';
import { checkAudioAvailable, resolveAssetUrl } from './assetResolver';

const MUTE_STORAGE_KEY = 'worble.audio.prefs.v1';
const MUSIC_BASE_VOLUME = 0.28;
const MUSIC_DUCKED_VOLUME = 0.08;
const VOICE_VOLUME = 0.95;

type AudioListener = (snapshot: AudioStateSnapshot) => void;

class WorbleAudioManager {
  private musicMuted = false;
  private voiceMuted = false;
  private currentMusicWorld: WorldId | null = null;
  private musicEl: HTMLAudioElement | null = null;
  private voiceEl: HTMLAudioElement | null = null;
  private activeVoicePath: string | null = null;
  private voiceRequestId = 0;
  private musicRequestId = 0;
  private userUnlocked = false;
  private listeners = new Set<AudioListener>();

  constructor() {
    this.loadPrefs();
  }

  private loadPrefs(): void {
    try {
      const raw = localStorage.getItem(MUTE_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<{ musicMuted: boolean; voiceMuted: boolean }>;
        this.musicMuted = Boolean(parsed.musicMuted);
        this.voiceMuted = Boolean(parsed.voiceMuted);
      }
    } catch {
      // Ignore storage read failures in restricted contexts
    }
  }

  private savePrefs(): void {
    try {
      localStorage.setItem(
        MUTE_STORAGE_KEY,
        JSON.stringify({ musicMuted: this.musicMuted, voiceMuted: this.voiceMuted }),
      );
    } catch {
      // Ignore storage write failures
    }
  }

  public getSnapshot(): AudioStateSnapshot {
    return {
      musicMuted: this.musicMuted,
      voiceMuted: this.voiceMuted,
      currentMusicWorld: this.currentMusicWorld,
      isVoicePlaying: Boolean(this.activeVoicePath),
      activeVoicePath: this.activeVoicePath,
    };
  }

  public subscribe(listener: AudioListener): () => void {
    this.listeners.add(listener);
    listener(this.getSnapshot());
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit(): void {
    const snap = this.getSnapshot();
    for (const listener of this.listeners) {
      listener(snap);
    }
  }

  public markUserGesture(): void {
    this.userUnlocked = true;
    if (this.currentMusicWorld && !this.musicMuted && this.musicEl && this.musicEl.paused) {
      void this.musicEl.play().catch(() => {
        // Ignore autoplay rejection
      });
    }
  }

  public setMusicMuted(muted: boolean): void {
    this.musicMuted = muted;
    this.savePrefs();
    if (this.musicEl) {
      this.musicEl.muted = muted;
      if (!muted && this.userUnlocked && this.currentMusicWorld && this.musicEl.paused) {
        void this.musicEl.play().catch(() => {});
      }
    } else if (!muted && this.userUnlocked && this.currentMusicWorld) {
      void this.playWorldMusic(this.currentMusicWorld);
    }
    this.emit();
  }

  public setVoiceMuted(muted: boolean): void {
    this.voiceMuted = muted;
    this.savePrefs();
    if (muted) {
      this.stopVoice();
    }
    this.emit();
  }

  public toggleMusicMute(): boolean {
    this.setMusicMuted(!this.musicMuted);
    return this.musicMuted;
  }

  public toggleVoiceMute(): boolean {
    this.setVoiceMuted(!this.voiceMuted);
    return this.voiceMuted;
  }

  private setMusicDuck(ducked: boolean): void {
    if (!this.musicEl) return;
    this.musicEl.volume = ducked ? MUSIC_DUCKED_VOLUME : MUSIC_BASE_VOLUME;
  }

  public stopVoice(): void {
    this.voiceRequestId += 1;
    if (this.voiceEl) {
      try {
        this.voiceEl.onended = null;
        this.voiceEl.onerror = null;
        this.voiceEl.pause();
        this.voiceEl.src = '';
      } catch {
        // Ignore cleanup errors
      }
      this.voiceEl = null;
    }
    if (this.activeVoicePath) {
      this.activeVoicePath = null;
      this.setMusicDuck(false);
      this.emit();
    }
  }

  public stopMusic(): void {
    this.musicRequestId += 1;
    this.currentMusicWorld = null;
    if (this.musicEl) {
      try {
        this.musicEl.pause();
        this.musicEl.src = '';
      } catch {
        // Ignore cleanup errors
      }
      this.musicEl = null;
    }
    this.emit();
  }

  public stopAll(): void {
    this.stopVoice();
    this.stopMusic();
  }

  public async playWorldMusic(worldId: WorldId): Promise<AudioPlaybackResult> {
    if (this.currentMusicWorld === worldId && this.musicEl) {
      this.musicEl.muted = this.musicMuted;
      if (!this.musicMuted && this.userUnlocked && this.musicEl.paused) {
        try {
          await this.musicEl.play();
          return 'played';
        } catch {
          return 'blocked';
        }
      }
      return this.musicMuted ? 'muted' : 'played';
    }

    const reqId = ++this.musicRequestId;
    if (this.musicEl) {
      try {
        this.musicEl.pause();
        this.musicEl.src = '';
      } catch {
        // Ignore
      }
      this.musicEl = null;
    }
    this.currentMusicWorld = worldId;
    this.emit();

    const path = MUSIC_AUDIO[worldId];
    const available = await checkAudioAvailable(path);
    if (reqId !== this.musicRequestId) return 'cancelled';
    if (!available) return 'missing';
    if (this.musicMuted) return 'muted';
    if (!this.userUnlocked) return 'blocked';

    const audio = new Audio(resolveAssetUrl(path));
    audio.loop = true;
    audio.muted = this.musicMuted;
    audio.volume = this.activeVoicePath ? MUSIC_DUCKED_VOLUME : MUSIC_BASE_VOLUME;
    this.musicEl = audio;

    try {
      await audio.play();
      return 'played';
    } catch {
      return 'blocked';
    }
  }

  /**
   * Plays a single foreground voice-over recording. Stops any currently playing voice
   * first, ducks background music during narration, and restores volume afterwards.
   * Never uses TTS or fake audio when the real recording is unavailable.
   */
  public async playVoice(rawPath: string): Promise<AudioPlaybackResult> {
    this.stopVoice();
    if (!rawPath) return 'missing';
    if (this.voiceMuted) return 'muted';

    const reqId = this.voiceRequestId;
    const available = await checkAudioAvailable(rawPath);
    if (reqId !== this.voiceRequestId) return 'cancelled';
    if (!available) return 'missing';

    const audio = new Audio(resolveAssetUrl(rawPath));
    audio.volume = VOICE_VOLUME;
    this.voiceEl = audio;
    this.activeVoicePath = rawPath;
    this.setMusicDuck(true);
    this.emit();

    return new Promise<AudioPlaybackResult>((resolve) => {
      const finalize = (result: AudioPlaybackResult) => {
        if (reqId !== this.voiceRequestId) {
          resolve('cancelled');
          return;
        }
        this.voiceEl = null;
        this.activeVoicePath = null;
        this.setMusicDuck(false);
        this.emit();
        resolve(result);
      };

      audio.onended = () => finalize('played');
      audio.onerror = () => finalize('error');

      audio.play().catch(() => finalize('blocked'));
    });
  }

  public async playVoiceSequence(paths: string[]): Promise<void> {
    for (const path of paths) {
      if (this.voiceMuted) break;
      const result = await this.playVoice(path);
      if (result === 'cancelled' || result === 'muted') break;
    }
  }
}

export const audioManager = new WorbleAudioManager();
