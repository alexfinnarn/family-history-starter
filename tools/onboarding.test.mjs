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
});

test('resume displays progress without exposing private answers', t => {
  const { run, read, write } = fixture(t);
  assert.match(run('start').stdout, /0\/9 checked/);
  const file = 'private/onboarding.md';
  const checklist = read(file).replace('- [ ]', '- [x]') + '\nPrivate example name\n';
  write(file, checklist);
  const result = run('start');
  assert.equal(read(file), checklist);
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
  // Pat and Lee have three parts each and four people aren't named. Kim is living, so nothing is asked about them.
  assert.match(stdout, /Births, marriages and deaths with an event \(through grandparents\) — 1\/18 brick, 1 frame or outline, 1 profile date only, 15 nothing/);
  assert.match(stdout, /Pat — death\n/);
  assert.match(stdout, /Lee — birth \(profile date only\), marriage, death, parents/);
  assert.doesNotMatch(stdout, /Kim/);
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

// Stand in for the web, so these tests need no network.
function mockOpener(cwd) {
  return (status, type, body, ...args) => {
    writeFileSync(join(cwd, 'web.mjs'), `globalThis.fetch = async () => new Response(${JSON.stringify(body)}, { status: ${status}, headers: { 'content-type': '${type}' } });`);
    return execFileSync(process.execPath, ['--import', './web.mjs', 'fetch.mjs', ...args], { cwd, encoding: 'utf8' });
  };
}

test('equal-size downloads with the same name keep their own contents and log paths', t => {
  const { cwd, read } = fixture(t);
  cpSync(join(root, 'evals/live-search/fetch.mjs'), join(cwd, 'fetch.mjs'));
  const answer = mockOpener(cwd);
  const book = 'https://93.184.215.14/page.jpg?id=';
  for (const n of [1, 2, 3]) answer(200, 'image/jpeg', 'scan' + n, book + n);
  const rows = read('requests.tsv').trim().split('\n');
  assert.equal(rows.length, 3);
  for (const [i, file] of ['page.jpg', '2-page.jpg', '3-page.jpg'].entries()) {
    assert.equal(read('saved/' + file), 'scan' + (i + 1));
    assert.equal(rows[i].split('\t')[4], book + (i + 1));
    assert.ok(rows[i].endsWith('saved/' + file));
  }
});

test('a long OCR line shows the search hit and a usable continuation offset', t => {
  const { cwd } = fixture(t);
  cpSync(join(root, 'evals/live-search/fetch.mjs'), join(cwd, 'fetch.mjs'));
  const answer = mockOpener(cwd);
  const text = 'Heading\n' + 'x'.repeat(15000) + ' before Grove\nStreet after ' + 'y'.repeat(2000);
  const url = 'https://93.184.215.14/book';
  const output = answer(200, 'text/plain', text, url, '--find=Elm|grove street');
  assert.match(output, /before Grove\nStreet after/);
  assert.ok(output.length < 1800);
  const [option] = output.match(/--from=\d+/);
  assert.match(answer(200, 'text/plain', text, url, option), /Grove\nStreet after/);
  const separated = 'Grove ' + 'x'.repeat(3000) + ' Street';
  assert.match(answer(200, 'text/plain', separated, url, '--find=Grove Street'), /Grove .* … .* Street/);
});

test('a live search goes out without its key, and opens only public addresses', t => {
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
  assert.deepEqual(readdirSync(join(out, 'one')).sort(), ['case.md', 'fetch.mjs', 'instructions.md']);
  const open = (...args) => spawnSync(process.execPath, ['fetch.mjs', ...args], { cwd: join(out, 'one'), encoding: 'utf8' });
  for (const address of ['http://127.0.0.1/', 'http://localhost/', 'http://[::1]/', 'http://192.168.1.1/', 'http://2130706433/']) {
    const result = open(address);
    assert.equal(result.status, 1, address);
    assert.match(result.stderr, /not on the public web/, address);
  }
  assert.match(open('file:///etc/hosts').stderr, /Only plain http/);
  assert.match(open('https://example.org/', '--bad').stderr, /Usage/);
  const answer = mockOpener(join(out, 'one'));
  const book = 'http://93.184.215.14/book/n12.jpg';
  const broken = answer(500, 'text/html', 'Internal error', book, '--find=Walter Ash');
  assert.match(broken, /says nothing about what it holds/);
  assert.doesNotMatch(broken, /not there/);
  assert.match(answer(200, 'text/html', '<p>Deed to Walter</p><p>Ash, 1856</p>', book, '--find=Walter Ash'), /One place has those words[^]*Ash, 1856/);
  const either = answer(200, 'text/plain', 'Deed\nWalter Ash, 1856\nMore', book, '--find=Birch|Walter Ash');
  assert.match(either, /One place has those words/);
  assert.match(either, /read on with --from=5\n/);
  assert.match(answer(200, 'text/html', '<div id="app"></div>', book), /real browser/);
  assert.match(answer(200, 'image/jpeg', 'picture', book), /saved\/n12\.jpg/);
  assert.equal(readFileSync(join(out, 'one/requests.tsv'), 'utf8').trim().split('\n').length, 5);
});

test('drawn facts leave out living people and the project’s own reading of a source', t => {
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
  const drawn = draw(join(out, 'one'), '2', '.', 'pat');
  assert.equal(drawn.status, 0, drawn.stderr);
  assert.match(drawn.stdout, /pat — 1 of 1 facts/);
  const text = readFileSync(join(out, 'one/cases.md'), 'utf8');
  assert.match(text, /## land\n/);
  assert.match(text, /About 1870/);
  assert.match(text, /Kept note/);
  assert.match(text, /Index\. Page 3\. No saved copy/);
  assert.match(text, /\*\*Contradicted\*\*/);
  assert.match(text, /\*\*Supported by inference\*\*/);
  assert.match(text, /optional clarifications/);
  assert.doesNotMatch(text, /## F1|Michael Ash|made up for the starter kit/);
  assert.doesNotMatch(text, /Our reading|Our caption|Kim|## (shared|unsaved|memory|stranger)/);
  assert.deepEqual(readdirSync(join(out, 'one/pictures')), ['deed-1.jpg']);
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
