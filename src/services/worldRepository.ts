import type { WorldRepository } from '../contracts/services';
import { localRepository } from './localRepository';

/**
 * Active repository entry point for Worble.
 * Defaults to local IndexedDB persistence per P0 spec.
 */
export const worldRepository: WorldRepository = localRepository;

export { localRepository };
