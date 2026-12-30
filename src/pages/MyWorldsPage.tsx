import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Home } from 'lucide-react';
import { useWorble } from '../app/AppProviders';
import { MyWorlds } from '../features/gallery/MyWorlds';

export function MyWorldsPage() {
  const navigate = useNavigate();
  const { profile } = useWorble();

  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-cream)] text-[var(--color-ink)]">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => navigate('/play')}
            className="worble-btn-press inline-flex h-11 items-center gap-1.5 rounded-2xl bg-[var(--color-paper)] px-4 text-sm font-extrabold text-[var(--color-ink)] shadow-[var(--shadow-soft)]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('/play')}
            aria-label="Home"
            className="worble-btn-press inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--color-paper)] text-[var(--color-ink)] shadow-[var(--shadow-soft)]"
          >
            <Home className="h-4 w-4" />
          </button>
        </div>

        <h1 className="font-display text-2xl font-bold text-[var(--color-ink)]">My Worlds</h1>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-5 pb-12 pt-4 sm:px-8">
        <MyWorlds
          ownerId={profile.ownerId}
          onEditWorld={(world) => navigate(`/create/${world.worldId}?savedId=${encodeURIComponent(world.id)}`)}
          onStartCreating={() => navigate('/worlds/create')}
        />
      </main>
    </div>
  );
}
