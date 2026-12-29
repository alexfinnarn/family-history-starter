// Runs go outside the kit, so a model can't open the answers or the archive.
import { existsSync, realpathSync } from 'node:fs';
import { basename, dirname, isAbsolute, join, relative, sep } from 'node:path';

export const root = realpathSync(join(import.meta.dirname, '..'));
// Follow symlinks in the part of the path that already exists.
const real = path => (existsSync(path) ? realpathSync(path) : dirname(path) === path ? path : join(real(dirname(path)), basename(path)));
export const isOutside = (target, folder = root) => {
  const rel = relative(realpathSync(folder), real(target));
  return isAbsolute(rel) || rel === '..' || rel.startsWith('..' + sep);
};
export const stop = message => {
  console.error(message);
  process.exit(1);
};
