import { readFileSync, statSync } from 'node:fs';

/**
 * Keeps a file's contents ready and re-reads them only after the file changes on disk.
 * If a new version can't be used (half-saved JSON, say), the last good one stays.
 */
export function fresh(file, prepare, log = console) {
  let seen = -1, value;
  return () => {
    let changed;
    try {
      changed = statSync(file).mtimeMs;
      if (changed !== seen) { value = prepare(readFileSync(file, 'utf8')); seen = changed; }
    } catch (error) {
      if (seen === -1) throw error;                 // nothing to fall back on
      if (changed !== undefined) seen = changed;    // say it once, not on every request
      log.error(`Keeping the previous ${file}: ${error.message}`);
    }
    return value;
  };
}
