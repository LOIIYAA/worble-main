import { RotateCcw, X } from 'lucide-react';
import { useState } from 'react';

/**
 * Gentle, dismissible landscape orientation suggestion shown on narrow portrait
 * gameplay screens. Never blocks users from continuing if they prefer portrait.
 */
export function RotatePrompt() {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) return null;

  return (
    <div className="fixed inset-x-3 top-16 z-40 flex items-center justify-between gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-paper)] px-4 py-2.5 shadow-[var(--shadow-card)] sm:hidden [@media(orientation:landscape)]:hidden">
      <div className="flex items-center gap-2.5 text-sm font-bold text-[var(--color-ink)]">
        <RotateCcw className="h-4 w-4 shrink-0 text-[var(--color-sky-deep)]" />
        <span>Turn sideways for a bigger world view!</span>
      </div>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Dismiss rotate suggestion"
        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--color-cream)] text-[var(--color-ink)]"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
