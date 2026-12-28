// Keep the reset allowlist independent of Git history (including template downloads).
import { createHash } from 'node:crypto';
import { lstat, readFile } from 'node:fs/promises';
import path from 'node:path';

const sample = JSON.parse(await readFile(new URL('./sample.json', import.meta.url), 'utf8'));
export const samplePaths = Object.keys(sample);

export async function changedFiles(root) {
  const changed = [];
  for (const rel of samplePaths) {
    const file = path.join(root, rel);
    const info = await lstat(file).catch(error => {
      if (error.code !== 'ENOENT') throw error;
    });
    if (!info?.isFile() || !(await lstat(path.dirname(file))).isDirectory()) {
      changed.push(rel);
      continue;
    }
    const data = await readFile(file);
    const bytes = rel.endsWith('.jpg') ? data : data.toString().replaceAll('\r\n', '\n');
    if (createHash('sha256').update(bytes).digest('hex') !== sample[rel]) changed.push(rel);
  }
  const start = 'chapters/start.mdx';
  await lstat(path.join(root, start)).then(() => changed.push(start), error => {
    if (error.code !== 'ENOENT') throw error;
  });
  return changed;
}
