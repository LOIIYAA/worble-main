import { useEffect, useState } from 'react';
import { Download, Save, X } from 'lucide-react';
import type { WorldId } from '../../contracts/game';
import { WORLD_METADATA } from '../../data/definitions';

interface SaveWorldModalProps {
  open: boolean;
  worldId: WorldId;
  initialTitle: string;
  initialStory: string;
  isUpdatingExisting: boolean;
  previewUrl: string | null;
  saving: boolean;
  onSave: (title: string, story: string) => void;
  onDownloadPng: () => void;
  onClose: () => void;
}

export function SaveWorldModal({
  open,
  worldId,
  initialTitle,
  initialStory,
  isUpdatingExisting,
  previewUrl,
  saving,
  onSave,
  onDownloadPng,
  onClose,
}: SaveWorldModalProps) {
  const defaultTitle = `My ${WORLD_METADATA[worldId].name}`;
  const [title, setTitle] = useState(initialTitle || defaultTitle);
  const [story, setStory] = useState(initialStory);

  useEffect(() => {
    if (open) {
      setTitle(initialTitle || defaultTitle);
      setStory(initialStory);
    }
  }, [open, initialTitle, initialStory, defaultTitle]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#304638]/45 p-3 backdrop-blur-[2px] animate-worble-fade sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="save-world-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="worble-scroll flex max-h-[92vh] w-full max-w-2xl flex-col overflow-y-auto rounded-[28px] border-2 border-[var(--color-border)] bg-[var(--color-paper)] p-5 shadow-[var(--shadow-lift)] animate-worble-pop sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <h2 id="save-world-title" className="font-display text-2xl font-bold text-[var(--color-ink)]">
            {isUpdatingExisting ? 'Update Your World' : 'Save Your World'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close save dialog"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-cream)] text-[var(--color-ink)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 flex flex-col gap-5 sm:flex-row">
          {/* Scene preview */}
          <div className="flex w-full shrink-0 flex-col gap-2 sm:w-56">
            <div className="aspect-[16/10] w-full overflow-hidden rounded-2xl border-2 border-[var(--color-border)] bg-[var(--color-cream)]">
              {previewUrl ? (
                <img src={previewUrl} alt="World preview" className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-xs font-bold text-[var(--color-ink-muted)]">
                  Preparing preview...
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={onDownloadPng}
              className="worble-btn-press inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-xl bg-[var(--color-sky-soft)] text-xs font-extrabold text-[var(--color-sky-deep)]"
            >
              <Download className="h-4 w-4" />
              Download Clean PNG
            </button>
          </div>

          {/* Form fields */}
          <div className="flex flex-1 flex-col gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-extrabold text-[var(--color-ink)]">Title</span>
              <input
                type="text"
                maxLength={60}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={defaultTitle}
                className="min-h-[44px] rounded-xl border-2 border-[var(--color-border)] bg-white px-3.5 text-base font-bold text-[var(--color-ink)] placeholder:text-[var(--color-ink-subtle)] focus:border-[var(--color-sky-deep)] focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-extrabold text-[var(--color-ink)]">
                Tell Your Story (optional, with adult help)
              </span>
              <textarea
                rows={3}
                maxLength={320}
                value={story}
                onChange={(e) => setStory(e.target.value)}
                placeholder="Write a sentence or two about what is happening in your world..."
                className="rounded-xl border-2 border-[var(--color-border)] bg-white p-3 text-sm font-semibold text-[var(--color-ink)] placeholder:text-[var(--color-ink-subtle)] focus:border-[var(--color-sky-deep)] focus:outline-none"
              />
            </label>

            <p className="text-xs font-semibold leading-relaxed text-[var(--color-ink-subtle)]">
              Saved privately on this device. Clearing your browser storage removes local worlds and drawings.
            </p>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-end gap-2.5 border-t border-[var(--color-border)] pt-4">
          <button
            type="button"
            onClick={onClose}
            className="worble-btn-press inline-flex min-h-[44px] items-center justify-center rounded-2xl bg-[var(--color-cream)] px-5 text-sm font-extrabold text-[var(--color-ink)]"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => onSave(title.trim() || defaultTitle, story.trim())}
            className="worble-btn-press inline-flex min-h-[44px] items-center justify-center gap-2 rounded-2xl bg-[var(--color-leaf)] px-6 text-sm font-extrabold text-[#1D3E17] shadow-[0_3px_0_rgba(48,70,56,0.18)] disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            <span>{saving ? 'Saving...' : 'Save to My Worlds'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
