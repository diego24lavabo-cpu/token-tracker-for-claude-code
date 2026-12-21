/** The ranges of the Live page's chart, shared by the main process and the renderer. */
import type { LiveHours } from './types';

export const LIVE_HOURS: readonly LiveHours[] = [1, 3, 6];
/** The range until one is selected. */
export const DEFAULT_LIVE_HOURS: LiveHours = 3;

export function isLiveHours(value: unknown): value is LiveHours {
  return LIVE_HOURS.includes(value as LiveHours);
}
