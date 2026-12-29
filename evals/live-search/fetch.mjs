// Opens one web page for a search run, keeps a log, and saves pictures so they can be looked at.
//
//   node fetch.mjs URL [--find="words"] [--from=N] [--post="name=value&name=value"] [--save=name.jpg]
//
// Pages print as text, with links as [words](address) and search forms spelled out.
// --find prints only the lines around those words, and --find="Ash|Ashe" looks for either.
// --from starts further into a long page.
// Every request goes in requests.tsv. It signs in to nothing and waits between requests to one site.
import { appendFileSync, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { lookup } from 'node:dns/promises';
import { BlockList, isIP } from 'node:net';
import { basename, join } from 'node:path';

const PAGE = 12000;
const LARGEST = 40 * 1024 * 1024;
const PAUSE = 1500;
const log = 'requests.tsv';
const args = process.argv.slice(2);
const address = args.find(arg => !arg.startsWith('--'));
const flag = name => args.find(arg => arg.startsWith('--' + name + '='))?.slice(name.length + 3);
const stop = message => {
  console.error(message);
  process.exit(1);
};
const known = ['find', 'from', 'post', 'save'];
if (!address || args.some(arg => arg.startsWith('--') && !known.includes(arg.slice(2).split('=')[0]))) {
  stop('Usage: node fetch.mjs URL [--find="words"] [--from=N] [--post="name=value"] [--save=name.jpg]');
}

// Public web addresses only, checked again after every redirect.
const local = new BlockList();
for (const [net, bits] of [['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16], ['172.16.0.0', 12], ['192.168.0.0', 16], ['224.0.0.0', 3]]) local.addSubnet(net, bits, 'ipv4');
for (const [net, bits] of [['::', 127], ['fc00::', 7], ['fe80::', 10], ['ff00::', 8]]) local.addSubnet(net, bits, 'ipv6');
async function allowed(url) {
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) stop('Only plain http and https addresses.');
  const host = url.hostname.replace(/^\[|\]$/g, '');
  const found = isIP(host) ? [{ address: host, family: isIP(host) }] : await lookup(host, { all: true }).catch(() => []);
  if (found.some(({ address, family }) => local.check(address, family === 6 ? 'ipv6' : 'ipv4'))) stop('That address is not on the public web.');
}

async function wait(host) {
  if (!existsSync(log)) return;
  const last = readFileSync(log, 'utf8').trim().split('\n').reverse().find(line => line.split('\t')[2] === host);
  const since = last ? Date.now() - Date.parse(last.split('\t')[0]) : Infinity;
  if (since < PAUSE) await new Promise(done => setTimeout(done, PAUSE - since));
}

const clean = text => String(text).replace(/[\t\r\n]+/g, ' ');
const record = (url, status, size, note) => appendFileSync(log, [new Date().toISOString(), status, url.hostname, size, clean(url.href), clean(note)].join('\t') + '\n');

const entities = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”', hellip: '…', eacute: 'é' };
const decode = text => text
  .replace(/&#(x[\da-f]+|\d+);/gi, (_, n) => String.fromCodePoint(Math.min(0x10ffff, n[0].toLowerCase() === 'x' ? parseInt(n.slice(1), 16) : +n)))
  .replace(/&(\w+);/g, (whole, name) => entities[name] ?? whole);
const attribute = (tag, name) => decode(tag.match(new RegExp('\\s' + name + '\\s*=\\s*(?:"([^"]*)"|\'([^\']*)\'|([^\\s>]+))', 'i'))?.slice(1).find(value => value != null) ?? '');
const absolute = (link, base) => (URL.canParse(link, base) ? new URL(link, base).href : link);

function readable(html, base) {
  const text = html
    .replace(/<!--[\s\S]*?-->|<(script|style|noscript|svg)\b[\s\S]*?<\/\1>/gi, '')
    .replace(/<form\b[^>]*>/gi, tag => '\n[form ' + (attribute(tag, 'method') || 'get').toUpperCase() + ' ' + absolute(attribute(tag, 'action'), base) + ']\n')
    .replace(/<input\b[^>]*>/gi, tag => (attribute(tag, 'name') && attribute(tag, 'type') !== 'hidden' ? ' [' + (attribute(tag, 'type') || 'text') + ' ' + attribute(tag, 'name') + '=' + attribute(tag, 'value') + '] ' : ''))
    .replace(/<select\b[^>]*>/gi, tag => ' [choose ' + attribute(tag, 'name') + '] ')
    .replace(/<option\b[^>]*>/gi, tag => ' ' + attribute(tag, 'value') + '=')
    .replace(/<img\b[^>]*>/gi, tag => (attribute(tag, 'src') && !attribute(tag, 'src').startsWith('data:') ? ' ![' + attribute(tag, 'alt') + '](' + absolute(attribute(tag, 'src'), base) + ') ' : ''))
    .replace(/(<a\b[^>]*>)([\s\S]*?)<\/a>/gi, (_, tag, words) => {
      const link = attribute(tag, 'href');
      return !link || /^(#|javascript:)/i.test(link) ? words : '[' + words.trim() + '](' + absolute(link, base) + ')';
    })
    .replace(/<(br|p|div|tr|li|h\d|section|table)\b[^>]*>/gi, '\n')
    .replace(/<\/t[dh]>/gi, ' | ')
    .replace(/<[^>]+>/g, '');
  return decode(text).replace(/[ \t]+/g, ' ').replace(/\s*\n\s*/g, '\n').replace(/\n\|/g, ' |').trim();
}

const post = flag('post');
let url = URL.canParse(address) ? new URL(address) : stop('That is not a web address.');
let response;
let sending = post != null;
for (let hop = 0; ; hop++) {
  await allowed(url);
  await wait(url.hostname);
  try {
    response = await fetch(url, {
      method: sending ? 'POST' : 'GET',
      body: sending ? post : undefined,
      headers: { 'user-agent': 'family-record-search/1.0', ...(sending ? { 'content-type': 'application/x-www-form-urlencoded' } : {}) },
      redirect: 'manual',
      signal: AbortSignal.timeout(60000),
    });
  } catch (error) {
    record(url, 'failed', 0, error.cause?.code ?? error.name);
    stop('The site did not answer (' + (error.cause?.code ?? error.name) + ').');
  }
  const next = response.headers.get('location');
  if (response.status < 300 || response.status > 399 || !next) break;
  record(url, response.status, 0, 'sent on');
  if (hop === 8) stop('Too many redirects.');
  url = new URL(next, url);
  if (response.status !== 307 && response.status !== 308) sending = false;
}

const chunks = [];
let size = 0;
try {
  for await (const chunk of response.body ?? []) {
    size += chunk.length;
    if (size > LARGEST) {
      record(url, response.status, size, 'too large');
      stop('That file is larger than 40 MB. Look for a single page of it.');
    }
    chunks.push(chunk);
  }
} catch (error) {
  record(url, 'failed', size, 'stopped partway: ' + error.name);
  stop('The site stopped partway through.');
}
const body = Buffer.concat(chunks);
const type = response.headers.get('content-type') ?? '';
const words = flag('find');
record(url, response.status, size, [type.split(';')[0], post ? 'sent ' + post : '', words ? 'looked for “' + words + '”' : ''].filter(Boolean).join(', '));
console.log(response.status + ' ' + url.href + ' (' + (type || 'unknown type') + ', ' + size + ' bytes)');

const isText = /^text\/|json|xml/.test(type) || !type;
if (response.status >= 400) console.log('The site answered with an error, so this says nothing about what it holds. Errors in the 500s are often temporary. Try once more.');
if (response.ok && (!isText || flag('save'))) {
  const endings = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/gif': '.gif', 'application/pdf': '.pdf' };
  const name = basename(flag('save') || new URL(address).pathname).replace(/[^\w.-]/g, '-').replace(/^\.+/, '') || 'file';
  const end = endings[type.split(';')[0]] ?? '';
  mkdirSync('saved', { recursive: true });
  let file = join('saved', name.toLowerCase().endsWith(end) ? name : name + end);
  for (let n = 2; existsSync(file) && statSync(file).size !== size; n++) file = join('saved', n + '-' + basename(file));
  writeFileSync(file, body);
  console.log('Saved as ' + file + '. Open that file to look at it.');
} else {
  const raw = body.toString('utf8');
  const text = /html/.test(type) ? readable(raw, url) : raw;
  if (response.ok && /html/.test(type) && text.length < 200) console.log('This page has almost no text. It may need a real browser.');
  if (words && response.ok) {
    const lines = text.split('\n');
    const choices = words.toLowerCase().split('|').map(choice => choice.trim().split(/\s+/)).filter(([first]) => first);
    // Scanned text often has extra spaces, or breaks a name across two lines.
    const near = lines.map((_, i) => i).filter(i => {
      const here = (lines[i] + ' ' + (lines[i + 1] ?? '')).toLowerCase();
      return choices.some(parts => parts.every(part => here.includes(part)) && parts.some(part => lines[i].toLowerCase().includes(part)));
    });
    console.log(near.length ? (near.length === 1 ? 'One place has' : near.length + ' places have') + ' those words.' + (near.length > 25 ? ' Here are the first 25.' : '') : 'Those words are not there.');
    const starts = [0];
    for (const line of lines) starts.push(starts.at(-1) + line.length + 1);
    for (const i of near.slice(0, 25)) console.log('\nline ' + (i + 1) + ', read on with --from=' + starts[i] + '\n' + lines.slice(Math.max(0, i - 3), i + 6).join('\n').slice(0, 1500));
  } else {
    const from = Math.max(0, Number(flag('from')) || 0);
    console.log(text.slice(from, from + PAGE));
    if (text.length > from + PAGE) console.log('\n[' + (text.length - from - PAGE) + ' more characters. Add --from=' + (from + PAGE) + ' to go on, or --find="words" to jump.]');
  }
}
