import type { APIRoute } from 'astro';
import config from '../../family.config';

export const GET: APIRoute = () =>
  new Response(`User-agent: *\n${config.searchEngines ? 'Allow' : 'Disallow'}: /\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
