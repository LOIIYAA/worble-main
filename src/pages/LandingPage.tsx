import { Link, useNavigate } from 'react-router-dom';
import { Compass, Palette, Play, User } from 'lucide-react';
import { BRAND_ASSETS } from '../data/assetCatalog';
import { audioManager } from '../services/audioManager';
import { useWorble } from '../app/AppProviders';
import { AssetImage } from '../components/ui/AssetImage';
import { BrandLogoSvg } from '../components/ui/PlaceholderArt';
import { WobyMascot } from '../components/mascot/WobyMascot';

export function LandingPage() {
  const navigate = useNavigate();
  const { profile } = useWorble();

  const handleStart = () => {
    audioManager.markUserGesture();
    if (profile.seenWelcome) {
      navigate('/play');
    } else {
      navigate('/welcome');
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-cream)] text-[var(--color-ink)]">
      {/* Clean top bar */}
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
        <Link
          to="/"
          className="inline-flex h-12 shrink-0 items-center"
          aria-label="Worble home"
        >
          <BrandLogoSvg className="h-11 w-auto" />
        </Link>

        <nav className="hidden items-center gap-7 text-sm font-bold text-[var(--color-ink-muted)] sm:flex">
          <Link to="/worlds/explore" className="whitespace-nowrap hover:text-[var(--color-ink)] hover:underline">
            Explore
          </Link>
          <Link to="/worlds/create" className="whitespace-nowrap hover:text-[var(--color-ink)] hover:underline">
            Create
          </Link>
          <Link to="/my-worlds" className="whitespace-nowrap hover:text-[var(--color-ink)] hover:underline">
            My Worlds
          </Link>
        </nav>

        <Link
          to="/account"
          className="worble-btn-press inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-2xl border border-[var(--color-border)] bg-[var(--color-paper)] px-4 text-sm font-extrabold text-[var(--color-ink)] shadow-[var(--shadow-soft)] hover:bg-[var(--color-sun-soft)] whitespace-nowrap"
        >
          <User className="h-4 w-4" />
          <span>Parent Sign In</span>
        </Link>
      </header>

      {/* Main storybook hero */}
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-5 pb-12 pt-6 sm:px-8">
        <section className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col items-center text-center lg:col-span-7 lg:items-start lg:text-left">

            <h1 className="font-display text-balance text-4xl font-bold leading-[1.08] sm:text-5xl lg:text-6xl">
              <span className="text-[#549C48]">Little </span>
              <span className="text-[#369BCC]">words,</span>
              <br />
              <span className="text-[#EA8075]">wonderful </span>
              <span className="text-[#9475C7]">worlds.</span>
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-[var(--color-ink-muted)] sm:text-lg">
              Explore to Learn. Create to Express. A playful storybook space where young learners discover everyday English words, solve gentle picture puzzles, and build scenes with their own drawings.
            </p>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
              <button
                type="button"
                onClick={handleStart}
                className="worble-btn-press inline-flex min-h-[56px] items-center gap-2.5 rounded-2xl bg-[var(--color-leaf)] px-8 font-display text-xl font-bold text-[#1D3E17] shadow-[0_5px_0_rgba(48,70,56,0.22)] hover:brightness-95"
              >
                <Play className="h-5 w-5 fill-current" />
                <span>Start Playing</span>
              </button>

              {profile.seenWelcome && (
                <button
                  type="button"
                  onClick={() => {
                    audioManager.markUserGesture();
                    navigate('/welcome');
                  }}
                  className="worble-btn-press inline-flex min-h-[56px] items-center rounded-2xl border border-[var(--color-border)] bg-[var(--color-paper)] px-6 text-sm font-extrabold text-[var(--color-ink)] hover:bg-[var(--color-sun-soft)]"
                >
                  Meet Woby
                </button>
              )}
            </div>

            <p className="mt-5 text-xs font-semibold text-[var(--color-ink-subtle)]">
              Play right away as a guest on this device · No account or email required for kids
            </p>
          </div>

          <div className="flex justify-center lg:col-span-5">
            <div className="relative flex aspect-square w-full max-w-[360px] items-center justify-center rounded-[40px] border-2 border-[var(--color-border)] bg-[var(--color-paper)] p-8 shadow-[var(--shadow-card)]">
              <WobyMascot pose="painter" className="h-64 w-64 sm:h-72 sm:w-72" />
            </div>
          </div>
        </section>

        {/* Two-mode explanation */}
        <section className="mt-14 grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="flex items-start gap-4 rounded-[26px] border border-[var(--color-border)] bg-[var(--color-paper)] p-6 shadow-[var(--shadow-soft)]">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[var(--color-sky-soft)] text-[var(--color-sky-deep)]">
              <Compass className="h-7 w-7" />
            </div>
            <div>
              <h2 className="font-display text-2xl font-bold text-[var(--color-ink)]">Explore World</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--color-ink-muted)]">
                Tap pictures inside the Garden, Playroom, and Kitchen to hear everyday words, sound out letters and syllables, and try optional 4-piece picture puzzles.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4 rounded-[26px] border border-[var(--color-border)] bg-[var(--color-paper)] p-6 shadow-[var(--shadow-soft)]">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[var(--color-sun-soft)] text-[var(--color-sun-deep)]">
              <Palette className="h-7 w-7" />
            </div>
            <div>
              <h2 className="font-display text-2xl font-bold text-[var(--color-ink)]">Create World</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--color-ink-muted)]">
                Arrange scenes freely, unlock stickers by learning or skipping ahead anytime, paint transparent drawings in the Drawing Studio, and save your stories to My Worlds.
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet, honest footer */}
      <footer className="border-t border-[var(--color-border)] bg-[var(--color-paper)]/70 px-5 py-5 text-center text-xs font-semibold text-[var(--color-ink-subtle)]">
        <p className="mx-auto max-w-2xl">
          Worble offers opportunities for early vocabulary exposure and creative expression. It is not a medical or clinically validated speech-delay treatment.
        </p>
      </footer>
    </div>
  );
}
