interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: 'neutral' | 'danger';
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  tone = 'neutral',
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#304638]/40 p-4 backdrop-blur-[2px] animate-worble-fade"
      role="dialog"
      aria-modal="true"
      aria-labelledby="worble-confirm-title"
    >
      <div className="w-full max-w-sm rounded-3xl bg-[var(--color-paper)] p-6 shadow-[var(--shadow-lift)] animate-worble-pop">
        <h2 id="worble-confirm-title" className="font-display text-xl font-bold text-[var(--color-ink)]">
          {title}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[var(--color-ink-muted)]">{message}</p>
        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="worble-btn-press inline-flex min-h-[44px] items-center justify-center rounded-2xl bg-[var(--color-cream)] px-5 text-sm font-bold text-[var(--color-ink)] hover:bg-[var(--color-sun-soft)]"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`worble-btn-press inline-flex min-h-[44px] items-center justify-center rounded-2xl px-5 text-sm font-bold ${
              tone === 'danger'
                ? 'bg-[var(--color-coral)] text-[#4A1410] hover:brightness-95'
                : 'bg-[var(--color-leaf)] text-[#1D3E17] hover:brightness-95'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
