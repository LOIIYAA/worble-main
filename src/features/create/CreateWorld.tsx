import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDownToLine, ArrowUpFromLine, Download, RotateCcw, Save, Trash2 } from 'lucide-react';
import type {
  AssetDefinition,
  CustomDrawingMeta,
  DrawingAsset,
  SavedWorld,
  SceneObject,
  WorldId,
} from '../../contracts/game';
import { STAGE_HEIGHT, STAGE_WIDTH } from '../../contracts/game';
import { NARRATION_AUDIO } from '../../data/assetCatalog';
import { WORLD_METADATA } from '../../data/definitions';
import { DEFAULT_CREATE_OBJECT_SIZE } from '../../data/worldLayouts';
import { audioManager } from '../../services/audioManager';
import { localRepository } from '../../services/localRepository';
import { type ProgressMap } from '../../services/unlockStore';
import { WorldStage } from '../world/WorldStage';
import { clampToStage, clientToLogical, type StageTransform } from '../world/coordinates';
import { VocabularyModal } from '../vocabulary/VocabularyModal';
import { PuzzleModal } from '../puzzle/PuzzleModal';
import { DrawingStudio } from '../drawing';
import { SaveWorldModal } from '../gallery/SaveWorldModal';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { Inventory } from './Inventory';
import { renderSceneToBlob, triggerBlobDownload } from './exportScene';

interface CreateWorldProps {
  worldId: WorldId;
  ownerId: string;
  initialWorldId?: string | null;
  progressMap: ProgressMap;
  onUnlockObject: (worldId: WorldId, objectId: string, via: 'puzzle' | 'skip') => void;
  onNotify?: (msg: string) => void;
  onRegisterSaveTrigger?: (fn: () => void) => void;
}

type InteractionMode =
  | {
      kind: 'drag';
      instanceId: string;
      startClientX: number;
      startClientY: number;
      startObjX: number;
      startObjY: number;
      transform: StageTransform;
    }
  | {
      kind: 'resize';
      instanceId: string;
      centerClientX: number;
      centerClientY: number;
      startDist: number;
      startWidth: number;
      startHeight: number;
    }
  | {
      kind: 'rotate';
      instanceId: string;
      centerClientX: number;
      centerClientY: number;
      startAngle: number;
      startRotation: number;
    };

export function CreateWorld({
  worldId,
  ownerId,
  initialWorldId = null,
  progressMap,
  onUnlockObject,
  onNotify,
  onRegisterSaveTrigger,
}: CreateWorldProps) {
  const [objects, setObjects] = useState<SceneObject[]>([]);
  const [selectedInstanceId, setSelectedInstanceId] = useState<string | null>(null);
  const [worldTitle, setWorldTitle] = useState(`My ${WORLD_METADATA[worldId].name}`);
  const [worldStory, setWorldStory] = useState('');
  const [editingWorldId, setEditingWorldId] = useState<string | null>(initialWorldId);
  const [editingCreatedAt, setEditingCreatedAt] = useState<string | null>(null);

  // Drawing library & live object URLs (revoked cleanly on unmount/delete)
  const [drawings, setDrawings] = useState<CustomDrawingMeta[]>([]);
  const [drawingUrls, setDrawingUrls] = useState<Record<string, string>>({});
  const drawingUrlsRef = useRef<Record<string, string>>({});

  // Modal states
  const [activeVocabAsset, setActiveVocabAsset] = useState<AssetDefinition | null>(null);
  const [activePuzzleAsset, setActivePuzzleAsset] = useState<AssetDefinition | null>(null);
  const [drawingOpen, setDrawingOpen] = useState(false);
  const [saveOpen, setSaveOpen] = useState(false);
  const [savePreviewUrl, setSavePreviewUrl] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const interactionRef = useRef<InteractionMode | null>(null);
  const objectsRef = useRef<SceneObject[]>([]);
  const hydratedRef = useRef(false);

  useEffect(() => {
    objectsRef.current = objects;
  }, [objects]);

  const showToast = useCallback(
    (msg: string) => {
      setToast(msg);
      onNotify?.(msg);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = window.setTimeout(() => setToast(null), 2600);
    },
    [onNotify],
  );

  // Load saved drawings & recreate object URLs safely
  const loadDrawings = useCallback(async () => {
    try {
      const list = await localRepository.listDrawings(ownerId);
      setDrawings(list);
      const nextUrls: Record<string, string> = {};
      for (const meta of list) {
        if (drawingUrlsRef.current[meta.id]) {
          nextUrls[meta.id] = drawingUrlsRef.current[meta.id];
        } else {
          const blob = await localRepository.getBlob(ownerId, meta.id);
          if (blob) {
            nextUrls[meta.id] = URL.createObjectURL(blob);
          }
        }
      }
      // Revoke stale URLs no longer in list
      for (const [id, url] of Object.entries(drawingUrlsRef.current)) {
        if (!nextUrls[id]) {
          URL.revokeObjectURL(url);
        }
      }
      drawingUrlsRef.current = nextUrls;
      setDrawingUrls(nextUrls);
    } catch {
      // Ignore IndexedDB unavailability
    }
  }, [ownerId]);

  useEffect(() => {
    void loadDrawings();
    return () => {
      for (const url of Object.values(drawingUrlsRef.current)) {
        URL.revokeObjectURL(url);
      }
      drawingUrlsRef.current = {};
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, [loadDrawings]);

  // Load world music + hydrate existing saved world or local draft
  useEffect(() => {
    hydratedRef.current = false;
    void audioManager.playWorldMusic(worldId);
    void audioManager.playVoice(NARRATION_AUDIO.create.intro);

    let active = true;
    const hydrate = async () => {
      try {
        if (initialWorldId) {
          const saved = await localRepository.get(ownerId, initialWorldId);
          if (active && saved) {
            setObjects(saved.objects);
            setWorldTitle(saved.title);
            setWorldStory(saved.story);
            setEditingWorldId(saved.id);
            setEditingCreatedAt(saved.createdAt);
            // Ensure any drawing referenced by the saved world has an object URL
            for (const dId of saved.drawingIds) {
              if (!drawingUrlsRef.current[dId]) {
                const blob = await localRepository.getBlob(ownerId, dId);
                if (blob && active) {
                  const url = URL.createObjectURL(blob);
                  drawingUrlsRef.current[dId] = url;
                  setDrawingUrls((prev) => ({ ...prev, [dId]: url }));
                }
              }
            }
            hydratedRef.current = true;
            return;
          }
        } else {
          const draft = await localRepository.getDraft(ownerId, worldId);
          if (active && draft && draft.objects.length > 0) {
            setObjects(draft.objects);
            setWorldTitle(draft.title || `My ${WORLD_METADATA[worldId].name}`);
            setWorldStory(draft.story || '');
            hydratedRef.current = true;
            return;
          }
        }
      } catch {
        // Proceed with clean empty world
      }
      if (active) {
        setObjects([]);
        setWorldTitle(`My ${WORLD_METADATA[worldId].name}`);
        setWorldStory('');
        setEditingWorldId(null);
        setEditingCreatedAt(null);
        hydratedRef.current = true;
      }
    };

    void hydrate();
    return () => {
      active = false;
      audioManager.stopVoice();
    };
  }, [worldId, ownerId, initialWorldId]);

  // Debounced autosave local draft (only for new unsaved sessions so reopening won't overwrite drafts unexpectedly)
  useEffect(() => {
    if (!hydratedRef.current || editingWorldId) return;
    const timer = window.setTimeout(() => {
      const drawingIds = Array.from(
        new Set(objects.filter((o) => o.kind === 'drawing').map((o) => o.assetId)),
      );
      void localRepository
        .saveDraft(ownerId, {
          id: `draft-${worldId}`,
          worldId,
          title: worldTitle,
          story: worldStory,
          objects,
          drawingIds,
          updatedAt: new Date().toISOString(),
        })
        .catch(() => {});
    }, 600);
    return () => window.clearTimeout(timer);
  }, [objects, worldTitle, worldStory, ownerId, worldId, editingWorldId]);

  const openSaveModal = useCallback(async () => {
    setSaveOpen(true);
    setSavePreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    const previewBlob = await renderSceneToBlob(worldId, objectsRef.current, drawingUrlsRef.current, {
      width: 640,
      height: 400,
    });
    if (previewBlob) {
      setSavePreviewUrl(URL.createObjectURL(previewBlob));
    }
  }, [worldId]);

  useEffect(() => {
    onRegisterSaveTrigger?.(() => void openSaveModal());
  }, [onRegisterSaveTrigger, openSaveModal]);

  useEffect(() => {
    if (!saveOpen && savePreviewUrl) {
      URL.revokeObjectURL(savePreviewUrl);
      setSavePreviewUrl(null);
    }
  }, [saveOpen, savePreviewUrl]);

  const nextZIndex = useCallback(() => {
    if (objectsRef.current.length === 0) return 15;
    return Math.max(...objectsRef.current.map((o) => o.zIndex)) + 1;
  }, []);

  const addCatalogInstance = useCallback(
    (asset: AssetDefinition) => {
      const offsetX = (Math.random() - 0.5) * 200;
      const offsetY = (Math.random() - 0.5) * 140;
      const pos = clampToStage(STAGE_WIDTH / 2 + offsetX, STAGE_HEIGHT / 2 + offsetY + 40, DEFAULT_CREATE_OBJECT_SIZE, DEFAULT_CREATE_OBJECT_SIZE);
      const newObj: SceneObject = {
        instanceId: `inst-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        assetId: asset.id,
        kind: 'catalog',
        x: pos.x,
        y: pos.y,
        width: asset.id === 'fridge' ? 230 : asset.id === 'tree' ? 280 : DEFAULT_CREATE_OBJECT_SIZE,
        height: asset.id === 'fridge' ? 380 : asset.id === 'tree' ? 310 : DEFAULT_CREATE_OBJECT_SIZE,
        rotation: 0,
        zIndex: nextZIndex(),
      };
      setObjects((prev) => [...prev, newObj]);
      setSelectedInstanceId(newObj.instanceId);
      void audioManager.playVoice(NARRATION_AUDIO.create.placeObject);
      showToast(`Added ${asset.label}`);
    },
    [nextZIndex, showToast],
  );

  const addDrawingInstance = useCallback(
    (drawingId: string, width = 220, height = 220) => {
      const maxEdge = 220;
      const ratio = Math.min(1, maxEdge / Math.max(width, height));
      const w = Math.max(96, Math.round(width * ratio));
      const h = Math.max(96, Math.round(height * ratio));
      const newObj: SceneObject = {
        instanceId: `inst-draw-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        assetId: drawingId,
        kind: 'drawing',
        x: STAGE_WIDTH / 2 + (Math.random() - 0.5) * 140,
        y: STAGE_HEIGHT / 2 + (Math.random() - 0.5) * 90,
        width: w,
        height: h,
        rotation: 0,
        zIndex: nextZIndex(),
      };
      setObjects((prev) => [...prev, newObj]);
      setSelectedInstanceId(newObj.instanceId);
      void audioManager.playVoice(NARRATION_AUDIO.create.drawingAdded);
      showToast('Added your drawing!');
    },
    [nextZIndex, showToast],
  );

  const handleSelectCatalogItem = (asset: AssetDefinition, unlocked: boolean) => {
    audioManager.markUserGesture();
    if (unlocked) {
      addCatalogInstance(asset);
    } else {
      setActiveVocabAsset(asset);
      void audioManager.playVoice(asset.audio.word);
    }
  };

  const handleDrawingCommit = async (asset: DrawingAsset) => {
    await localRepository.putBlob(ownerId, asset.id, asset.pngBlob);
    await localRepository.saveDrawingMeta({
      id: asset.id,
      ownerId,
      width: asset.width,
      height: asset.height,
      createdAt: new Date().toISOString(),
    });
    const url = URL.createObjectURL(asset.pngBlob);
    drawingUrlsRef.current[asset.id] = url;
    setDrawingUrls((prev) => ({ ...prev, [asset.id]: url }));
    setDrawings((prev) => [
      { id: asset.id, ownerId, width: asset.width, height: asset.height, createdAt: new Date().toISOString() },
      ...prev,
    ]);
    setDrawingOpen(false);
    addDrawingInstance(asset.id, asset.width, asset.height);
  };

  const handleDeleteDrawingFromLibrary = async (drawingId: string) => {
    await localRepository.deleteDrawing(ownerId, drawingId);
    if (drawingUrlsRef.current[drawingId]) {
      URL.revokeObjectURL(drawingUrlsRef.current[drawingId]);
      delete drawingUrlsRef.current[drawingId];
    }
    setDrawingUrls((prev) => {
      const next = { ...prev };
      delete next[drawingId];
      return next;
    });
    setDrawings((prev) => prev.filter((d) => d.id !== drawingId));
    setObjects((prev) => prev.filter((o) => !(o.kind === 'drawing' && o.assetId === drawingId)));
    showToast('Drawing removed');
  };

  // --- Stage pointer interactions (drag, aspect-preserving resize, rotate) ---
  const handleObjectPointerDown = (
    obj: SceneObject,
    e: React.PointerEvent<HTMLDivElement>,
    transform: StageTransform,
  ) => {
    setSelectedInstanceId(obj.instanceId);
    interactionRef.current = {
      kind: 'drag',
      instanceId: obj.instanceId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startObjX: obj.x,
      startObjY: obj.y,
      transform,
    };
  };

  const handleResizePointerDown = (
    obj: SceneObject,
    e: React.PointerEvent<HTMLButtonElement>,
    transform: StageTransform,
  ) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    const centerClientX = rect.left + transform.offsetX + obj.x * transform.scale;
    const centerClientY = rect.top + transform.offsetY + obj.y * transform.scale;
    const startDist = Math.max(20, Math.hypot(e.clientX - centerClientX, e.clientY - centerClientY));
    interactionRef.current = {
      kind: 'resize',
      instanceId: obj.instanceId,
      centerClientX,
      centerClientY,
      startDist,
      startWidth: obj.width,
      startHeight: obj.height,
    };
  };

  const handleRotatePointerDown = (
    obj: SceneObject,
    e: React.PointerEvent<HTMLButtonElement>,
    transform: StageTransform,
  ) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    const centerClientX = rect.left + transform.offsetX + obj.x * transform.scale;
    const centerClientY = rect.top + transform.offsetY + obj.y * transform.scale;
    const startAngle = (Math.atan2(e.clientY - centerClientY, e.clientX - centerClientX) * 180) / Math.PI;
    interactionRef.current = {
      kind: 'rotate',
      instanceId: obj.instanceId,
      centerClientX,
      centerClientY,
      startAngle,
      startRotation: obj.rotation,
    };
  };

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      const action = interactionRef.current;
      if (!action) return;

      if (action.kind === 'drag') {
        const dx = (e.clientX - action.startClientX) / action.transform.scale;
        const dy = (e.clientY - action.startClientY) / action.transform.scale;
        setObjects((prev) =>
          prev.map((obj) => {
            if (obj.instanceId !== action.instanceId) return obj;
            const clamped = clampToStage(action.startObjX + dx, action.startObjY + dy, obj.width, obj.height);
            return { ...obj, x: clamped.x, y: clamped.y };
          }),
        );
      } else if (action.kind === 'resize') {
        const dist = Math.max(16, Math.hypot(e.clientX - action.centerClientX, e.clientY - action.centerClientY));
        const factor = Math.max(0.35, Math.min(3.2, dist / action.startDist));
        setObjects((prev) =>
          prev.map((obj) => {
            if (obj.instanceId !== action.instanceId) return obj;
            const nextW = Math.max(64, Math.min(620, Math.round(action.startWidth * factor)));
            const aspect = action.startHeight / Math.max(1, action.startWidth);
            const nextH = Math.max(64, Math.min(620, Math.round(nextW * aspect)));
            return { ...obj, width: nextW, height: nextH };
          }),
        );
      } else if (action.kind === 'rotate') {
        const currentAngle = (Math.atan2(e.clientY - action.centerClientY, e.clientX - action.centerClientX) * 180) / Math.PI;
        const nextRot = Math.round(action.startRotation + (currentAngle - action.startAngle));
        setObjects((prev) =>
          prev.map((obj) => (obj.instanceId === action.instanceId ? { ...obj, rotation: nextRot } : obj)),
        );
      }
    };

    const onPointerUp = () => {
      interactionRef.current = null;
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
    };
  }, []);

  // Delete selected via keyboard Delete/Backspace
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedInstanceId) {
        const tag = (e.target as HTMLElement)?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA') return;
        setObjects((prev) => prev.filter((o) => o.instanceId !== selectedInstanceId));
        setSelectedInstanceId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedInstanceId]);

  const handleDeleteSelected = () => {
    if (!selectedInstanceId) return;
    setObjects((prev) => prev.filter((o) => o.instanceId !== selectedInstanceId));
    setSelectedInstanceId(null);
  };

  const handleBringForward = () => {
    if (!selectedInstanceId) return;
    const maxZ = Math.max(...objects.map((o) => o.zIndex), 15);
    setObjects((prev) =>
      prev.map((o) => (o.instanceId === selectedInstanceId ? { ...o, zIndex: maxZ + 1 } : o)),
    );
  };

  const handleSendBackward = () => {
    if (!selectedInstanceId) return;
    const minZ = Math.min(...objects.map((o) => o.zIndex), 15);
    setObjects((prev) =>
      prev.map((o) => (o.instanceId === selectedInstanceId ? { ...o, zIndex: Math.max(11, minZ - 1) } : o)),
    );
  };

  const handleResetConfirm = () => {
    setObjects([]);
    setSelectedInstanceId(null);
    setConfirmResetOpen(false);
    void localRepository.clearDraft(ownerId, worldId).catch(() => {});
    showToast('Scene cleared. All unlocked items are safe!');
  };

  const handleDownloadPng = async () => {
    const blob = await renderSceneToBlob(worldId, objects, drawingUrls);
    if (!blob) {
      showToast('Could not export image.');
      return;
    }
    const slug = (worldTitle || `worble-${worldId}`).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    triggerBlobDownload(blob, `${slug || 'worble-world'}.png`);
    void audioManager.playVoice(NARRATION_AUDIO.create.exportSuccess);
    showToast('Downloaded clean PNG!');
  };

  const handleSaveWorld = async (title: string, story: string) => {
    setIsSaving(true);
    try {
      const now = new Date().toISOString();
      const id = editingWorldId ?? `world-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const thumbnailId = `thumb-${id}`;
      const thumbBlob = await renderSceneToBlob(worldId, objects, drawingUrls, {
        width: 480,
        height: 300,
      });
      if (thumbBlob) {
        await localRepository.putBlob(ownerId, thumbnailId, thumbBlob);
      }

      const drawingIds = Array.from(
        new Set(objects.filter((o) => o.kind === 'drawing').map((o) => o.assetId)),
      );

      const saved: SavedWorld = {
        schemaVersion: 1,
        id,
        ownerId,
        worldId,
        title,
        story,
        objects,
        drawingIds,
        createdAt: editingCreatedAt ?? now,
        updatedAt: now,
        thumbnailId: thumbBlob ? thumbnailId : undefined,
      };

      await localRepository.save(saved);
      await localRepository.clearDraft(ownerId, worldId).catch(() => {});

      setEditingWorldId(id);
      setEditingCreatedAt(saved.createdAt);
      setWorldTitle(title);
      setWorldStory(story);
      setSaveOpen(false);
      void audioManager.playVoice(NARRATION_AUDIO.create.saveSuccess);
      showToast(`Saved "${title}" to My Worlds!`);
    } catch {
      showToast('Could not save world. Please check browser storage.');
    } finally {
      setIsSaving(false);
    }
  };

  // Expose quick helper so dropping coordinates remains unused-warning-free
  void clientToLogical;

  return (
    <div className="relative flex flex-1 min-h-0 flex-col">
      {/* Main interactive stage */}
      <div className="relative flex-1 min-h-0">
        <WorldStage
          stageRef={stageRef}
          worldId={worldId}
          objects={objects}
          drawingUrls={drawingUrls}
          selectedInstanceId={selectedInstanceId}
          showTransformHandles
          onObjectPointerDown={handleObjectPointerDown}
          onResizeHandlePointerDown={handleResizePointerDown}
          onRotateHandlePointerDown={handleRotatePointerDown}
          onBackgroundClick={() => setSelectedInstanceId(null)}
          overlay={() => (
            <>
              {/* Empty state hint */}
              {objects.length === 0 && (
                <div className="pointer-events-none absolute left-1/2 top-4 z-10 -translate-x-1/2 rounded-full border border-[var(--color-border)] bg-[var(--color-paper)]/92 px-4 py-1.5 text-center text-xs font-extrabold text-[var(--color-ink)] shadow-[var(--shadow-soft)]">
                  Pick an item below or tap Draw to start building!
                </div>
              )}

              {/* Compact floating scene controls (Reset / Save / Download) */}
              <div className="absolute right-3 top-3 z-20 flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setConfirmResetOpen(true)}
                  disabled={objects.length === 0}
                  aria-label="Reset scene"
                  title="Clear scene (keeps unlocks)"
                  className="worble-btn-press inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-paper)]/95 px-3 text-xs font-extrabold text-[var(--color-ink)] shadow-sm disabled:opacity-45"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span className="hidden md:inline">Reset</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleDownloadPng()}
                  aria-label="Export PNG"
                  title="Download clean PNG"
                  className="worble-btn-press inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-paper)]/95 px-3 text-xs font-extrabold text-[var(--color-ink)] shadow-sm"
                >
                  <Download className="h-4 w-4" />
                  <span className="hidden md:inline">PNG</span>
                </button>
                <button
                  type="button"
                  onClick={() => void openSaveModal()}
                  aria-label="Save world"
                  className="worble-btn-press inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-[var(--color-leaf)] px-3.5 text-xs font-extrabold text-[#1D3E17] shadow-[0_2px_0_rgba(48,70,56,0.2)]"
                >
                  <Save className="h-4 w-4" />
                  <span>Save</span>
                </button>
              </div>

              {/* Selected object layer & delete bar */}
              {selectedInstanceId && (
                <div className="absolute bottom-3 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1.5 rounded-2xl border-2 border-[var(--color-ink)]/20 bg-[var(--color-paper)] px-2 py-1.5 shadow-[var(--shadow-card)] animate-worble-pop">
                  <button
                    type="button"
                    onClick={handleSendBackward}
                    aria-label="Send backward"
                    title="Send behind"
                    className="worble-btn-press inline-flex h-9 items-center gap-1 rounded-xl bg-[var(--color-cream)] px-2.5 text-xs font-extrabold text-[var(--color-ink)]"
                  >
                    <ArrowDownToLine className="h-4 w-4" />
                    <span className="hidden sm:inline">Back</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleBringForward}
                    aria-label="Bring forward"
                    title="Bring to front"
                    className="worble-btn-press inline-flex h-9 items-center gap-1 rounded-xl bg-[var(--color-cream)] px-2.5 text-xs font-extrabold text-[var(--color-ink)]"
                  >
                    <ArrowUpFromLine className="h-4 w-4" />
                    <span className="hidden sm:inline">Front</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDeleteSelected}
                    aria-label="Delete selected item"
                    title="Delete selected item"
                    className="worble-btn-press inline-flex h-9 items-center gap-1 rounded-xl bg-[var(--color-coral-soft)] px-3 text-xs font-extrabold text-[var(--color-coral-deep)]"
                  >
                    <Trash2 className="h-4 w-4" />
                    <span>Delete</span>
                  </button>
                </div>
              )}

              {/* Friendly toast */}
              {toast && (
                <div
                  role="status"
                  aria-live="polite"
                  className="pointer-events-none absolute left-1/2 top-14 z-30 -translate-x-1/2 rounded-full bg-[var(--color-ink)] px-4 py-1.5 text-xs font-extrabold text-white shadow-md animate-worble-pop"
                >
                  {toast}
                </div>
              )}
            </>
          )}
        />
      </div>

      {/* Bottom Inventory Dock */}
      <Inventory
        worldId={worldId}
        ownerId={ownerId}
        progressMap={progressMap}
        drawings={drawings}
        drawingUrls={drawingUrls}
        onSelectCatalogItem={handleSelectCatalogItem}
        onLearnAgain={(asset) => {
          setActiveVocabAsset(asset);
          void audioManager.playVoice(asset.audio.word);
        }}
        onReplayPuzzle={(asset) => setActivePuzzleAsset(asset)}
        onAddDrawing={(drawingId) => {
          const meta = drawings.find((d) => d.id === drawingId);
          addDrawingInstance(drawingId, meta?.width ?? 220, meta?.height ?? 220);
        }}
        onDeleteDrawing={(drawingId) => void handleDeleteDrawingFromLibrary(drawingId)}
        onOpenDrawingStudio={() => {
          audioManager.markUserGesture();
          void audioManager.playVoice(NARRATION_AUDIO.create.drawingIntro);
          setDrawingOpen(true);
        }}
      />

      {/* Vocabulary Intro / Learn Again Modal */}
      {activeVocabAsset && (
        <VocabularyModal
          asset={activeVocabAsset}
          mode="create"
          onClose={() => setActiveVocabAsset(null)}
          onPlayPuzzle={() => {
            const target = activeVocabAsset;
            setActiveVocabAsset(null);
            setActivePuzzleAsset(target);
          }}
        />
      )}

      {/* Puzzle Modal (complete OR skip unlocks permanently in Create mode; close does NOT unlock) */}
      {activePuzzleAsset && (
        <PuzzleModal
          asset={activePuzzleAsset}
          mode="create"
          onComplete={() => {
            onUnlockObject(worldId, activePuzzleAsset.id, 'puzzle');
            showToast(`${activePuzzleAsset.label} unlocked!`);
          }}
          onSkip={() => {
            onUnlockObject(worldId, activePuzzleAsset.id, 'skip');
            showToast(`${activePuzzleAsset.label} unlocked and ready to add!`);
            setActivePuzzleAsset(null);
          }}
          onClose={() => setActivePuzzleAsset(null)}
        />
      )}

      {/* Independent Drawing Studio */}
      {drawingOpen && (
        <DrawingStudio
          onCommit={handleDrawingCommit}
          onClose={() => setDrawingOpen(false)}
        />
      )}

      {/* Save World Modal */}
      <SaveWorldModal
        open={saveOpen}
        worldId={worldId}
        initialTitle={worldTitle}
        initialStory={worldStory}
        isUpdatingExisting={Boolean(editingWorldId)}
        previewUrl={savePreviewUrl}
        saving={isSaving}
        onSave={(title, story) => void handleSaveWorld(title, story)}
        onDownloadPng={() => void handleDownloadPng()}
        onClose={() => setSaveOpen(false)}
      />

      {/* Safe Reset Confirmation */}
      <ConfirmDialog
        open={confirmResetOpen}
        title="Clear this scene?"
        message="This clears placed items from the canvas. All unlocked words and saved drawings remain safely kept!"
        confirmLabel="Clear Scene"
        cancelLabel="Keep Building"
        tone="danger"
        onConfirm={handleResetConfirm}
        onCancel={() => setConfirmResetOpen(false)}
      />
    </div>
  );
}
