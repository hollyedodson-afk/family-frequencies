import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtemp, mkdir, readFile, readdir, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { prepareWorkspace } from '../scripts/prepare-ff-studio.mjs';

const repo = fileURLToPath(new URL('../', import.meta.url));
const digest = (bytes) => createHash('sha256').update(bytes).digest('hex');
const json = async (file) => JSON.parse(await readFile(file, 'utf8'));
async function temporary(t) {
  const directory = await mkdtemp(path.join(tmpdir(), 'ff-studio-pack-'));
  t.after(() => rm(directory, { recursive: true, force: true }));
  return directory;
}
async function templates() {
  const context = { window: {} };
  vm.runInNewContext(await readFile(path.join(repo, 'studio/templates.js'), 'utf8'), context);
  return JSON.parse(JSON.stringify(context.window.HAG_TEMPLATES));
}

test('preparer creates a self-contained FF workspace using approved source assets', async (t) => {
  const parent = await temporary(t);
  const target = path.join(parent, 'workspace');
  assert.equal(await prepareWorkspace({ output: target }), target);
  const brand = await json(path.join(target, 'brand.json'));
  assert.equal(brand.name, 'Family Frequencies Studio');
  assert.deepEqual(brand.formats, ['4x5', '9x16']);
  for (const directory of ['designs', 'library', 'exports']) assert.deepEqual(await readdir(path.join(target, directory)), []);
  for (const [source, copied] of [
    ['brand/logo/ff-lockup-white.svg', 'assets/wordmarks/ff-lockup-white.svg'],
    ['assets/daylight-disco-reference.png', 'assets/event-art/daylight-disco-reference.png'],
    ['studio/fonts/BarlowCondensed-ExtraBold.ttf', 'assets/fonts/BarlowCondensed-ExtraBold.ttf'],
  ]) {
    assert.equal(digest(await readFile(path.join(target, copied))), digest(await readFile(path.join(repo, source))));
  }
  for (const engineFile of ['server.py', 'studio.js', 'index.html', 'vendor']) {
    assert.ok(!(await readdir(target)).includes(engineFile), `The FF pack must not copy an editor: ${engineFile}`);
  }
});

test('preparing again refreshes brand files without replacing designs, uploads or exports', async (t) => {
  const target = path.join(await temporary(t), 'workspace');
  await prepareWorkspace({ output: target });
  const original = digest(await readFile(path.join(repo, 'assets/daylight-disco-reference.png')));
  const saved = { id: 'my-ff-design', name: 'Working event', format: '4x5', slides: [] };
  await writeFile(path.join(target, 'designs/my-ff-design.json'), JSON.stringify(saved));
  await writeFile(path.join(target, 'library/my-upload.png'), 'preserve upload');
  await writeFile(path.join(target, 'exports/my-export.jpg'), 'preserve export');
  await writeFile(path.join(target, 'brand.css'), 'old brand stylesheet');
  await prepareWorkspace({ output: target });
  assert.deepEqual(await json(path.join(target, 'designs/my-ff-design.json')), saved);
  assert.equal(await readFile(path.join(target, 'library/my-upload.png'), 'utf8'), 'preserve upload');
  assert.equal(await readFile(path.join(target, 'exports/my-export.jpg'), 'utf8'), 'preserve export');
  assert.match(await readFile(path.join(target, 'brand.css'), 'utf8'), /Barlow Condensed/);
  assert.equal(digest(await readFile(path.join(repo, 'assets/daylight-disco-reference.png'))), original);
});

test('preparer refuses source roots, parent roots, empty arguments and unrelated populated directories', async (t) => {
  for (const output of [repo, path.dirname(repo), path.join(repo, 'studio'), path.join(repo, 'brand'), path.join(repo, '.local'), '']) {
    await assert.rejects(prepareWorkspace({ output }), /Refusing|non-empty/);
  }
  const target = await temporary(t);
  await writeFile(path.join(target, 'keep.txt'), 'unrelated');
  await assert.rejects(prepareWorkspace({ output: target }), /non-FF directory/);
  assert.deepEqual(await readdir(target), ['keep.txt']);
});

test('preparer refuses symlink roots or asset folders instead of writing through them', async (t) => {
  const parent = await temporary(t);
  const other = path.join(parent, 'other');
  await mkdir(other);
  const alias = path.join(parent, 'alias');
  await symlink(other, alias, 'dir');
  await assert.rejects(prepareWorkspace({ output: alias }), /symlink/);

  const target = path.join(parent, 'workspace');
  await prepareWorkspace({ output: target });
  await rm(path.join(target, 'assets'), { recursive: true });
  await symlink(other, path.join(target, 'assets'), 'dir');
  await assert.rejects(prepareWorkspace({ output: target }), /symlink/);
  assert.deepEqual(await readdir(other), []);
});

test('native feed and Story templates expose editable event facts and mark the historic example', async (t) => {
  const target = path.join(await temporary(t), 'workspace');
  await prepareWorkspace({ output: target });
  const entries = await templates();
  assert.deepEqual(entries.map((entry) => entry.format).sort(), ['4x5', '9x16']);
  for (const entry of entries) {
    assert.match(entry.note, /Historic draft example/);
    assert.equal(entry.slides.length, 1);
    const objects = entry.slides[0].objects;
    for (const name of ['Event title', 'Event date', 'Event time', 'Venue', 'Entry and ticketing']) {
      const object = objects.find((item) => item.hagName === name);
      assert.equal(object?.type, 'Textbox', `${name} is native editable text`);
      assert.equal(object.fontFamily, 'Barlow Condensed');
      assert.equal(object.hagLocked, undefined);
    }
    assert.match(objects.find((item) => item.hagName === 'Draft notice').text, /DRAFT · ARCHIVE EXAMPLE/);
    assert.match(objects.find((item) => item.hagName === 'Event date').text, /2026/);
    assert.ok(!objects.some((object) => /walk-in/i.test(object.text ?? '')), 'No implied walk-in claim on the canvas');
    for (const object of objects.filter((item) => item.type === 'Image')) {
      assert.ok(object.src.startsWith('assets/'));
      assert.ok(!object.src.includes('..'));
      assert.ok((await readFile(path.join(target, object.src))).length > 0);
    }
  }
});

test('FF palette and offline font files match their declared source and cover template characters', async () => {
  const brand = await json(path.join(repo, 'studio/brand.json'));
  const tokens = await readFile(path.join(repo, 'brand/tokens.css'), 'utf8');
  for (const [, hex] of brand.textColours) assert.ok(tokens.includes(hex), `${hex} comes from FF tokens`);
  const source = await json(path.join(repo, 'studio/fonts/SOURCES.json'));
  assert.equal(source.license, 'OFL-1.1');
  for (const [name, provenance] of Object.entries(source.files)) {
    assert.match(provenance.url, /^https:\/\/raw\.githubusercontent\.com\/google\/fonts\/main\/ofl\/barlowcondensed\//);
    assert.equal(digest(await readFile(path.join(repo, 'studio/fonts', name))), provenance.sha256);
  }
  const glyphs = new Set((await json(path.join(repo, 'studio/glyphs.json')))['Barlow Condensed']);
  assert.ok(glyphs.has(0x0101), 'Barlow includes the Māori ā glyph');
  for (const entry of await templates()) for (const object of entry.slides[0].objects) {
    for (const character of object.text ?? '') {
      if (character.trim()) assert.ok(glyphs.has(character.codePointAt(0)), `${character} is covered by the bundled font`);
    }
  }
});
