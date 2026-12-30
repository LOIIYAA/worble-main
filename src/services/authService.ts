import type { AuthService, AuthServiceState } from '../contracts/services';
import { cloudRepository } from './cloudRepository';

/**
 * Honest optional Parent Account auth adapter.
 * When no cloud auth backend is configured, Worble runs cleanly in local-only guest mode
 * without faking login credentials or silently uploading children's creations.
 */
class LocalOnlyAuthService implements AuthService {
  private listeners = new Set<(state: AuthServiceState) => void>();

  getState(): AuthServiceState {
    const configured = cloudRepository.isConfigured();
    return {
      configured,
      mode: configured ? 'cloud-ready' : 'local-only',
      user: null,
      statusMessage: configured
        ? 'Cloud credentials detected. Connect Firebase Auth handlers to enable parent sign-in.'
        : 'Worble is currently running in local-only mode. Worlds and drawings stay privately on this device.',
    };
  }

  subscribe(listener: (state: AuthServiceState) => void): () => void {
    this.listeners.add(listener);
    listener(this.getState());
    return () => {
      this.listeners.delete(listener);
    };
  }

  async signIn(_email: string, _password: string): Promise<{ ok: boolean; message: string }> {
    return {
      ok: false,
      message: 'Cloud parent sign-in is not configured in this build. Continue as a local guest — all core games work offline on this device.',
    };
  }

  async signUp(_email: string, _password: string, _displayName?: string): Promise<{ ok: boolean; message: string }> {
    return {
      ok: false,
      message: 'Parent account creation requires a configured cloud backend. Your creations remain safely saved on this device.',
    };
  }

  async signOut(): Promise<void> {
    for (const listener of this.listeners) {
      listener(this.getState());
    }
  }
}

export const authService: AuthService = new LocalOnlyAuthService();
