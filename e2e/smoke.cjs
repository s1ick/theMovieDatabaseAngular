const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const root = path.resolve(__dirname, '../dist/the-movie-database-angular/browser');
const base = 'https://app.test/theMovieDatabaseAngular/';
const types = {
  js: 'application/javascript',
  css: 'text/css',
  html: 'text/html',
  svg: 'image/svg+xml',
  ico: 'image/x-icon',
  json: 'application/json',
  png: 'image/png',
  jpg: 'image/jpeg',
  woff2: 'font/woff2',
};

async function check(p) {
  const errors = [];
  p.setDefaultTimeout(10000);
  p.on('pageerror', (err) => errors.push(err.message));
  p.on('console', (message) => {
    if (message.type() === 'error' && !message.text().includes('Failed to load resource')) {
      errors.push(message.text().slice(0, 100));
    }
  });
  // Route all requests in memory, including the SPA fallback. No external API required.
  await p.route('**/*', async (r) => {
    const u = new URL(r.request().url());
    if (u.href.startsWith(base)) {
      let file = path.resolve(root, u.pathname.slice(new URL(base).pathname.length) || 'index.html');
      if (!file.startsWith(root + path.sep)) return r.abort();
      if (!fs.existsSync(file) && !path.extname(file)) file = path.join(root, 'index.html');
      if (!fs.statSync(file, { throwIfNoEntry: false })?.isFile()) {
        errors.push(u.pathname);
        return r.abort();
      }
      return r.fulfill({
        path: file,
        contentType: types[path.extname(file).slice(1)] || 'application/octet-stream',
      });
    }
    if (/firebase|googleapis|omdbapi/.test(u.host)) errors.push(u.host);
    return r.fulfill({ status: 404, body: '' });
  });
  await p.goto(base);
  const input = p.locator('input').first(),
    btn = (name) => p.getByRole('button', { name, exact: true });
  await p.getByText('Dune', { exact: true }).waitFor();
  await input.fill('nomatchingtitle');
  await btn('Search').click();
  await p.getByText('No movies found').waitFor();
  await input.fill('dune');
  await input.press('Enter');
  await p.getByText('Dune', { exact: true }).click();
  await p.getByText('Denis Villeneuve', { exact: false }).first().waitFor();
  await btn('Add to favorites').click();
  await btn('Remove from favorites').waitFor();
  await btn('Close').click();
  await btn('Recommendations').click();
  await p.getByText('Arrival', { exact: true }).waitFor();
  assert.equal(await p.getByText('Dune', { exact: true }).count(), 0);
  await btn('Favorites (1)').click();
  await p.getByText('Dune', { exact: true }).waitFor();
  const [csv] = await Promise.all([
    p.waitForEvent('download'),
    p.getByRole('button', { name: /Export/ }).click(),
  ]);
  const rows = fs.readFileSync(await csv.path(), 'utf8');
  assert.ok(
    rows.includes('"Dune"') &&
      rows.includes('"Adventure, Sci-Fi"') &&
      rows.includes('"Denis Villeneuve"'),
  );
  await p.getByRole('button', { name: /Remove/i }).click();
  await p.getByText('No favorites yet', { exact: true }).waitFor();
  await btn('Search Movies').click();
  await p.getByText('Dune', { exact: true }).waitFor();
  await p.setViewportSize({ width: 375, height: 790 });
  await p.waitForTimeout(350);
  assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), 375);
  assert.deepEqual(errors, []);
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  try {
    const page = await browser.newPage({
      viewport: { width: 1360, height: 910 },
      reducedMotion: 'reduce',
      serviceWorkers: 'block',
    });
    await check(page);
    console.log('Production smoke test passed');
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
