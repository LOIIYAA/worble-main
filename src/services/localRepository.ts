import type { CustomDrawingMeta, SavedWorld, WorldDraft, WorldId } from '../contracts/game';
import type { WorldRepository } from '../contracts/services';

const DB_NAME = 'worble-local-db';
const DB_VERSION = 1;

const STORE_WORLDS = 'worlds';
const STORE_BLOBS = 'blobs';
const STORE_DRAWINGS = 'drawings';
const STORE_DRAFTS = 'drafts';

function blobKey(ownerId: string, id: string): string {
  return `${ownerId}::${id}`;
}

function draftKey(ownerId: string, worldId: WorldId): string {
  return `${ownerId}::${worldId}`;
}

function worldKey(ownerId: string, id: string): string {
  return `${ownerId}::${id}`;
}

let dbPromise: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;

  dbPromise = new Promise<IDBDatabase>((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is not available in this browser.'));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_WORLDS)) {
        const worldsStore = db.createObjectStore(STORE_WORLDS, { keyPath: '_key' });
        worldsStore.createIndex('by_owner', 'ownerId', { unique: false });
      }
      if (!db.objectStoreNames.contains(STORE_BLOBS)) {
        db.createObjectStore(STORE_BLOBS, { keyPath: '_key' });
      }
      if (!db.objectStoreNames.contains(STORE_DRAWINGS)) {
        const drawingsStore = db.createObjectStore(STORE_DRAWINGS, { keyPath: '_key' });
        drawingsStore.createIndex('by_owner', 'ownerId', { unique: false });
      }
      if (!db.objectStoreNames.contains(STORE_DRAFTS)) {
        db.createObjectStore(STORE_DRAFTS, { keyPath: '_key' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Failed to open IndexedDB.'));
  });

  return dbPromise;
}

interface StoredWorld extends SavedWorld {
  _key: string;
}

interface StoredBlob {
  _key: string;
  ownerId: string;
  id: string;
  blob: Blob;
  updatedAt: string;
}

interface StoredDrawing extends CustomDrawingMeta {
  _key: string;
}

interface StoredDraft extends WorldDraft {
  _key: string;
  ownerId: string;
}

function stripKey<T extends { _key?: string }>(record: T): Omit<T, '_key'> {
  const { _key: _, ...rest } = record;
  return rest;
}

export class LocalWorldRepository implements WorldRepository {
  async list(ownerId: string): Promise<SavedWorld[]> {
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_WORLDS, 'readonly');
      const index = tx.objectStore(STORE_WORLDS).index('by_owner');
      const req = index.getAll(ownerId);
      req.onsuccess = () => {
        const records = (req.result as StoredWorld[])
          .map((item) => stripKey(item) as SavedWorld)
          .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
        resolve(records);
      };
      req.onerror = () => reject(req.error);
    });
  }

  async get(ownerId: string, id: string): Promise<SavedWorld | null> {
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_WORLDS, 'readonly');
      const req = tx.objectStore(STORE_WORLDS).get(worldKey(ownerId, id));
      req.onsuccess = () => {
        const record = req.result as StoredWorld | undefined;
        resolve(record ? (stripKey(record) as SavedWorld) : null);
      };
      req.onerror = () => reject(req.error);
    });
  }

  async save(world: SavedWorld): Promise<void> {
    const db = await openDb();
    const record: StoredWorld = {
      ...world,
      _key: worldKey(world.ownerId, world.id),
    };
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_WORLDS, 'readwrite');
      tx.objectStore(STORE_WORLDS).put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async remove(ownerId: string, id: string): Promise<void> {
    const existing = await this.get(ownerId, id);
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction([STORE_WORLDS, STORE_BLOBS], 'readwrite');
      tx.objectStore(STORE_WORLDS).delete(worldKey(ownerId, id));
      if (existing?.thumbnailId) {
        tx.objectStore(STORE_BLOBS).delete(blobKey(ownerId, existing.thumbnailId));
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async putBlob(ownerId: string, id: string, blob: Blob): Promise<void> {
    const db = await openDb();
    const record: StoredBlob = {
      _key: blobKey(ownerId, id),
      ownerId,
      id,
      blob,
      updatedAt: new Date().toISOString(),
    };
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_BLOBS, 'readwrite');
      tx.objectStore(STORE_BLOBS).put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async getBlob(ownerId: string, id: string): Promise<Blob | null> {
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_BLOBS, 'readonly');
      const req = tx.objectStore(STORE_BLOBS).get(blobKey(ownerId, id));
      req.onsuccess = () => {
        const record = req.result as StoredBlob | undefined;
        resolve(record?.blob ?? null);
      };
      req.onerror = () => reject(req.error);
    });
  }

  async saveDrawingMeta(meta: CustomDrawingMeta): Promise<void> {
    const db = await openDb();
    const record: StoredDrawing = {
      ...meta,
      _key: blobKey(meta.ownerId, meta.id),
    };
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_DRAWINGS, 'readwrite');
      tx.objectStore(STORE_DRAWINGS).put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async listDrawings(ownerId: string): Promise<CustomDrawingMeta[]> {
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_DRAWINGS, 'readonly');
      const index = tx.objectStore(STORE_DRAWINGS).index('by_owner');
      const req = index.getAll(ownerId);
      req.onsuccess = () => {
        const items = (req.result as StoredDrawing[])
          .map((item) => stripKey(item) as CustomDrawingMeta)
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        resolve(items);
      };
      req.onerror = () => reject(req.error);
    });
  }

  async deleteDrawing(ownerId: string, id: string): Promise<void> {
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction([STORE_DRAWINGS, STORE_BLOBS], 'readwrite');
      tx.objectStore(STORE_DRAWINGS).delete(blobKey(ownerId, id));
      tx.objectStore(STORE_BLOBS).delete(blobKey(ownerId, id));
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async saveDraft(ownerId: string, draft: WorldDraft): Promise<void> {
    const db = await openDb();
    const record: StoredDraft = {
      ...draft,
      ownerId,
      _key: draftKey(ownerId, draft.worldId),
    };
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_DRAFTS, 'readwrite');
      tx.objectStore(STORE_DRAFTS).put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async getDraft(ownerId: string, worldId: WorldId): Promise<WorldDraft | null> {
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_DRAFTS, 'readonly');
      const req = tx.objectStore(STORE_DRAFTS).get(draftKey(ownerId, worldId));
      req.onsuccess = () => {
        const record = req.result as StoredDraft | undefined;
        if (!record) {
          resolve(null);
          return;
        }
        const { _key: _, ownerId: __, ...rest } = record;
        resolve(rest);
      };
      req.onerror = () => reject(req.error);
    });
  }

  async clearDraft(ownerId: string, worldId: WorldId): Promise<void> {
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_DRAFTS, 'readwrite');
      tx.objectStore(STORE_DRAFTS).delete(draftKey(ownerId, worldId));
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }
}

export const localRepository = new LocalWorldRepository();
