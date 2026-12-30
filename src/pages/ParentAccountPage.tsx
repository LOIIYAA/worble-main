import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, CloudOff, HardDrive, ShieldCheck } from 'lucide-react';
import { BRAND_ASSETS } from '../data/assetCatalog';
import { authService } from '../services/authService';
import { useWorble } from '../app/AppProviders';
import { AssetImage } from '../components/ui/AssetImage';
import { BrandLogoSvg } from '../components/ui/PlaceholderArt';

export function ParentAccountPage() {
  const navigate = useNavigate();
  const { authState, profile, updateProfile } = useWorble();
  const [nickname, setNickname] = useState(profile.nickname);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authFeedback, setAuthFeedback] = useState<string | null>(null);

  const handleSaveNickname = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({ nickname: nickname.trim() });
    setSavedMsg('Nickname updated on this device.');
    window.setTimeout(() => setSavedMsg(null), 2400);
  };

  const handleSignInAttempt = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await authService.signIn(email, password);
    setAuthFeedback(res.message);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-cream)] text-[var(--color-ink)]">
      <header className="mx-auto flex w-full max-w-4xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
        <button
          type="button"
          onClick={() => navigate('/play')}
          className="worble-btn-press inline-flex h-11 items-center gap-1.5 rounded-2xl bg-[var(--color-paper)] px-4 text-sm font-extrabold text-[var(--color-ink)] shadow-[var(--shadow-soft)]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Hub</span>
        </button>

        <AssetImage
          src={BRAND_ASSETS.logo}
          alt="Worble"
          className="h-10 w-auto"
          fallback={<BrandLogoSvg className="h-10 w-auto" />}
        />
      </header>

      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-5 pb-12 pt-4 sm:px-8">
        <div>
          <h1 className="font-display text-3xl font-bold text-[var(--color-ink)]">
            Parent & Storage Settings
          </h1>
          <p className="mt-1 text-sm text-[var(--color-ink-muted)]">
            Worble works fully offline on this device. Parent accounts are optional and only used when cloud sync is configured.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {/* Honest local-only status */}
          <section className="flex flex-col gap-4 rounded-[26px] border border-[var(--color-border)] bg-[var(--color-paper)] p-6 shadow-[var(--shadow-soft)]">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--color-leaf-soft)] text-[var(--color-leaf-deep)]">
                <HardDrive className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-xl font-bold text-[var(--color-ink)]">Local Guest Mode</h2>
                <p className="text-xs font-bold text-[var(--color-ink-muted)]">Active right now</p>
              </div>
            </div>

            <p className="text-sm leading-relaxed text-[var(--color-ink-muted)]">
              Saved worlds, custom drawings, and unlocked items are kept privately in this browser using IndexedDB and localStorage. Clearing browser data will remove local creations.
            </p>

            <form onSubmit={handleSaveNickname} className="mt-1 flex flex-col gap-2">
              <label className="text-xs font-extrabold text-[var(--color-ink)]">
                Optional child nickname (no child email collected)
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  maxLength={24}
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder="Little explorer"
                  className="min-h-[44px] flex-1 rounded-xl border-2 border-[var(--color-border)] bg-white px-3 text-sm font-bold text-[var(--color-ink)] focus:border-[var(--color-sky-deep)] focus:outline-none"
                />
                <button
                  type="submit"
                  className="worble-btn-press inline-flex min-h-[44px] items-center rounded-xl bg-[var(--color-leaf)] px-4 text-xs font-extrabold text-[#1D3E17]"
                >
                  Save
                </button>
              </div>
              {savedMsg && <p className="text-xs font-bold text-[var(--color-leaf-deep)]">{savedMsg}</p>}
            </form>
          </section>

          {/* Optional Cloud Sign-In (honest unconfigured state) */}
          <section className="flex flex-col gap-4 rounded-[26px] border border-[var(--color-border)] bg-[var(--color-paper)] p-6 shadow-[var(--shadow-soft)]">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--color-sky-soft)] text-[var(--color-sky-deep)]">
                <CloudOff className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-xl font-bold text-[var(--color-ink)]">Optional Cloud Sync</h2>
                <p className="text-xs font-bold text-[var(--color-ink-muted)]">
                  {authState.configured ? 'Backend keys detected' : 'Not configured (local-only build)'}
                </p>
              </div>
            </div>

            <p className="text-sm leading-relaxed text-[var(--color-ink-muted)]">
              {authState.statusMessage}
            </p>

            <form onSubmit={(e) => void handleSignInAttempt(e)} className="flex flex-col gap-3">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Parent email"
                className="min-h-[44px] rounded-xl border-2 border-[var(--color-border)] bg-white px-3 text-sm font-bold text-[var(--color-ink)]"
              />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className="min-h-[44px] rounded-xl border-2 border-[var(--color-border)] bg-white px-3 text-sm font-bold text-[var(--color-ink)]"
              />
              <button
                type="submit"
                className="worble-btn-press inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[var(--color-sky)] px-4 text-sm font-extrabold text-[#124663]"
              >
                Sign In (Requires Cloud Setup)
              </button>
              {authFeedback && (
                <p className="rounded-xl bg-[var(--color-cream)] px-3 py-2 text-xs font-bold text-[var(--color-ink)]" role="status">
                  {authFeedback}
                </p>
              )}
            </form>
          </section>
        </div>

        <section className="flex items-start gap-3 rounded-[22px] border border-[var(--color-border)] bg-[var(--color-paper)]/80 p-5 text-xs font-semibold leading-relaxed text-[var(--color-ink-muted)]">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[var(--color-leaf-deep)]" />
          <div>
            <p className="font-extrabold text-[var(--color-ink)]">Privacy note</p>
            <p className="mt-1">
              Worble does not require child emails, public galleries, or third-party tracking. It offers playful early language exploration and creative play, not clinical speech-delay treatment.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
