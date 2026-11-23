// Browser acceptance against the isolated local FF workspace only.
// Install the existing brand/ Playwright dependencies, or provide NODE_PATH.
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
let chromium;
try { ({ chromium } = require('playwright')); }
catch { ({ chromium } = require('../brand/node_modules/playwright')); }

const base = process.env.FF_STUDIO_URL || 'http://127.0.0.1:8753/';
const target = new URL(base);
assert(['127.0.0.1', 'localhost'].includes(target.hostname), 'Acceptance may only run on loopback.');
const output = path.resolve(__dirname, '../.local/ff-studio/review');
const proof = { url: base, checks: [], exports: [] };

(async () => {
  await fs.mkdir(output, { recursive: true });
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
    const errors = [], external = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    page.on('request', request => {
      if (!request.url().startsWith(target.origin) && !/^(data|blob):/.test(request.url())) external.push(request.url());
    });
    await page.goto(base);
    await page.waitForSelector('#home:not([hidden])');
    assert.match(await page.title(), /Family Frequencies/);
    await page.click('#homeViews [data-view="templates"]');
    await page.waitForSelector('#templates .card');
    const templates = await page.evaluate(() => HAG_TEMPLATES.map(({ title, format }) => ({ title, format })));
    const fonts = await page.evaluate(async () => {
      const weights = [400, 500, 600, 700, 800, 900];
      const faces = await Promise.all(weights.map(weight => document.fonts.load(`${weight} 40px "Barlow Condensed"`, 'Family Frequencies')));
      return faces.every(loaded => loaded.length > 0) && weights.every(weight =>
        document.fonts.check(`${weight} 40px "Barlow Condensed"`, 'Family Frequencies'));
    });
    assert(fonts, 'All local Barlow weights must load.');
    assert.equal(await page.locator('[data-new="tarot"]:visible').count(), 0);
    await page.screenshot({ path: path.join(output, 'templates.png'), fullPage: true });
    proof.checks.push('FF identity, local Barlow fonts and FF formats');

    for (const [format, width, height, name] of [
      ['4x5', 1080, 1350, 'FF pilot feed proof'],
      ['9x16', 1080, 1920, 'FF pilot story proof'],
    ]) {
      const template = templates.find(item => item.format === format);
      assert(template, `Missing ${format} template.`);
      await page.locator('#templates .card').filter({ hasText: template.title }).first().locator('.card-open').click();
      await page.waitForSelector('#editor:not([hidden])');
      await page.waitForFunction(() => window.HagStudio?.canvas?.getObjects().length > 0);
      await page.fill('#designName', name);
      await page.press('#designName', 'Tab');
      for (const [field, text] of [['Event date', 'SAT 11 JULY 2026'], ['Entry and ticketing', 'TICKETS BY BANK TRANSFER']]) {
        await page.evaluate(field => {
          const canvas = HagStudio.canvas;
          const object = canvas.getObjects().find(object => object.hagName === field);
          if (!object || !object.enterEditing) throw new Error(`Editable field missing: ${field}`);
          canvas.setActiveObject(object); object.enterEditing(); object.selectAll();
        }, field);
        await page.keyboard.insertText(text);
        await page.keyboard.press('Escape');
      }
      await page.click('#save');
      await page.waitForFunction(() => document.querySelector('#saveState').textContent === 'Saved');
      const id = await page.evaluate(() => HagStudio.design.id);
      await page.reload();
      await page.waitForFunction(() => window.HagStudio?.canvas?.getObjects().some(object => object.text === 'TICKETS BY BANK TRANSFER'));
      const saved = await page.request.get(new URL(`/api/designs/${id}`, base).href);
      assert(saved.ok(), `Saved ${format} design must reload from the server.`);
      assert((await saved.json()).slides.some(slide => slide.json.objects.some(object => object.text === 'TICKETS BY BANK TRANSFER')));
      const response = page.waitForResponse(response => response.url().includes('/api/export?') && !response.url().includes('type=jpg') && response.request().method() === 'POST');
      await page.click('#exportOne');
      const exported = await response;
      assert(exported.ok(), `Export ${format} must succeed.`);
      const details = await exported.json();
      assert.equal(details.width, width); assert.equal(details.height, height);
      const image = await page.request.get(new URL(details.file, base).href);
      assert(image.ok(), 'Exported PNG must be readable.');
      const bytes = await image.body();
      assert.equal(bytes.readUInt32BE(16), width); assert.equal(bytes.readUInt32BE(20), height);
      const png = path.join(output, `${format}.png`);
      await fs.writeFile(png, bytes);
      const jpgURL = new URL(details.file.replace(/\.png$/, '.jpg'), base).href;
      const jpg = await page.request.get(jpgURL);
      assert(jpg.ok(), 'Matching JPEG must be readable.');
      await fs.writeFile(path.join(output, `${format}.jpg`), await jpg.body());
      await page.screenshot({ path: path.join(output, `editor-${format}.png`), fullPage: true });
      const textBounds = await page.evaluate(() => HagStudio.canvas.getObjects().filter(object => object.text).map(object => ({
        name: object.hagName, text: object.text, x: object.left, y: object.top,
        width: object.getScaledWidth(), height: object.getScaledHeight(),
      })));
      assert(textBounds.every(object => object.x >= 0 && object.y >= 0 && object.x + object.width <= width + 1 && object.y + object.height <= height + 1), 'Text must fit within the export.');
      proof.exports.push({ format, id, file: details.file, width, height, textBounds });
      await page.click('#goHome');
      await page.waitForSelector('#home:not([hidden])');
      await page.click('#homeViews [data-view="templates"]');
    }
    assert.deepEqual(errors, [], 'Browser must have no console or runtime errors.');
    assert.deepEqual(external, [], 'FF Studio must not request external fonts or business files.');
    proof.checks.push('Both formats: native text editing, save/reload, PNG/JPEG export, text bounds, no external requests');
    await fs.writeFile(path.join(output, 'acceptance.json'), JSON.stringify(proof, null, 2) + '\n');
    console.log(JSON.stringify({ checks: proof.checks, exports: proof.exports.map(({ format, width, height }) => ({ format, width, height })), output }, null, 2));
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
