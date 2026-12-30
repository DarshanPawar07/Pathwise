import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve } from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PATHWISE_PLAYWRIGHT || 'playwright');
const base = process.env.PATHWISE_TEST_API;
const dist = fileURLToPath(new URL('../frontend/dist', import.meta.url));
const contentType = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };
const server = createServer(async (request, response) => {
  try {
    const pathname = new URL(request.url, 'http://localhost').pathname;
    const file = pathname.startsWith('/assets/') ? resolve(dist, '.' + pathname) : resolve(dist, 'index.html');
    const data = await readFile(file);
    response.writeHead(200, { 'Content-Type': contentType[extname(file)] || 'application/octet-stream' });
    response.end(data);
  } catch {
    response.writeHead(404).end();
  }
});
await new Promise(resolveListening => server.listen(0, '127.0.0.1', resolveListening));
let browser;
try {
  const origin = 'http://127.0.0.1:' + server.address().port;
  browser = await chromium.launch({ executablePath: process.env.PATHWISE_BROWSER_EXE, args: ["--disable-gpu", "--renderer-process-limit=1"] });
  const learner = randomUUID() + '@example.test';
  const password = process.env.PATHWISE_TEST_FIXTURE_PASSWORD;
  const registration = await fetch(new URL('/api/auth/register', base), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ firstName: 'Browser', lastName: 'Fixture', email: learner, password, confirmPassword: password }),
  });
  assert.equal(registration.status, 200);
  async function newPage(width, height) {
    const page = await browser.newPage({ viewport: { width, height } });
    await page.route(/https:\/\/fonts\.(googleapis|gstatic)\.com\//, route => route.abort());
    await page.route('**/api/**', async route => {
      const url = new URL(route.request().url());
      const upstream = await route.fetch({ url: new URL(url.pathname + url.search, base).href });
      await route.fulfill({ response: upstream });
    });
    return page;
  }
  async function login(page, email, role) {
    await page.goto(origin + '/login', { waitUntil: 'domcontentloaded' });
    await page.getByPlaceholder('you@example.com').fill(email);
    await page.locator('input[type="password"]').fill(password);
    await page.getByRole('button', { name: 'Sign in', exact: true }).click();
    await page.waitForURL(origin + '/' + role);
  }
  for (const [width, height] of [[390, 844], [820, 1000], [1440, 900]]) {
    const page = await newPage(width, height);
    await login(page, learner, 'student');
    const nav = page.getByRole('button', { name: 'Open navigation' });
    if (await nav.isVisible()) {
      await nav.click();
      await page.getByRole('dialog').waitFor();
      await page.keyboard.press('Escape');
      await page.getByRole('dialog').waitFor({ state: 'hidden' });
    }
    const theme = page.getByRole('button', { name: /Switch to (dark|light) mode/ });
    const initial = await theme.getAttribute('aria-label');
    await theme.click();
    assert.notEqual(await theme.getAttribute('aria-label'), initial);
    async function go(path) {
      if (await nav.isVisible()) await nav.click();
      await page.locator(`a[href="/student/${path}"]:visible`).first().click();
    }
    for (const [path, title] of [
      ['practice', 'Coding Practice'], ['calendar', 'Study Calendar'],
      ['insights', 'Learning Insights'], ['plus', 'Pathwise Plus'],
    ]) {
      await go(path);
      await page.getByRole('heading', { name: title, exact: true }).waitFor();
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), true,
        `${title} overflows at ${width}px`);
    }
    await page.route('**/api/practice', route => route.fulfill({ status: 503, json: {} }));
    await go('practice');
    await page.getByRole('alert').waitFor();
    await page.close();
    console.log(`PASS student browser navigation, theme, layout and service error at ${width}px`);
  }
  const admin = await newPage(390, 844);
  await login(admin, process.env.PATHWISE_TEST_ADMIN_EMAIL, 'admin');
  const adminNav = admin.getByRole('button', { name: 'Open navigation' });
  if (await adminNav.isVisible()) await adminNav.click();
  await admin.locator('nav[aria-label="Dashboard"] a[href="/admin/users"]:visible').first().click();
  const manage = admin.getByRole('button', { name: /^Manage / }).first();
  await manage.focus();
  await admin.keyboard.press('Enter');
  const option = admin.getByRole('menuitem', { name: 'Change Role' });
  await option.waitFor();
  const bounds = await option.boundingBox();
  assert.ok(bounds && bounds.x >= 0 && bounds.y >= 0 && bounds.x + bounds.width <= 390 && bounds.y + bounds.height <= 844);
  await admin.keyboard.press('Escape');
  await option.waitFor({ state: 'hidden' });
  console.log('PASS admin Manage menu stays in the mobile viewport and supports keyboard interaction');
} finally {
  await browser?.close();
  server.closeAllConnections();
  await new Promise(done => server.close(done));
}
