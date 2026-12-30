import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import type { WorldId } from '../contracts/game';
import { WORLD_METADATA } from '../data/definitions';
import { audioManager } from '../services/audioManager';
import { useWorble } from '../app/AppProviders';
import { WorldHeader } from '../components/ui/WorldHeader';
import { RotatePrompt } from '../components/ui/RotatePrompt';
import { ExploreWorld } from '../features/explore/ExploreWorld';

function isValidWorldId(value?: string): value is WorldId {
  return value === 'garden' || value === 'playroom' || value === 'kitchen';
}

export function ExplorePage() {
  const { worldId: rawWorldId } = useParams<{ worldId: string }>();
  const worldId: WorldId = isValidWorldId(rawWorldId) ? rawWorldId : 'garden';
  const navigate = useNavigate();
  const { audioState, toggleMusicMute, toggleVoiceMute, completeExplorePuzzle } = useWorble();
  const meta = WORLD_METADATA[worldId];

  useEffect(() => {
    return () => {
      audioManager.stopAll();
    };
  }, []);

  return (
    <div className="flex h-[100dvh] w-full flex-col overflow-hidden bg-[var(--color-cream)]">
      <WorldHeader
        title={`${meta.name} · Explore`}
        subtitle="Tap pictures to learn"
        onBack={() => navigate('/worlds/explore')}
        onHome={() => navigate('/play')}
        musicMuted={audioState.musicMuted}
        voiceMuted={audioState.voiceMuted}
        onToggleMusic={toggleMusicMute}
        onToggleVoice={toggleVoiceMute}
      />
      <RotatePrompt />
      <ExploreWorld
        worldId={worldId}
        onExplorePuzzleComplete={completeExplorePuzzle}
      />
    </div>
  );
}
