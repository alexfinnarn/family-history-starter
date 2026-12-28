// These read what the pages list, so they keep working when the sample family is replaced
// with yours. The words they search for come from the pages too.
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const hrefs = links => links.evaluateAll(all => all.map(a => a.getAttribute('href')));
const chaptersOn = async page => {
  await page.goto('/');
  return hrefs(page.locator('nav[aria-labelledby="contents"] a'));
};
const openMenu = async page => {
  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  await expect(page.locator('dialog.menu')).toBeVisible();
};

test('the front page and the menu list the same pages, and all of them are there', async ({ page }) => {
  const chapters = await chaptersOn(page);
  expect(chapters.length).toBeGreaterThan(0);
  const others = await hrefs(page.locator('nav[aria-labelledby="other-ways"] a'));
  await openMenu(page);
  expect(await hrefs(page.locator('.menu-lists a:visible'))).toEqual([...chapters, '/', ...others]);
  for (const path of [...chapters, ...others]) expect((await page.request.get(path)).ok(), path).toBe(true);
});

test('every link to another page or passage of the site leads somewhere', async ({ page }) => {
  const paths = ['/', '/help/', ...(await chaptersOn(page)), ...(await hrefs(page.locator('nav[aria-labelledby="other-ways"] a')))];
  for (const path of new Set(paths)) {
    await page.goto(path);
    for (const href of new Set(await hrefs(page.locator('a[href^="/"]')))) {
      const [to, passage] = href.split('#');
      const reply = await page.request.get(to);
      expect(reply.ok(), `${path} → ${href}`).toBe(true);
      if (passage) expect(await reply.text(), `${path} → ${href}`).toContain(`id="${passage}"`);
    }
  }
});

test('the stage follows the story', async ({ page }, { project }) => {
  // On a phone the picture comes after the words, so look where the passage ends.
  const block = project.name === 'phone' ? 'end' : 'start';
  for (const path of await chaptersOn(page)) {
    await page.goto(path);
    if (!(await page.locator('.show').count())) continue;
    await expect(page.locator('#stage[data-ready]')).toBeVisible();
    const scenes = await page.locator('.scene').evaluateAll(all => all.map(s => s.id));
    const panes = await page.locator('.pane').evaluateAll(all => all.map(p => p.dataset.for));
    let expected = panes[0];
    for (const id of scenes) {
      if (panes.includes(id)) expected = id;
      await page.evaluate(([to, block]) => document.getElementById(to).scrollIntoView({ block }), [id, block]);
      await expect(page.locator('.pane[data-shown]')).toHaveCount(1);
      await expect(page.locator('.pane[data-shown]')).toHaveAttribute('data-for', expected);
    }
  }
});

test('pictures fit the stage, and marks stay inside them', async ({ page }) => {
  for (const path of await chaptersOn(page)) {
    await page.goto(path);
    if (!(await page.locator('.show').count())) continue;
    await expect(page.locator('#stage[data-ready]')).toBeAttached();
    const cut = await page.locator('.pane').evaluateAll(panes =>
      panes.flatMap(pane => {
        const outer = pane.getBoundingClientRect();
        const figures = [...pane.querySelectorAll('figure')]
          .map(f => f.getBoundingClientRect())
          .filter(f => f.top < outer.top - 1 || f.bottom > outer.bottom + 1 || f.left < outer.left - 1 || f.right > outer.right + 1)
          .map(() => `${pane.dataset.for}: figure`);
        const marks = [...pane.querySelectorAll('.crop')].flatMap(crop => {
          const box = crop.getBoundingClientRect();
          return [...crop.querySelectorAll('.mark')]
            .map(m => m.getBoundingClientRect())
            .filter(m => m.top < box.top - 1 || m.bottom > box.bottom + 1 || m.left < box.left - 1 || m.right > box.right + 1)
            .map(() => `${pane.dataset.for}: mark`);
        });
        return [...figures, ...marks];
      }),
    );
    expect(cut, path).toEqual([]);
  }
});

test('nothing runs off the side of the page', async ({ page }) => {
  const chapters = await chaptersOn(page);
  const others = await hrefs(page.locator('nav[aria-labelledby="other-ways"] a'));
  for (const path of new Set(['/', '/help/', ...chapters, ...others])) {
    await page.goto(path);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), path).toBeLessThanOrEqual(0);
  }
});

test('a source opens in the viewer, and Close goes back to the story', async ({ page }) => {
  for (const path of await chaptersOn(page)) {
    await page.goto(path);
    const link = page.locator('.scene a.source[data-zoom]').first();
    if (!(await link.count())) continue;
    await link.click();
    await expect(page.locator('#viewer')).toBeVisible();
    await expect(page.locator('#viewer-title')).toHaveText(await link.getAttribute('data-title'));
    await expect(page.locator('#viewer-image canvas').first()).toBeVisible();
    await page.locator('#viewer').getByRole('button', { name: 'Close' }).click();
    await expect(page.locator('#viewer')).toBeHidden();
    return;
  }
});

test('search finds a passage by its title', async ({ page }) => {
  const [first] = await chaptersOn(page);
  await page.goto(first);
  const scene = page.locator('.scene').first();
  const [id, title] = [await scene.getAttribute('id'), await scene.locator('h2').textContent()];
  await openMenu(page);
  await page.locator('dialog.menu').getByRole('searchbox').fill(title);
  await expect(page.locator(`.menu-results a[href="${first}#${id}"]`)).toBeVisible();
});

test('the help page lists every gap, with an email that names its passage', async ({ page }) => {
  await page.goto('/help/');
  for (const item of await page.locator('.gaps li').all()) {
    const passage = await item.locator('.links span a').textContent();
    const mail = await item.getByRole('link', { name: /Write to us/ }).getAttribute('href');
    expect(decodeURIComponent(mail)).toContain(passage);
  }
});

test('axe finds nothing wrong', async ({ page }) => {
  const chapters = await chaptersOn(page);
  const others = await hrefs(page.locator('nav[aria-labelledby="other-ways"] a'));
  for (const path of new Set(['/', '/help/', ...chapters, ...others])) {
    await page.goto(path);
    expect((await new AxeBuilder({ page }).analyze()).violations, path).toEqual([]);
  }
});

test('on a phone, the covered stage stays inert until scrolled into a scene', async ({ page }, { project }) => {
  test.skip(project.name !== 'phone', 'Phone-only behavior.');
  const [first] = await chaptersOn(page);
  await page.goto(first);
  await expect(page.locator('#stage[data-ready]')).toBeAttached();
  await expect.poll(() => page.locator('#stage').evaluate(s => s.inert)).toBe(true);
  await page.locator('.scene[data-has-show]').first().evaluate(s => s.scrollIntoView({ block: 'end' }));
  await expect.poll(() => page.locator('#stage').evaluate(s => s.inert)).toBe(false);
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('the pictures are in the story', async ({ page }) => {
    await page.goto('/');
    const first = await page.locator('nav[aria-labelledby="contents"] a').first().getAttribute('href');
    await page.goto(first);
    await expect(page.locator('.scene').first()).toBeVisible();
    for (const show of await page.locator('.show').all()) await expect(show).toBeVisible();
    await expect(page.locator('#stage')).toBeHidden();
  });
});
