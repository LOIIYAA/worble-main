import React from 'react';
import { ArrowLeft, Home, Volume2, VolumeX, Music } from 'lucide-react';

interface WorldHeaderProps {
  title: string;
  subtitle?: string;
  onBack: () => void;
  onHome: () => void;
  musicMuted: boolean;
  voiceMuted: boolean;
  onToggleMusic: () => void;
  onToggleVoice: () => void;
  rightSlot?: React.ReactNode;
}

export function WorldHeader({
  title,
  subtitle,
  onBack,
  onHome,
  musicMuted,
  voiceMuted,
  onToggleMusic,
  onToggleVoice,
  rightSlot,
}: WorldHeaderProps) {
  return (
    <header className="relative z-20 flex h-14 shrink-0 items-center justify-between gap-2 border-b border-[var(--color-border)] bg-[var(--color-paper)]/95 px-3 backdrop-blur-sm sm:px-5">
      <div className="flex min-w-0 items-center gap-2">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back"
          className="worble-btn-press inline-flex h-10 min-w-[44px] items-center justify-center gap-1.5 rounded-xl bg-[var(--color-cream)] px-3 text-sm font-bold text-[var(--color-ink)] hover:bg-[var(--color-sun-soft)]"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" />
          <span className="hidden sm:inline">Back</span>
        </button>

        <button
          type="button"
          onClick={onHome}
          aria-label="Home"
          className="worble-btn-press inline-flex h-10 min-w-[44px] items-center justify-center rounded-xl bg-[var(--color-cream)] px-2.5 text-[var(--color-ink)] hover:bg-[var(--color-sun-soft)]"
        >
          <Home className="h-4 w-4" />
        </button>

        <div className="ml-1 flex min-w-0 items-baseline gap-2">
          <h1 className="font-display truncate text-lg font-bold text-[var(--color-ink)] sm:text-xl">
            {title}
          </h1>
          {subtitle && (
            <span className="hidden truncate text-xs font-bold text-[var(--color-ink-muted)] md:inline">
              · {subtitle}
            </span>
          )}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
        {rightSlot}

        <button
          type="button"
          onClick={onToggleVoice}
          aria-label={voiceMuted ? 'Unmute voice' : 'Mute voice'}
          title={voiceMuted ? 'Voice muted' : 'Voice on'}
          className={`worble-btn-press inline-flex h-10 min-w-[44px] items-center justify-center gap-1 rounded-xl px-2.5 text-xs font-bold ${
            voiceMuted
              ? 'bg-[var(--color-coral-soft)] text-[var(--color-coral-deep)]'
              : 'bg-[var(--color-sky-soft)] text-[var(--color-sky-deep)]'
          }`}
        >
          {voiceMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          <span className="hidden lg:inline">Voice</span>
        </button>

        <button
          type="button"
          onClick={onToggleMusic}
          aria-label={musicMuted ? 'Unmute music' : 'Mute music'}
          title={musicMuted ? 'Music muted' : 'Music on'}
          className={`worble-btn-press inline-flex h-10 min-w-[44px] items-center justify-center gap-1 rounded-xl px-2.5 text-xs font-bold ${
            musicMuted
              ? 'bg-[var(--color-coral-soft)] text-[var(--color-coral-deep)]'
              : 'bg-[var(--color-leaf-soft)] text-[var(--color-leaf-deep)]'
          }`}
        >
          <Music className="h-4 w-4" />
          <span className="hidden lg:inline">Music</span>
        </button>
      </div>
    </header>
  );
}
