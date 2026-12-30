import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Volume2 } from 'lucide-react';
import { NARRATION_AUDIO } from '../data/assetCatalog';
import { audioManager } from '../services/audioManager';
import { useWorble } from '../app/AppProviders';
import { WobyMascot } from '../components/mascot/WobyMascot';

export function WelcomePage() {
  const navigate = useNavigate();
  const { profile, updateProfile } = useWorble();
  const [nickname, setNickname] = useState(profile.nickname);
  const [audioNote, setAudioNote] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      audioManager.stopVoice();
    };
  }, []);

  const handleListenIntro = async () => {
    audioManager.markUserGesture();
    setAudioNote(null);
    const first = await audioManager.playVoice(NARRATION_AUDIO.opening.welcome);
    if (first === 'missing') {
      setAudioNote('Voice narration files are not installed yet — read along with Woby!');
      return;
    }
    if (first === 'played') {
      await audioManager.playVoice(NARRATION_AUDIO.opening.wobyIntro);
    }
  };

  const handleContinue = () => {
    audioManager.markUserGesture();
    updateProfile({ nickname: nickname.trim(), seenWelcome: true });
    navigate('/play');
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--color-cream)] px-5 py-10">
      <div className="w-full max-w-2xl rounded-[32px] border-2 border-[var(--color-border)] bg-[var(--color-paper)] p-7 text-center shadow-[var(--shadow-card)] animate-worble-pop sm:p-10">
        <div className="mx-auto w-fit">
          <WobyMascot pose="default" className="h-44 w-44 sm:h-52 sm:w-52" />
        </div>

        <h1 className="font-display mt-3 text-3xl font-bold text-[var(--color-ink)] sm:text-4xl">
          Hi, I’m Woby!
        </h1>
        <p className="mx-auto mt-3 max-w-md text-base leading-relaxed text-[var(--color-ink-muted)]">
          I’m excited to explore sunny gardens, cozy playrooms, and busy kitchens with you. Tap pictures to hear new words, then paint and build your very own worlds.
        </p>

        <div className="mt-5 flex flex-col items-center gap-2">
          <button
            type="button"
            onClick={() => void handleListenIntro()}
            className="worble-btn-press inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-[var(--color-sky-soft)] px-5 text-sm font-extrabold text-[var(--color-sky-deep)]"
          >
            <Volume2 className="h-4 w-4" />
            <span>Hear Woby Say Hello</span>
          </button>
          {audioNote && (
            <p className="text-xs font-semibold text-[var(--color-ink-subtle)]">{audioNote}</p>
          )}
        </div>

        <label className="mx-auto mt-7 block max-w-xs text-left">
          <span className="block text-xs font-extrabold text-[var(--color-ink-muted)]">
            Optional nickname (stored only on this device)
          </span>
          <input
            type="text"
            maxLength={24}
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            placeholder="Little explorer"
            className="mt-1.5 min-h-[46px] w-full rounded-2xl border-2 border-[var(--color-border)] bg-white px-4 text-base font-bold text-[var(--color-ink)] placeholder:text-[var(--color-ink-subtle)] focus:border-[var(--color-sky-deep)] focus:outline-none"
          />
        </label>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="worble-btn-press inline-flex min-h-[48px] items-center rounded-2xl bg-[var(--color-cream)] px-5 text-sm font-extrabold text-[var(--color-ink)]"
          >
            Back
          </button>
          <button
            type="button"
            onClick={handleContinue}
            className="worble-btn-press inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-[var(--color-leaf)] px-7 font-display text-lg font-bold text-[#1D3E17] shadow-[0_4px_0_rgba(48,70,56,0.18)]"
          >
            <span>Let’s Play</span>
            <ArrowRight className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
