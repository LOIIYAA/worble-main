import type { SavedWorld } from '../contracts/game';
import type { CloudSyncAdapter } from '../contracts/services';

/**
 * Optional P1 cloud repository adapter.
 * Worble runs local-only by default (IndexedDB). No secrets or fake cloud sync are
 * bundled in the client; configure environment variables and wire a verified Firebase
 * adapter here when enabling parent cloud sync.
 */
export class OptionalCloudSyncAdapter implements CloudSyncAdapter {
  isConfigured(): boolean {
    const apiKey = import.meta.env.VITE_FIREBASE_API_KEY as string | undefined;
    const projectId = import.meta.env.VITE_FIREBASE_PROJECT_ID as string | undefined;
    return Boolean(apiKey && projectId);
  }

  async uploadWorld(_ownerId: string, _world: SavedWorld): Promise<{ ok: boolean; message: string }> {
    if (!this.isConfigured()) {
      return {
        ok: false,
        message: 'Cloud sync is not configured yet. Your world is safely saved on this device.',
      };
    }
    return {
      ok: false,
      message: 'Cloud storage rules and Firebase client SDK need to be connected before uploading.',
    };
  }
}

export const cloudRepository = new OptionalCloudSyncAdapter();
