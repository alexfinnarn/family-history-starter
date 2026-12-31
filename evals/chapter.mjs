// Puts one chapter in a folder with its facts and scans, for a fresh reader to look for
// sentences that go further than their records.
//
//   node evals/chapter.mjs OUT_FOLDER CHAPTER_FILE [--also=FILE] [--guide]
//
// Works for chapters/ in this kit and for a project with its own layout. If the captions are in
// another file, add it with --also, as many times as you need. Keep the folder private.
import { existsSync, mkdirSync, readFileSync, realpathSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { baseOf, copyGuides, factText, openArchive, sourceText } from './entries.mjs';
import { isOutside, root, stop } from './outside.mjs';

const args = process.argv.slice(2);
const flags = args.filter(arg => arg.startsWith('--'));
const [out, chapter, ...extra] = args.filter(arg => !arg.startsWith('--'));
const also = flags.filter(flag => flag.startsWith('--also=')).map(flag => flag.slice('--also='.length));
if (!out || !chapter || extra.length || flags.some(flag => flag !== '--guide' && !flag.startsWith('--also='))) {
  stop('Usage: node evals/chapter.mjs OUT_FOLDER CHAPTER_FILE [--also=FILE] [--guide]');
}
for (const file of [chapter, ...also]) if (!existsSync(file) || !statSync(file).isFile()) stop('There is no file called ' + file + '.');

let project = dirname(realpathSync(chapter));
while (!baseOf(project) && project !== dirname(project)) project = dirname(project);
const base = baseOf(project);
if (!base) stop('There is no archive in any folder above ' + chapter + '.');
const folder = resolve(out);
if (!isOutside(folder) || !isOutside(folder, project)) stop('Choose a folder outside the kit and the project, so the reader sees only this chapter.');
if (existsSync(folder)) stop(folder + ' is already there. Choose another name.');
const archive = openArchive(base);
const { events, sources, scans } = archive;

// Comments are the writer's notes to themselves, and nobody reading the site sees them.
const text = readFileSync(chapter, 'utf8').replaceAll('\r\n', '\n').replace(/\{\/\*[\s\S]*?\*\/\}/g, '');
const front = text.match(/^---\n([\s\S]*?)\n---(?:\n|$)/)?.[1];
if (front == null) stop(chapter + ' doesn’t start with the lines between --- that name its events.');
const others = also.map(file => ({ name: basename(file), text: readFileSync(file, 'utf8') }));
if (new Set(['chapter.mdx', ...others.map(o => o.name)]).size <= others.length) stop('Two of the files have the same name.');

/** The ids in a YAML list, on one line, wrapped in brackets, or one to a line. */
const listed = (name, yaml) =>
  [...yaml.matchAll(new RegExp(`(?:^|[\\s{,])${name}:[ \\t]*(?:\\[([^\\]]*)\\]|((?:\\n[ \\t]*-[ \\t]+[^\\n]+)+))`, 'g'))]
    .flatMap(([, flow, block]) => (flow ?? block).split(flow == null ? /\n[ \t]*-[ \t]+/ : ','))
    .map(id => id.replace(/\s#.*$/, '').trim().replace(/^(["'])(.*)\1$/, '$2')).filter(Boolean);
const attr = (tag, name) => tag.match(new RegExp(`\\s${name}=\\{?(?:"([^"]*)"|'([^']*)'|\`([^\`]*)\`)`))?.slice(1).find(value => value != null);
const everything = [text, ...others.map(o => o.text)].join('\n');
const tags = name => [...everything.matchAll(new RegExp(`<${name}\\b[^>]*>`, 'g'))].map(([tag]) => tag);

const factIds = [...new Set(listed('events', front))];
const facts = factIds.map(id => events.find(e => e.id === id) ?? stop('The chapter names “' + id + '”, which isn’t in events.json.'));
const cited = [
  ...facts.flatMap(e => e.sources ?? []),
  ...listed('sources', front),
  ...tags('Source').map(tag => attr(tag, 'id')),
  ...[...everything.matchAll(/<[A-Z]\w*\b[^>]*>/g)].map(([tag]) => attr(tag, 'source')),
].filter(Boolean);
const sourceIds = [...new Set(cited)];
for (const id of sourceIds) if (!Object.hasOwn(sources, id)) stop('The chapter names “' + id + '”, which isn’t in sources.json.');

// Two parts print words from the archive, so the reader has to be given them.
const printed = [
  ...tags('Noted').map(tag => attr(tag, 'source')).filter(id => id && !scans(id).length && sources[id].note)
    .map(id => '- **Our notes on `' + id + '`:** ' + sources[id].note),
  ...tags('Excerpt').filter(tag => !/\slabel=/.test(tag)).map(tag => {
    const id = attr(tag, 'source');
    const files = sources[id]?.files ?? [];
    const page = attr(tag, 'page');
    const file = page ? files.find(f => f.path.replace(/^records\//, '').replace(/\.\w+$/, '') === page) : files[0];
    return file && '- **Caption under `' + id + '`:** ' + file.caption;
  }).filter(Boolean),
];

mkdirSync(folder, { recursive: true });
writeFileSync(join(folder, 'chapter.mdx'), text);
for (const { name, text } of others) writeFileSync(join(folder, name), text);
const names = ['chapter.mdx', ...others.map(o => o.name)].map(name => '`' + name + '`').join(', ');
let cases = readFileSync(join(root, 'evals/chapter-support/instructions.md'), 'utf8').replace('{files}', names).trimEnd() + '\n\n';
if (printed.length) cases += '## Words the page adds\n\nThe page prints these too. Check them like the rest.\n\n' + [...new Set(printed)].join('\n') + '\n\n';
cases += '## Facts the chapter names\n\n' + (facts.length ? '' : 'None.\n\n');
for (const e of facts) cases += '### ' + e.id + '\n\n' + factText(e, archive) + '- **Cites:** ' + ((e.sources ?? []).map(id => '`' + id + '`').join(', ') || 'Nothing') + '\n\n';
cases += '## Sources\n\n' + (sourceIds.map(id => '- **`' + id + '`:** ' + sourceText(id, archive, folder)).join('\n') || 'None.') + '\n';
writeFileSync(join(folder, 'cases.md'), cases);
if (flags.includes('--guide')) copyGuides(folder);

console.log('Facts: ' + facts.length + '. Sources: ' + sourceIds.length + ', ' + sourceIds.filter(id => !scans(id).length).length + ' with no saved scan');
if (!also.length && /<Scene\b/.test(text) && !/slot=["']show["']/.test(text)) console.log('This chapter has no pictures of its own. If their captions are in another file, add it with --also=FILE.');
console.log(folder);
