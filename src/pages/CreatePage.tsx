import { useEffect } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Images } from 'lucide-react';
import type { WorldId } from '../contracts/game';
import { WORLD_METADATA } from '../data/definitions';
import { audioManager } from '../services/audioManager';
import { useWorble } from '../app/AppProviders';
import { WorldHeader } from '../components/ui/WorldHeader';
import { RotatePrompt } from '../components/ui/RotatePrompt';
import { CreateWorld } from '../features/create/CreateWorld';

function isValidWorldId(value?: string): value is WorldId {
  return value === 'garden' || value === 'playroom' || value === 'kitchen';
}

export function CreatePage() {
  const { worldId: rawWorldId } = useParams<{ worldId: string }>();
  const [searchParams] = useSearchParams();
  const initialWorldId = searchParams.get('savedId');
  const worldId: WorldId = isValidWorldId(rawWorldId) ? rawWorldId : 'garden';
  const navigate = useNavigate();
  const { profile, progressMap, unlockObject, audioState, toggleMusicMute, toggleVoiceMute } = useWorble();
  const meta = WORLD_METADATA[worldId];

  useEffect(() => {
    return () => {
      audioManager.stopAll();
    };
  }, []);

  return (
    <div className="flex h-[100dvh] w-full flex-col overflow-hidden bg-[var(--color-cream)]">
      <WorldHeader
        title={`${meta.name} · Create`}
        subtitle="Build & draw your scene"
        onBack={() => navigate('/worlds/create')}
        onHome={() => navigate('/play')}
        musicMuted={audioState.musicMuted}
        voiceMuted={audioState.voiceMuted}
        onToggleMusic={toggleMusicMute}
        onToggleVoice={toggleVoiceMute}
        rightSlot={
          <button
            type="button"
            onClick={() => navigate('/my-worlds')}
            aria-label="My Worlds gallery"
            className="worble-btn-press inline-flex h-10 items-center gap-1.5 rounded-xl bg-[var(--color-lavender-soft)] px-3 text-xs font-extrabold text-[var(--color-lavender-deep)]"
          >
            <Images className="h-4 w-4" />
            <span className="hidden md:inline">My Worlds</span>
          </button>
        }
      />
      <RotatePrompt />
      <CreateWorld
        worldId={worldId}
        ownerId={profile.ownerId}
        initialWorldId={initialWorldId}
        progressMap={progressMap}
        onUnlockObject={unlockObject}
      />
    </div>
  );
}
