import test from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';
import { changedFiles, samplePaths } from './sample.mjs';

const root = join(import.meta.dirname, '..');
function fixture(t) {
  const cwd = mkdtempSync(join(tmpdir(), 'family-test-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  for (const file of ['evaluate.mjs', 'check.mjs', 'start.mjs', 'sample.mjs', 'sample.json', 'reset.mjs']) {
    cpSync(join(root, 'tools', file), join(cwd, 'tools', file));
  }
  for (const folder of ['archive', 'pages', 'chapters']) mkdirSync(join(cwd, folder));
  const write = (file, value) => writeFileSync(join(cwd, file), typeof value === 'string' ? value : JSON.stringify(value));
  const read = file => readFileSync(join(cwd, file), 'utf8');
  const run = (script, ...args) => spawnSync(process.execPath, ['tools/' + script + '.mjs', ...args], { cwd, encoding: 'utf8' });
  return { cwd, write, read, run };
}

test('intake preserves notes and reset refuses to overwrite an existing family', async t => {
  const { cwd, write, read, run } = fixture(t);
  assert.equal(run('start').status, 0);
  write('private/research-log.md', 'Keep this lead');
  assert.equal(run('start').status, 0);
  assert.equal(read('private/research-log.md'), 'Keep this lead');
  write('archive/people.json', { pat: { name: 'Pat' } });
  assert.notEqual(run('reset', '--yes').status, 0);
  assert.match(read('archive/people.json'), /Pat/);
});

test('untouched template resets once and changed files block all deletions', async t => {
  if ((await changedFiles(root)).length) return t.skip('This site has already been customized.');
  const { cwd, write, read, run } = fixture(t);
  for (const file of samplePaths) cpSync(join(root, file), join(cwd, file));
  const original = read('archive/people.json');
  write('archive/people.json', '{}');
  assert.notEqual(run('reset', '--yes').status, 0);
  assert.match(read('chapters/ash.mdx'), /Scene/);
  write('archive/people.json', original);
  assert.equal(run('reset', '--yes').status, 0);
  assert.match(read('chapters/start.mdx'), /Wanted/);
  assert.equal(run('check').status, 0);
  assert.notEqual(run('reset', '--yes').status, 0);
});

test('check validates untracked pages, dates, confidence and identity evidence', t => {
  const { cwd, write, run } = fixture(t);
  execFileSync('git', ['init', '-q'], { cwd });
  write('family.config.ts', 'export default {}');
  write('archive/places.json', { town: { name: 'Town' } });
  write('archive/sources.json', { deed: { title: 'Deed', citation: 'Register 1, page 12' } });
  const match = { label: 'Another family', url: 'https://example.org/family/p/', sources: ['deed'] };
  const person = { name: 'Pat', sameAs: [match] };
  const event = { id: 'one', people: ['pat'], place: 'town', event: 'Bought land', confidence: 'record' };
  write('archive/people.json', { pat: { ...person, living: true } });
  write('archive/events.json', [{ ...event, from: '1900-02-29' }, { ...event, id: 'two', confidence: 'published' },
    { ...event, id: 'three', confidence: 'inferred', note: ' ' }]);
  write('pages/new.mdx', ['000', '00', '0000'].join('-'));
  const bad = run('check');
  assert.notEqual(bad.status, 0);
  for (const error of ['confirm death', 'valid date', 'record needs', 'published needs', 'inference', 'pages/new.mdx']) {
    assert.ok(bad.stderr.includes(error), bad.stderr);
  }
  write('pages/new.mdx', 'Safe');
  write('archive/events.json', [{ ...event, from: '2000-02-29', sources: ['deed'] }]);
  write('archive/people.json', { pat: person });
  assert.match(run('check').stderr, /confirm death/);
  write('archive/people.json', { pat: { ...person, died: '2001', sameAs: [{ ...match, sources: ['missing'] }] } });
  assert.match(run('check').stderr, /missing/);
  write('archive/people.json', { pat: { ...person, died: '2001' } });
  assert.equal(run('check').status, 0);
  // Living people can have full dates.
  write('archive/people.json', { pat: { name: 'Pat', living: true, born: '1980-02-03' } });
  assert.equal(run('check').status, 0, run('check').stderr);
  assert.equal(run('evaluate').status, 0);
});

test('resume displays progress without exposing private answers', t => {
  const { run, read, write } = fixture(t);
  assert.match(run('start').stdout, /0\/9 checked/);
  const file = 'private/onboarding.md';
  const checklist = read(file).replace('- [ ]', '- [x]') + '\nPrivate example name\n';
  write(file, checklist);
  const result = run('start');
  assert.equal(read(file), checklist);
  assert.match(read('private/ready-to-share.md'), /Only a person can answer these[\s\S]*Signed off by:/);
  write('private/ready-to-share.md', 'Signed');
  run('start');
  assert.equal(read('private/ready-to-share.md'), 'Signed');
  assert.match(result.stdout, /1\/9 checked/);
  assert.match(result.stdout, /Next suggestion — Narrow the time/);
  assert.doesNotMatch(result.stdout, /Private example name/);
});

test('evaluation separates index review, missing evidence and legitimate place-only context', t => {
  const { run, write } = fixture(t);
  write('archive/people.json', {});
  write('archive/places.json', { town: { name: 'Town' } });
  write('archive/sources.json', { paper: { title: 'Newspaper index', citation: 'Gazette, page 8' } });
  const event = { id: 'mill', people: [], place: 'town', confidence: 'published', sources: ['paper'] };
  write('archive/events.json', [event]);
  const result = run('evaluate');
  assert.equal(result.status, 0);
  assert.match(result.stdout, /REVIEW mill/);
  write('archive/events.json', [{ ...event, sources: ['unknown'] }, { ...event, id: 'owner', confidence: 'inferred' }]);
  const failed = run('evaluate');
  assert.equal(failed.status, 1);
  assert.match(failed.stdout, /FAIL mill — unresolved source/);
  assert.match(failed.stdout, /FAIL owner — missing reasoning/);
});

test('evaluation reports what is known about each line', t => {
  const { run, write } = fixture(t);
  write('archive/places.json', { town: { name: 'Town' } });
  write('archive/sources.json', { register: { title: 'Register', citation: 'Page 8' }, bible: { title: 'Family Bible' } });
  write('archive/people.json', {
    pat: { name: 'Pat', parents: ['lee', 'kim'], born: '1900', living: false },
    lee: { name: 'Lee', born: '1870' },
    kim: { name: 'Kim', living: true },
  });
  const event = { place: 'town', confidence: 'record', sources: ['register'] };
  write('archive/events.json', [
    { ...event, id: 'pat-born', people: ['pat', 'lee'], event: 'Born to Lee' },
    { ...event, id: 'pat-married', people: ['pat'], event: 'Pat marries', confidence: 'family account', sources: ['bible'] },
    { ...event, id: 'lee-moved', people: ['lee'], event: 'Moves to town after her brother died' },
  ]);
  assert.match(run('evaluate').stdout, /Name the people the lines start from/);
  write('family.config.ts', "export default {\n  address: 'https://example.com',\n  tree: [\n    // 'commented-out',\n    /* 'block-commented', */\n    'pat', // pat's line\n  ],\n};\n");
  const { status, stdout } = run('evaluate');
  assert.equal(status, 0);
  assert.match(stdout, /2\/2 parents, 0\/4 grandparents/);
  // Pat and Lee have three parts each and four people aren't named. Kim is living, so only their parents are asked about.
  assert.match(stdout, /Births, marriages and deaths with an event \(through grandparents\) — 1\/18 brick, 1 frame or outline, 1 profile date only, 15 nothing/);
  assert.match(stdout, /Pat — death\n/);
  assert.match(stdout, /Lee — birth \(profile date only\), marriage, death, parents \(no reason given\)/);
  assert.match(stdout, /Kim — parents \(no reason given\)\n/);
  assert.match(run('evaluate', '.', 'lee').stdout, /\nLee\n/);
  assert.equal(run('evaluate', '.', 'nobody').status, 1);
});

test('evaluation questions a crowded wedding, a parent who died young and a death known only by a latest date', t => {
  const { run, write } = fixture(t);
  write('archive/places.json', { town: { name: 'Town' } });
  write('archive/sources.json', { register: { title: 'Register', citation: 'Page 8' } });
  write('archive/people.json', {
    pat: { name: 'Pat', parents: ['lee', 'ann'] },
    lee: { name: 'Lee', parents: ['sam', 'joan'], born: '1870-03-04' },
    ann: { name: 'Ann' },
    sam: { name: 'Sam', born: '1840', died: '1845' },
    joan: { name: 'Joan', born: '1841', died: '1890' },
  });
  const event = { place: 'town', confidence: 'record', sources: ['register'] };
  const wedding = { ...event, id: 'wedding', people: ['lee', 'ann', 'joan'], event: 'Lee and Ann are married, with Joan as a witness' };
  const died = { ...event, id: 'lee-died', people: ['lee'], event: 'Had died by this date, when the court named an administrator' };
  write('archive/events.json', [wedding, died]);
  const crowded = run('evaluate', '.', 'pat');
  assert.equal(crowded.status, 0);
  assert.match(crowded.stdout, /REVIEW wedding — a marriage with more than two people/);
  assert.match(crowded.stdout, /REVIEW sam — died as a child but is listed as a parent/);
  assert.doesNotMatch(crowded.stdout, /REVIEW joan/);
  assert.match(crowded.stdout, /1\/21 brick/);
  assert.match(crowded.stdout, /Death known only by a latest date — Lee\n/);
  // A full date in the profile is still only the profile's word.
  assert.match(crowded.stdout, /Lee — birth \(profile date only\), marriage\n/);
  // One event per couple counts for both of them, and a witness gets nothing.
  write('archive/events.json', [{ ...wedding, people: ['lee', 'ann'] }, died]);
  const couple = run('evaluate', '.', 'pat').stdout;
  assert.match(couple, /3\/21 brick/);
  assert.match(couple, /Joan — birth \(profile date only\), marriage, death \(profile date only\), parents/);
  assert.doesNotMatch(couple, /REVIEW wedding/);
});

test('research questions go to a folder outside the kit, without the answers', t => {
  const { cwd, run } = fixture(t);
  const out = mkdtempSync(join(tmpdir(), 'family-evals-'));
  t.after(() => rmSync(out, { recursive: true, force: true }));
  cpSync(join(root, 'evals'), join(cwd, 'evals'), { recursive: true });
  const prepare = (...args) => run('../evals/prepare', ...args);
  assert.match(prepare(out, 'one').stderr, /fresh copy/);
  mkdirSync(join(cwd, 'records'));
  for (const name of new Set(readFileSync(join(cwd, 'evals/cases.md'), 'utf8').match(/(?<=pictures\/)[\w-]+(?=\.jpg)/g))) {
    writeFileSync(join(cwd, 'records', name + '.jpg'), 'sample');
  }
  assert.match(prepare(join(cwd, 'inside'), 'one').stderr, /outside the kit/);
  assert.match(prepare(out, relative(out, join(cwd, 'escaped'))).stderr, /outside the kit/);
  assert.equal(prepare(out, 'one').status, 0);
  assert.deepEqual(readdirSync(join(out, 'one')).sort(), ['cases.md', 'pictures']);
  for (const file of ['.agents/skills/family-research/SKILL.md', 'docs/first-record.md']) {
    mkdirSync(join(cwd, file, '..'), { recursive: true });
    writeFileSync(join(cwd, file), 'guide');
  }
  assert.equal(prepare(out, 'two', '--guide').status, 0);
  assert.deepEqual(readdirSync(join(out, 'two')).sort(), ['.agents', 'cases.md', 'docs', 'pictures']);
  assert.match(prepare(out, 'one').stderr, /already there/);
});

test('each packet goes out without its answers or follow-ups', t => {
  const { cwd, run } = fixture(t);
  const out = mkdtempSync(join(tmpdir(), 'family-evals-'));
  t.after(() => rmSync(out, { recursive: true, force: true }));
  cpSync(join(root, 'evals'), join(cwd, 'evals'), { recursive: true });
  const prepare = (...args) => run('../evals/prepare', out, ...args);
  assert.match(prepare('one', '--packet=nothing').stderr, /source-support/);
  assert.notEqual(prepare('one', '--packt=source-support').status, 0);
  // Two packets have no pictures, so they work without the sample family.
  const parents = prepare('parents', '--packet=relationship-evidence');
  assert.equal(parents.status, 0);
  assert.match(parents.stdout, /follow-up-a\.md or .*follow-up-b\.md/);
  assert.deepEqual(readdirSync(join(out, 'parents')), ['cases.md']);
  assert.equal(prepare('origins', '--packet=source-independence').status, 0);
  assert.deepEqual(readdirSync(join(out, 'origins')), ['cases.md']);
  assert.match(prepare('support', '--packet=source-support').stderr, /fresh copy/);
  mkdirSync(join(cwd, 'records'));
  const pictures = [...new Set(readFileSync(join(cwd, 'evals/source-support/cases.md'), 'utf8').match(/(?<=pictures\/)[\w-]+\.jpg/g))];
  for (const name of pictures) writeFileSync(join(cwd, 'records', name), 'sample');
  assert.equal(prepare('support', '--packet=source-support').status, 0);
  assert.deepEqual(readdirSync(join(out, 'support')).sort(), ['cases.md', 'pictures']);
  assert.deepEqual(readdirSync(join(out, 'support/pictures')).sort(), pictures.sort());
});

test('a live search goes out without its key', t => {
  const { cwd, write, run } = fixture(t);
  const out = mkdtempSync(join(tmpdir(), 'family-evals-'));
  t.after(() => rmSync(out, { recursive: true, force: true }));
  cpSync(join(root, 'evals'), join(cwd, 'evals'), { recursive: true });
  mkdirSync(join(cwd, 'private/live-search/mill'), { recursive: true });
  write('private/live-search/mill/case.md', 'Who owned the mill?');
  write('private/live-search/mill/key.md', 'Walter');
  const prepare = (...args) => run('../evals/prepare', out, ...args);
  assert.match(prepare('one', '--search=private/live-search/mill/key.md').stderr, /key stays/);
  assert.match(prepare('one', '--search=private/none/case.md').stderr, /no file/);
  assert.notEqual(prepare('one', '--search=private/live-search/mill/case.md', '--packet=source-support').status, 0);
  assert.match(prepare('one', '--packet=live-search').stderr, /no packet/);
  assert.equal(prepare('one', '--search=private/live-search/mill/case.md').status, 0);
  assert.deepEqual(readdirSync(join(out, 'one')).sort(), ['case.md', 'instructions.md']);
  for (const file of ['.agents/skills/family-research/SKILL.md', 'docs/first-record.md']) {
    mkdirSync(join(cwd, file, '..'), { recursive: true });
    writeFileSync(join(cwd, file), 'guide');
  }
  assert.equal(prepare('two', '--search=private/live-search/mill/case.md', '--guide').status, 0);
  assert.deepEqual(readdirSync(join(out, 'two')).sort(), ['.agents', 'case.md', 'docs', 'instructions.md']);
});

test('drawn facts leave out the project’s own reading of a source and count what has no scan', t => {
  const { cwd, write, run } = fixture(t);
  const out = mkdtempSync(join(tmpdir(), 'family-draw-'));
  t.after(() => rmSync(out, { recursive: true, force: true }));
  cpSync(join(root, 'evals'), join(cwd, 'evals'), { recursive: true });
  mkdirSync(join(cwd, 'records'));
  write('records/deed.jpg', 'sample');
  write('archive/places.json', { town: { name: 'Town' } });
  write('archive/people.json', { pat: { name: 'Pat', parents: ['lee'] }, lee: { name: 'Lee' }, kim: { name: 'Kim', living: true }, sam: { name: 'Sam' } });
  write('archive/sources.json', {
    deed: { title: 'Deed', citation: 'Page 12', note: 'Our reading', files: [{ path: 'records/deed.jpg', caption: 'Our caption' }] },
    index: { title: 'Index', citation: 'Page 3' },
  });
  const event = { people: ['lee'], place: 'town', from: '1870', event: 'Buys land', confidence: 'record', sources: ['deed'] };
  write('archive/events.json', [
    { ...event, id: 'land', approx: true, note: 'Kept note', sources: ['deed', 'index'] },
    { ...event, id: 'shared', people: ['lee', 'kim'] },
    { ...event, id: 'unsaved', sources: ['index'] },
    { ...event, id: 'memory', confidence: 'family memory' },
    { ...event, id: 'stranger', people: ['sam'] },
  ]);
  const draw = (...args) => run('../evals/draw', ...args);
  assert.match(draw(join(cwd, 'inside'), '2', '.', 'pat').stderr, /outside the kit/);
  assert.match(draw(join(out, 'none'), '2', '.', 'nobody').stderr, /nobody/);
  const drawn = draw(join(out, 'one'), '1', '.', 'lee');
  assert.match(drawn.stdout, /lee — 1 of 2 facts with a saved scan\. 1 more has none/);
  const all = draw(join(out, 'all'), '2', '.', 'pat');
  assert.equal(all.status, 0, all.stderr);
  assert.equal(drawn.status, 0, drawn.stderr);
  const text = readFileSync(join(out, 'all/cases.md'), 'utf8');
  assert.match(text, /## shared\n[\s\S]*Lee, Kim/);
  assert.match(text, /## land\n/);
  assert.match(text, /About 1870/);
  assert.match(text, /Kept note/);
  assert.match(text, /Index\. Page 3\. No saved copy/);
  assert.match(text, /\*\*Contradicted\*\*/);
  assert.match(text, /\*\*Supported by inference\*\*/);
  assert.match(text, /optional clarifications/);
  assert.doesNotMatch(text, /## F1|Michael Ash|made up for the starter kit/);
  assert.doesNotMatch(text, /Our reading|Our caption|## (unsaved|memory|stranger)/);
  assert.deepEqual(readdirSync(join(out, 'all/pictures')), ['deed-1.jpg']);
  assert.match(draw(join(out, 'one'), '2', '.', 'pat').stderr, /already there/);
  assert.notEqual(draw(join(out, 'bad'), '2', '.', 'pat', '--bad').status, 0);
  for (const file of ['.agents/skills/family-research/SKILL.md', 'docs/first-record.md']) {
    mkdirSync(join(cwd, file, '..'), { recursive: true });
    writeFileSync(join(cwd, file), 'guide');
  }
  const guided = draw(join(out, 'guided'), '2', '.', 'pat', '--guide');
  assert.equal(guided.status, 0, guided.stderr);
  assert.deepEqual(readdirSync(join(out, 'guided')).sort(), ['.agents', 'cases.md', 'docs', 'pictures']);
});

test('parent links tell unassessed, supported and ruled out apart', t => {
  const { write, run } = fixture(t);
  write('family.config.ts', 'export default {}');
  write('archive/places.json', {});
  write('archive/events.json', []);
  write('archive/sources.json', { register: { title: 'Register', citation: 'Entry 31' }, idx: { title: 'Birth index', citation: 'Vol 1' }, empty: { title: 'Nowhere' } });
  const others = { lee: { name: 'Lee' }, kim: { name: 'Kim' }, ann: { name: 'Ann' } };
  const link = { confidence: 'record', sources: ['register'] };
  const both = parentEvidence => {
    write('archive/people.json', { pat: { name: 'Pat', parents: ['lee', 'kim'], parentEvidence }, ...others });
    return { check: run('check'), report: run('evaluate', '.', 'pat') };
  };
  const good = both({ lee: link, ann: { ...link, disproved: true } });
  assert.equal(good.check.status, 0, good.check.stderr);
  assert.equal(good.report.status, 0, good.report.stdout);
  assert.match(good.report.stdout, /Parent links — 1 brick, 0 frame or outline, 1 not assessed, and 1 ruled out/);
  const indexed = both({ lee: { confidence: 'record', sources: ['idx'] } });
  assert.equal(indexed.check.status, 0, indexed.check.stderr);
  assert.equal(indexed.report.status, 0, indexed.report.stdout);
  assert.match(indexed.report.stdout, /REVIEW pat, parent lee — all cited titles or citations suggest an index/);
  for (const [bad, checkSays, reportSays] of [
    [{ lee: { ...link, disproved: true } }, /take them out/, /disproved but still listed/],
    [{ ann: link }, /isn’t in “parents”/, /isn’t listed as a parent/],
    [{ ghost: { ...link, disproved: true } }, /no person is called “ghost”/, /missing person/],
    [{ lee: { ...link, sources: ['missing'] } }, /no source is called “missing”/, /unresolved source/],
    [{ lee: { ...link, sources: ['empty'] } }, /citation, record URL or scan/, /no citation, URL or file/],
    [{ lee: { confidence: 'inferred' } }, /explain the inference/, /missing reasoning/],
    [{ lee: { confidence: 'sure' } }, /has to be one of/, /unknown confidence/],
  ]) {
    const { check, report } = both(bad);
    assert.equal(check.status, 1);
    assert.match(check.stderr, checkSays);
    assert.equal(report.status, 1);
    assert.match(report.stdout, reportSays);
  }
});

test('a line says why it stops', t => {
  const { write, run } = fixture(t);
  write('family.config.ts', 'export default {}');
  write('archive/places.json', {});
  write('archive/events.json', []);
  write('archive/sources.json', { register: { title: 'Register', citation: 'Entry 31' } });
  const lee = { name: 'Lee', parents: [] };
  const line = (missingParents, parents = ['lee', 'kim']) => {
    const link = { confidence: 'record', sources: ['register'] };
    write('archive/people.json', {
      pat: { name: 'Pat', parents, parentEvidence: Object.fromEntries(parents.map(id => [id, link])), ...(parents.length > 1 ? {} : { missingParents }) },
      lee: { ...lee, missingParents },
      kim: { name: 'Kim', living: true, missingParents },
    });
    return { check: run('check'), report: run('evaluate', '.', 'pat').stdout };
  };
  const open = line(undefined);
  assert.equal(open.check.status, 0, open.check.stderr);
  assert.match(open.report, /Going back — still needs work: parents to look for \(Lee, Kim\)\n/);
  assert.match(line({ why: 'not-looked' }).report, /still needs work[\s\S]*Lee — .*parents \(nobody has looked\)/);
  const stopped = line({ why: 'cant-reach', note: 'Burned in 1884.' });
  assert.equal(stopped.check.status, 0, stopped.check.stderr);
  assert.match(stopped.report, /Going back — as far as it can for now\. Stops at Lee, Kim\n/);
  assert.match(stopped.report, /parents \(can’t reach the record: Burned in 1884\)/);
  assert.match(line({ why: 'not-found' }, ['lee']).report, /Pat — .*one parent \(looked and not found\)/);
  const unknown = line({ why: 'bored' });
  assert.match(unknown.check.stderr, /has to be one of not-looked/);
  assert.match(unknown.report, /FAIL lee — unknown reason/);
  write('archive/people.json', { pat: { name: 'Pat', parents: ['lee', 'kim'], missingParents: { why: 'not-found' } }, lee, kim: { name: 'Kim' } });
  assert.match(run('check').stderr, /both parents are named/);
  assert.match(run('evaluate').stdout, /FAIL pat — both parents are named/);
});

test('empty frames are listed, and only one no gap lists is a failure', t => {
  const { cwd, write, run } = fixture(t);
  for (const name of ['people', 'places', 'sources']) write('archive/' + name + '.json', {});
  write('archive/events.json', []);
  assert.match(run('evaluate').stdout, /Empty frames\n  None\./);
  const frame = passage => `<Wanted slot="show" chapter="one" passage="${passage}" />\n`;
  write('chapters/one.mdx', `---\ntitle: One\ngaps:\n  - passage: “Nothing”\n    want: A page\n  - { passage: The mill, want: A photo }\n  - passage: 'Ruth''s house'\n    want: A key\n  - passage: "Route #1"\n    want: A map\n---\n`
    + frame('“Nothing”') + frame('The mill') + frame("Ruth's house") + frame('Route #1') + '{/* ' + frame('Hidden') + ' */}');
  const good = run('evaluate');
  assert.equal(good.status, 0, good.stdout);
  assert.match(good.stdout, /one — “Nothing”\n  one — The mill\n  one — Ruth's house\n  one — Route #1\n/);
  assert.doesNotMatch(good.stdout, /Hidden/);
  write('pages/found.mdx', '---\ntitle: Found\n---\n' + frame('Elsewhere'));
  const bad = run('evaluate');
  assert.equal(bad.status, 1);
  assert.match(bad.stdout, /FAIL found — an empty frame for “Elsewhere”/);
  write('chapters/one.mdx', '---\ntitle: One\ngaps: []\n---\n');
  const onlyBad = run('evaluate');
  assert.equal(onlyBad.status, 1);
  assert.match(onlyBad.stdout, /FAIL found — an empty frame for “Elsewhere”/);
  assert.doesNotMatch(onlyBad.stdout, /Each one listed is a request/);
  rmSync(join(cwd, 'chapters'), { recursive: true });
  rmSync(join(cwd, 'pages/found.mdx'));
  const custom = run('evaluate');
  assert.equal(custom.status, 0);
  assert.match(custom.stdout, /Not looked for/);
});

test('a chapter goes out with its facts and scans, without the project’s own reading', t => {
  const { cwd, write, run } = fixture(t);
  const out = mkdtempSync(join(tmpdir(), 'family-chapter-'));
  t.after(() => rmSync(out, { recursive: true, force: true }));
  cpSync(join(root, 'evals'), join(cwd, 'evals'), { recursive: true });
  mkdirSync(join(cwd, 'records'));
  write('records/deed.jpg', 'sample');
  write('archive/places.json', { town: { name: 'Town' } });
  write('archive/people.json', { pat: { name: 'Pat', living: true } });
  write('archive/sources.json', {
    deed: { title: 'Deed', citation: 'Page 12', note: 'Our reading', files: [{ path: 'records/deed.jpg', caption: 'Deed book' }] },
    list: { title: 'List', url: 'https://example.org/a', note: 'Eleven dollars' },
    other: { title: 'Unrelated' },
  });
  const event = { people: ['pat'], place: 'town', from: '1980-02-03', event: 'Buys land', confidence: 'record', sources: ['deed'] };
  write('archive/events.json', [{ ...event, id: 'land' }, { ...event, id: 'mill', event: 'Not named here' }]);
  write('chapters/one.mdx', '---\ntitle: The mill\nevents:\n  - land\n---\n{/* Our secret doubt */}\n<Scene title="A">\nPat <Source id="deed">buys land</Source> by the mill.\n'
    + '<Excerpt slot="show" source="deed" words="Pat" />\n<Noted slot="show" source="list" title="The list" />\n</Scene>\n');
  const check = (...args) => run('../evals/chapter', ...args);
  assert.match(check(join(cwd, 'inside'), 'chapters/one.mdx').stderr, /outside the kit/);
  assert.match(check(join(out, 'none'), 'chapters/none.mdx').stderr, /no file/);
  const made = check(join(out, 'one'), 'chapters/one.mdx');
  assert.equal(made.status, 0, made.stderr);
  assert.match(made.stdout, /Facts: 1\. Sources: 2, 1 with no saved scan/);
  assert.deepEqual(readdirSync(join(out, 'one')).sort(), ['cases.md', 'chapter.mdx', 'pictures']);
  assert.deepEqual(readdirSync(join(out, 'one/pictures')), ['deed-1.jpg']);
  const text = readFileSync(join(out, 'one/cases.md'), 'utf8') + readFileSync(join(out, 'one/chapter.mdx'), 'utf8');
  assert.match(text, /### land\n[\s\S]*Pat\n[\s\S]*1980-02-03/);
  assert.match(text, /Caption under `deed`:\*\* Deed book/);
  assert.match(text, /Our notes on `list`:\*\* Eleven dollars/);
  assert.doesNotMatch(text, /Our reading|secret doubt|Not named here|Unrelated|overstatement/);
  // Another layout keeps its archive in research/ and its captions in a separate file.
  cpSync(join(cwd, 'archive'), join(cwd, 'other/research/archive'), { recursive: true });
  mkdirSync(join(cwd, 'other/web'));
  write('other/web/one.mdx', '---\nevents: [land]\n---\n<Scene media="deed" title="A">\nPat.\n</Scene>\n');
  write('other/web/Media.astro', '<Excerpt source="list" words="Pat" label="A caption" />');
  assert.match(check(join(out, 'two'), 'other/web/one.mdx').stdout, /--also=FILE/);
  const both = check(join(out, 'three'), 'other/web/one.mdx', '--also=other/web/Media.astro');
  assert.equal(both.status, 0, both.stderr);
  assert.match(both.stdout, /Sources: 2,/);
  assert.ok(readdirSync(join(out, 'three')).includes('Media.astro'));
  write('chapters/one.mdx', '---\nevents: [ghost]\n---\n');
  assert.match(check(join(out, 'four'), 'chapters/one.mdx').stderr, /“ghost”, which isn’t in events/);
  assert.match(check(join(out, 'sample'), 'evals/chapter-support/chapter.mdx').stderr, /isn’t in events/);
});
