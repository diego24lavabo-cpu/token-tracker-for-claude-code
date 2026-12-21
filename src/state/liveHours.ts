/**
 * The Live chart's range. The page unmounts when another one opens, so the selection lives
 * here; the main process stores it for the next start.
 */
import { DEFAULT_LIVE_HOURS } from '../../shared/live';
import type { Api, LiveHours } from '../../shared/types';

type LiveHoursApi = Pick<Api, 'getLiveHours' | 'setLiveHours'>;

let selected: LiveHours = DEFAULT_LIVE_HOURS;

/** Reads the stored range, once, before the first frame. */
export async function loadLiveHours(api: LiveHoursApi): Promise<void> {
  try {
    selected = await api.getLiveHours();
  } catch (error) {
    console.error('Could not read the Live range', error);
  }
}

export function selectedLiveHours(): LiveHours {
  return selected;
}

export function selectLiveHours(api: LiveHoursApi, hours: LiveHours): void {
  selected = hours;
  api.setLiveHours(hours).catch((error: unknown) => {
    console.error('Could not save the Live range', error);
  });
}
