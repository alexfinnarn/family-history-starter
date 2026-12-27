import { readFile } from 'node:fs/promises';
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import { check } from './tools/check.mjs';

// Nothing is built until the archive's links and privacy rules hold. The preview only warns,
// so you can see a page while you're halfway through an edit.
const checkArchive = {
  name: 'check-archive',
  hooks: {
    'astro:config:setup': async ({ command, logger }) => {
      if (command !== 'build' && command !== 'dev') return;
      const { problems, warnings } = await check();
      for (const warning of warnings) logger.warn(warning);
      if (!problems.length) return;
      if (command === 'build') throw new Error(`The archive has problems:\n${problems.join('\n')}`);
      for (const problem of problems) logger.warn(problem);
    },
  },
};

// Search reads an index made from the finished pages, which `npm run dev` doesn't have. It
// borrows the one from the last `npm run build`, so words changed since then aren't in it.
const TYPES = { js: 'text/javascript', css: 'text/css', json: 'application/json' };
const searchInDev = {
  name: 'search-in-dev',
  hooks: {
    'astro:server:setup': ({ server }) => {
      server.middlewares.use(async (req, res, next) => {
        const file = req.url?.match(/\/pagefind\/((?:[\w-]+\/)*[\w-]+(?:\.[\w-]+)+)(?:\?|$)/)?.[1];
        if (!file) return next();
        try {
          const body = await readFile(new URL(`./dist/pagefind/${file}`, import.meta.url));
          res.setHeader('Content-Type', TYPES[file.split('.').pop()] ?? 'application/octet-stream');
          res.end(body);
        } catch {
          next();
        }
      });
    },
  },
};

export default defineConfig({
  // GitHub Pages serves a project from a folder, so its workflow sets this to the repo's name.
  base: process.env.SITE_BASE || '/',
  integrations: [checkArchive, mdx(), searchInDev],
  devToolbar: { enabled: false },
});
