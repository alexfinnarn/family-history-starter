// The family tree, checked against whoever is in archive/people.json.
import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const people = JSON.parse(await readFile(new URL('../archive/people.json', import.meta.url), 'utf8'));
const shown = Object.keys(people).filter(id => !people[id].living);
const hrefs = links => links.evaluateAll(all => all.map(a => a.getAttribute('href')));
test.skip(!shown.length, 'Nobody is in the archive yet.');

test('the tree lists everyone who isn’t living, and nobody else', async ({ page }) => {
  await page.goto('/family/');
  const listed = await hrefs(page.locator('.line a, .others a'));
  expect([...new Set(listed)].sort()).toEqual(shown.map(id => `/family/${id}/`).sort());
});

test('everyone has a page, with their name and a way back to the tree', async ({ page }) => {
  for (const id of shown) {
    await page.goto(`/family/${id}/`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(people[id].name);
    const trail = page.getByRole('navigation', { name: 'Breadcrumb' });
    await expect(trail.getByRole('link').first()).toHaveAttribute('href', '/family/');
    await expect(trail.locator('[aria-current="page"]')).toHaveCount(1);
    for (const parent of (people[id].parents ?? []).filter(p => shown.includes(p))) {
      await expect(page.locator(`.parents .card[href="/family/${parent}/"]`)).toHaveCount(1);
    }
  }
});

test('chapters and people link to each other', async ({ page }) => {
  await page.goto('/');
  for (const chapter of await hrefs(page.locator('nav[aria-labelledby="contents"] a'))) {
    await page.goto(chapter);
    const passages = await page.locator('.scene').evaluateAll(all => all.map(s => s.id));
    for (const person of await hrefs(page.locator('.people li a'))) {
      await page.goto(person);
      const links = await hrefs(page.locator(`.story ul a[href^="${chapter}#"]`));
      expect(links.length, `${person} → ${chapter}`).toBeGreaterThan(0);
      for (const link of links) expect(passages).toContain(link.split('#')[1]);
    }
  }
});

test('search finds a person’s page by their name', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  await page.locator('dialog.menu').getByRole('searchbox').fill(people[shown[0]].name);
  await expect(page.locator(`.menu-results a[href="/family/${shown[0]}/"]`)).toBeVisible();
});

test('the tree and a person’s page fit the screen, and axe finds nothing wrong', async ({ page }) => {
  for (const path of ['/family/', `/family/${shown[0]}/`]) {
    await page.goto(path);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), path).toBeLessThanOrEqual(0);
    expect((await new AxeBuilder({ page }).analyze()).violations, path).toEqual([]);
  }
});
