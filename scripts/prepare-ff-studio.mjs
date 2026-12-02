import { copyFile, lstat, mkdir, readFile, readdir, realpath, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = fileURLToPath(new URL('../', import.meta.url));
const packRoot = path.join(repoRoot, 'studio');
const markerName = '.ff-studio-workspace.json';
const owner = 'family-frequencies';
const fonts = ['Regular', 'Medium', 'SemiBold', 'Bold', 'ExtraBold', 'Black'];
const logos = [
  'ff-lockup-brand.svg', 'ff-lockup-white.svg', 'ff-lockup-event.svg',
  'ff-presents-event.svg', 'ff-presents-navy.svg', 'ff-presents-white.svg',
  'ff-swell-brand.svg', 'ff-swell-event.svg', 'ff-swell-navy.svg', 'ff-swell-white.svg',
];

// Event artwork used by the Daylight Disco post templates. Sponsor logos belong to that one event.
const art = [
  ['event-art', 'front-pack-daddys-web.png'],
  ['graphics', 'star-blue.png'], ['graphics', 'star-orange.png'], ['graphics', 'note-1.png'], ['graphics', 'note-2.png'],
  ['sponsors', 'sponsor-good-buzz.png'], ['sponsors', 'sponsor-petite-eats.png'], ['sponsors', 'sponsor-huffer.png'], ['sponsors', 'petite-eats-logo.png'],
];

const within = (parent, candidate) => {
  const relative = path.relative(parent, candidate);
  return relative === '' || (!relative.startsWith(`..${path.sep}`) && relative !== '..' && !path.isAbsolute(relative));
};
async function info(file) {
  try { return await lstat(file); } catch (error) { if (error.code === 'ENOENT') return null; throw error; }
}

// Resolve existing parents before deciding whether a destination is a source directory.
async function canonicalFuture(file) {
  const suffix = [];
  let current = path.resolve(file);
  while (!(await info(current))) {
    suffix.unshift(path.basename(current));
    current = path.dirname(current);
  }
  return path.join(await realpath(current), ...suffix);
}

async function assertDirectory(directory) {
  const stat = await info(directory);
  if (stat?.isSymbolicLink() || (stat && !stat.isDirectory())) {
    throw new Error(`Refusing a non-directory or symlink in the FF workspace: ${directory}`);
  }
}

/** Prepare only FF-owned material; saved designs, uploads and exports are never replaced. */
export async function prepareWorkspace({ output = path.join(repoRoot, '.local', 'ff-studio') } = {}) {
  if (typeof output !== 'string' || !output.trim()) throw new Error('Choose a non-empty FF workspace output path.');
  const target = path.resolve(output);
  const source = await realpath(repoRoot);
  const canonicalTarget = await canonicalFuture(target);
  const localRoot = path.join(source, '.local');
  if (within(canonicalTarget, source) ||
      (within(source, canonicalTarget) && (!within(localRoot, canonicalTarget) || canonicalTarget === localRoot))) {
    throw new Error('Refusing to prepare over FF source files. Use .local/ff-studio or a separate workspace directory.');
  }
  await assertDirectory(target);

  const copies = [
    ['studio/brand.json', 'brand.json'], ['studio/brand.css', 'brand.css'],
    ['studio/templates.js', 'templates.js'], ['studio/glyphs.json', 'assets/glyphs.json'],
    ['assets/daylight-disco-reference.png', 'assets/event-art/daylight-disco-reference.png'],
    ...art.map(([folder, name]) => [`studio/art/${folder}/${name}`, `assets/${folder}/${name}`]),
    ...logos.map((name) => [`brand/logo/${name}`, `assets/wordmarks/${name}`]),
    ...fonts.map((weight) => [`studio/fonts/BarlowCondensed-${weight}.ttf`, `assets/fonts/BarlowCondensed-${weight}.ttf`]),
    ['studio/fonts/OFL.txt', 'assets/fonts/OFL.txt'], ['studio/fonts/SOURCES.json', 'assets/fonts/SOURCES.json'],
  ];
  // Fail before changing the workspace if the pack is incomplete.
  for (const [from] of copies) {
    const stat = await info(path.join(repoRoot, from));
    if (!stat?.isFile() || stat.isSymbolicLink()) throw new Error(`Required FF source file is missing or unsafe: ${from}`);
  }
  const brand = JSON.parse(await readFile(path.join(packRoot, 'brand.json'), 'utf8'));
  if (brand.name !== 'Family Frequencies Studio' || brand.stylesheet !== 'brand.css' ||
      brand.glyphs !== 'assets/glyphs.json' || JSON.stringify(brand.formats) !== '["4x5","9x16"]') {
    throw new Error('FF Studio pack has an incompatible brand configuration.');
  }

  const existing = await info(target);
  if (existing) {
    const entries = await readdir(target);
    if (entries.length) {
      const marker = path.join(target, markerName);
      const markerStat = await info(marker);
      if (!markerStat?.isFile() || markerStat.isSymbolicLink()) throw new Error('Refusing to overwrite a non-FF directory. Choose an empty output directory.');
      const identity = JSON.parse(await readFile(marker, 'utf8'));
      if (identity.owner !== owner || identity.schema !== 1) throw new Error('This directory is not a recognised FF Studio workspace.');
    }
  }

  const directories = ['assets', 'assets/fonts', 'assets/wordmarks', 'assets/event-art', 'assets/graphics', 'assets/sponsors', 'designs', 'library', 'exports'];
  for (const directory of directories) await assertDirectory(path.join(target, directory));
  for (const [, to] of copies) {
    const stat = await info(path.join(target, to));
    if (stat?.isSymbolicLink() || (stat && !stat.isFile())) throw new Error(`Refusing an unsafe FF pack destination: ${to}`);
  }
  await mkdir(target, { recursive: true });
  for (const directory of directories) await mkdir(path.join(target, directory), { recursive: true });
  for (const [from, to] of copies) await copyFile(path.join(repoRoot, from), path.join(target, to));
  await writeFile(path.join(target, markerName), `${JSON.stringify({ owner, schema: 1 }, null, 2)}\n`);
  return target;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  if (args.length && !(args.length === 2 && args[0] === '--output')) {
    console.error('Usage: node scripts/prepare-ff-studio.mjs [--output directory]');
    process.exitCode = 1;
  } else {
    try { console.log(await prepareWorkspace(args.length ? { output: args[1] } : {})); }
    catch (error) { console.error(error.message); process.exitCode = 1; }
  }
}
