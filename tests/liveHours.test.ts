import fs from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { parseLiveHours } from '../electron/live';
import { PREFERENCES_FILE, readPreferences, writePreferences } from '../electron/preferences';
import type { LiveHours } from '../shared/types';
import { cleanupTempDirs, tempDir } from './helpers';

afterEach(cleanupTempDirs);

/** One run of the app: a fresh renderer module over the preferences stored in `folder`. */
async function start(folder: string) {
  vi.resetModules();
  const store = await import('../src/state/liveHours');
  const api = {
    getLiveHours: () => Promise.resolve(readPreferences(folder).liveHours),
    setLiveHours: (hours: LiveHours) => {
      writePreferences(folder, { liveHours: parseLiveHours(hours) });
      return Promise.resolve();
    },
  };
  await store.loadLiveHours(api);
  return {
    selected: store.selectedLiveHours,
    select: (hours: LiveHours) => store.selectLiveHours(api, hours),
  };
}

describe('the range of the Live chart', () => {
  it('is 3 hours until one is selected', async () => {
    const folder = tempDir();
    expect((await start(folder)).selected()).toBe(3);
    // Choosing a language stores preferences without a selected range.
    writePreferences(folder, { language: 'fr' });
    expect((await start(folder)).selected()).toBe(3);
  });

  it('is kept across page changes and restarts', async () => {
    const folder = tempDir();
    for (const hours of [6, 1, 3] as const) {
      const app = await start(folder);
      app.select(hours);
      // What the page reads when it opens again.
      expect(app.selected()).toBe(hours);
      expect((await start(folder)).selected()).toBe(hours);
    }
  });

  it('survives the language being changed, and keeps the language', async () => {
    const folder = tempDir();
    writePreferences(folder, { language: 'fr' });
    (await start(folder)).select(6);
    writePreferences(folder, { language: 'en' });
    expect(readPreferences(folder)).toEqual({ language: 'en', liveHours: 6 });
  });

  it('falls back to 3 hours for a stored value that is not a range', () => {
    const folder = tempDir();
    for (const value of ['2', '"6"', 'null']) {
      fs.writeFileSync(path.join(folder, PREFERENCES_FILE), `{"liveHours":${value}}`);
      expect(readPreferences(folder).liveHours).toBe(3);
    }
  });
});
