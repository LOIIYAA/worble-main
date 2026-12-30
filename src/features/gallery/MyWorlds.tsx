import { useCallback, useEffect, useRef, useState } from 'react';
import { Download, Eye, Pencil, Plus, Trash2, X } from 'lucide-react';
import { audioManager } from '../../services/audioManager';
import type { SavedWorld } from '../../contracts/game';
import { WORLD_METADATA } from '../../data/definitions';
import { localRepository } from '../../services/localRepository';
import { WobyMascot } from '../../components/mascot/WobyMascot';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { WorldStage } from '../world/WorldStage';
import { renderSceneToBlob, triggerBlobDownload } from '../create/exportScene';


interface MyWorldsProps {
  ownerId: string;
  onEditWorld: (world: SavedWorld) => void;
  onStartCreating: () => void;
}

export function MyWorlds({ ownerId, onEditWorld, onStartCreating }: MyWorldsProps) {
  const [worlds, setWorlds] = useState<SavedWorld[]>([]);
  const [loading, setLoading] = useState(true);
  const [thumbUrls, setThumbUrls] = useState<Record<string, string>>({});
  const thumbUrlsRef = useRef<Record<string, string>>({});

  const [viewingWorld, setViewingWorld] = useState<SavedWorld | null>(null);
  const [viewingDrawingUrls, setViewingDrawingUrls] = useState<Record<string, string>>({});
  const viewingDrawingUrlsRef = useRef<Record<string, string>>({});

  const [deleteTarget, setDeleteTarget] = useState<SavedWorld | null>(null);

  const loadWorlds = useCallback(async () => {
    setLoading(true);
    try {
      const list = await localRepository.list(ownerId);
      setWorlds(list);

      const nextThumbs: Record<string, string> = {};
      for (const w of list) {
        if (w.thumbnailId) {
          const blob = await localRepository.getBlob(ownerId, w.thumbnailId);
          if (blob) {
            nextThumbs[w.id] = URL.createObjectURL(blob);
          }
        }
      }
      for (const oldUrl of Object.values(thumbUrlsRef.current)) {
        URL.revokeObjectURL(oldUrl);
      }
      thumbUrlsRef.current = nextThumbs;
      setThumbUrls(nextThumbs);
    } catch {
      setWorlds([]);
    } finally {
      setLoading(false);
    }
  }, [ownerId]);

  useEffect(() => {
    void loadWorlds();
    return () => {
      for (const url of Object.values(thumbUrlsRef.current)) {
        URL.revokeObjectURL(url);
      }
      thumbUrlsRef.current = {};
      for (const url of Object.values(viewingDrawingUrlsRef.current)) {
        URL.revokeObjectURL(url);
      }
      viewingDrawingUrlsRef.current = {};
    };
  }, [loadWorlds]);

  const loadDrawingsForWorld = async (world: SavedWorld): Promise<Record<string, string>> => {
    const urls: Record<string, string> = {};
    for (const dId of world.drawingIds) {
      const blob = await localRepository.getBlob(ownerId, dId);
      if (blob) {
        urls[dId] = URL.createObjectURL(blob);
      }
    }
    return urls;
  };

  const handleOpenViewer = async (world: SavedWorld) => {
    audioManager.markUserGesture();

    for (const u of Object.values(viewingDrawingUrlsRef.current)) {
      URL.revokeObjectURL(u);
    }

    const urls = await loadDrawingsForWorld(world);
    viewingDrawingUrlsRef.current = urls;
    setViewingDrawingUrls(urls);
    setViewingWorld(world);

    void audioManager.playWorldMusic(world.worldId);
  };

  const handleCloseViewer = () => {
    audioManager.stopMusic();

    setViewingWorld(null);

    for (const u of Object.values(viewingDrawingUrlsRef.current)) {
      URL.revokeObjectURL(u);
    }

    viewingDrawingUrlsRef.current = {};
    setViewingDrawingUrls({});
  };

  const handleDownloadWorld = async (world: SavedWorld) => {
    const tempUrls = await loadDrawingsForWorld(world);
    try {
      const blob = await renderSceneToBlob(world.worldId, world.objects, tempUrls);
      if (blob) {
        const slug = world.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
        triggerBlobDownload(blob, `${slug || world.id}.png`);
      }
    } finally {
      for (const u of Object.values(tempUrls)) {
        URL.revokeObjectURL(u);
      }
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    await localRepository.remove(ownerId, deleteTarget.id);
    if (viewingWorld?.id === deleteTarget.id) {
      handleCloseViewer();
    }
    setDeleteTarget(null);
    await loadWorlds();
  };

  useEffect(() => {
    return () => {
      audioManager.stopMusic();
    };
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <p className="font-display text-lg font-bold text-[var(--color-ink-muted)]">
          Opening your storybook gallery...
        </p>
      </div>
    );
  }

  if (worlds.length === 0) {
    return (
      <div className="mx-auto flex max-w-lg flex-col items-center rounded-[28px] border-2 border-dashed border-[var(--color-border-strong)] bg-[var(--color-paper)] px-6 py-12 text-center shadow-[var(--shadow-soft)]">
        <WobyMascot pose="resting" className="h-36 w-36" />
        <h2 className="font-display mt-3 text-2xl font-bold text-[var(--color-ink)]">
          Your gallery is resting
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[var(--color-ink-muted)]">
          Build a garden, playroom, or kitchen scene in Create World, add your own drawings, and save your favorite creations right here.
        </p>
        <button
          type="button"
          onClick={onStartCreating}
          className="worble-btn-press mt-6 inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-[var(--color-sun)] px-6 text-base font-extrabold text-[#573B00] shadow-[0_4px_0_rgba(48,70,56,0.18)]"
        >
          <Plus className="h-5 w-5" />
          <span>Create a World</span>
        </button>
      </div>
    );
  }

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-bold text-[var(--color-ink-muted)]">
          {worlds.length} saved {worlds.length === 1 ? 'world' : 'worlds'} · Stored privately on this device
        </p>
        <button
          type="button"
          onClick={onStartCreating}
          className="worble-btn-press inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-[var(--color-sun)] px-5 text-sm font-extrabold text-[#573B00] shadow-[0_3px_0_rgba(48,70,56,0.18)]"
        >
          <Plus className="h-4 w-4" />
          <span>New World</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {worlds.map((world) => {
          const meta = WORLD_METADATA[world.worldId];
          const updatedLabel = new Date(world.updatedAt).toLocaleDateString(undefined, {
            month: 'short',
            day: 'numeric',
          });
          return (
            <article
              key={world.id}
              className="flex flex-col overflow-hidden rounded-[24px] border-2 border-[var(--color-border)] bg-[var(--color-paper)] shadow-[var(--shadow-soft)] transition-transform hover:-translate-y-0.5"
            >
              <button
                type="button"
                onClick={() => void handleOpenViewer(world)}
                style={{ backgroundColor: meta.ambientColor }}
                className="relative aspect-[16/10] w-full overflow-hidden border-b border-[var(--color-border)]"
              >
                {thumbUrls[world.id] ? (
                  <img
                    src={thumbUrls[world.id]}
                    alt={world.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center font-display text-lg font-bold text-[var(--color-ink)]">
                    {meta.name}
                  </div>
                )}
              </button>

              <div className="flex flex-1 flex-col p-4">
                <p className="text-xs font-extrabold text-[var(--color-ink-subtle)]">
                  {meta.name} · Updated {updatedLabel} · {world.objects.length} items
                </p>
                <h3 className="font-display mt-1 truncate text-xl font-bold text-[var(--color-ink)]">
                  {world.title}
                </h3>
                {world.story && (
                  <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-[var(--color-ink-muted)]">
                    {world.story}
                  </p>
                )}

                <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
                  <button
                    type="button"
                    onClick={() => onEditWorld(world)}
                    className="worble-btn-press inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[var(--color-leaf)] px-3 text-xs font-extrabold text-[#1D3E17]"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleOpenViewer(world)}
                    aria-label={`View ${world.title}`}
                    className="inline-flex h-[40px] w-[40px] items-center justify-center rounded-xl bg-[var(--color-sky-soft)] text-[var(--color-sky-deep)]"
                  >
                    <Eye className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDownloadWorld(world)}
                    aria-label={`Download ${world.title}`}
                    className="inline-flex h-[40px] w-[40px] items-center justify-center rounded-xl bg-[var(--color-cream)] text-[var(--color-ink)]"
                  >
                    <Download className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(world)}
                    aria-label={`Delete ${world.title}`}
                    className="inline-flex h-[40px] w-[40px] items-center justify-center rounded-xl bg-[var(--color-coral-soft)] text-[var(--color-coral-deep)]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Viewer Modal */}
      {viewingWorld && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#304638]/55 p-3 backdrop-blur-[2px] animate-worble-fade sm:p-6"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) handleCloseViewer();
          }}
        >
          <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-[28px] border-2 border-[var(--color-border)] bg-[var(--color-paper)] shadow-[var(--shadow-lift)] animate-worble-pop">
            <div className="flex items-center justify-between gap-3 border-b border-[var(--color-border)] bg-[var(--color-cream)] px-5 py-3">
              <div className="min-w-0">
                <h2 className="font-display truncate text-xl font-bold text-[var(--color-ink)]">
                  {viewingWorld.title}
                </h2>
                <p className="text-xs font-bold text-[var(--color-ink-muted)]">
                  {WORLD_METADATA[viewingWorld.worldId].name}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const target = viewingWorld;
                    handleCloseViewer();
                    onEditWorld(target);
                  }}
                  className="worble-btn-press inline-flex h-10 items-center gap-1.5 rounded-xl bg-[var(--color-leaf)] px-4 text-xs font-extrabold text-[#1D3E17]"
                >
                  <Pencil className="h-4 w-4" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={handleCloseViewer}
                  aria-label="Close viewer"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-paper)] text-[var(--color-ink)]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="aspect-[16/10] w-full bg-[var(--color-cream)]">
              <WorldStage
                worldId={viewingWorld.worldId}
                objects={viewingWorld.objects}
                drawingUrls={viewingDrawingUrls}
                interactive={false}
              />
            </div>

            {viewingWorld.story && (
              <div className="border-t border-[var(--color-border)] bg-[var(--color-paper)] px-5 py-4">
                <p className="text-xs font-extrabold text-[var(--color-ink-subtle)]">Story</p>
                <p className="mt-1 text-sm leading-relaxed text-[var(--color-ink)]">{viewingWorld.story}</p>
              </div>
            )}
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete "${deleteTarget?.title ?? ''}"?`}
        message="This removes the saved world from this device. Your unlocked vocabulary items stay safe."
        confirmLabel="Delete"
        cancelLabel="Keep It"
        tone="danger"
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </>
  );
}
