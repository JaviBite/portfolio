import { test, expect } from '@playwright/test';
import data from '../lib/data.json';

const { experience, certifications } = data;

async function checkHighlights(page, locale) {
  const roles = experience.flatMap(company => company.roles);
  const descriptions = await page.locator('.role-text').evaluateAll(elements => elements.map(el => ({
    text: el.textContent,
    bold: Array.from(el.querySelectorAll('strong'), node => node.textContent),
  })));
  expect(descriptions).toHaveLength(roles.length);
  descriptions.forEach(({ text, bold }, i) => {
    const terms = (roles[i].highlights ?? []).map(term => typeof term === 'string' ? term : term[locale]);
    expect([...new Set(bold)].sort()).toEqual(terms.filter(term => text.includes(term)).sort());
  });
}

async function checkWorkplaces(page, locale) {
  const zaragoza = locale === 'es' ? 'Zaragoza, España' : 'Zaragoza, Spain';
  const madrid = locale === 'es' ? 'Madrid, España' : 'Madrid, Spain';
  const remote = locale === 'es' ? 'Remoto' : 'Remote';
  const hybrid = locale === 'es' ? 'Híbrido' : 'Hybrid';
  for (const [company, place, mode] of [
    ['Turing Challenge', madrid, remote],
    ['Multiverse Computing', zaragoza, hybrid],
    ['ETIQMEDIA', zaragoza, hybrid],
    ['Universidad de Zaragoza', zaragoza, null],
  ]) {
    const employer = page.locator('.employer').filter({ hasText: company });
    const location = employer.locator('.work-location');
    await expect(location).toHaveCount(1);
    await expect(location).toHaveText('· ' + (mode ? place + ' · ' + mode : place));
  }
  await expect(page.locator('.subrole .work-location')).toHaveCount(0);
}

for (const locale of ['es', 'en']) {
  test('CV exports in ' + locale, async ({ context, page }) => {
    const theme = locale === 'es' ? 'dark' : 'light';
    await context.addInitScript(value => localStorage.setItem('theme', value), theme);
    await context.addInitScript(lang => {
      document.cookie = 'locale=' + lang + ';path=/';
      window.print = () => { window.printRequested = true; };
    }, locale);
    await page.goto('/cv/');
    await expect(page.locator('.cv-toolbar > span')).toContainText(locale === 'es' ? 'Actualizado' : 'Updated');
    await checkWorkplaces(page, locale);
    await expect(page.locator('.role-duration').first()).toBeVisible();
    await expect(page.locator('.role-text').first()).toHaveCSS('font-size', '14px');
    await page.locator('.role-text button').first().click();
    await checkHighlights(page, locale);

    for (const mode of ['compact', 'full', 'custom']) {
      await page.locator('.export-cv button').click();
      const popup = context.waitForEvent('page');
      await page.locator('.export-options a[href*="' + mode + '"]').click();
      const pdf = await popup;
      await pdf.waitForFunction(() => window.printRequested);
      await expect(pdf.locator('html')).toHaveClass(/\blight\b/);
      await expect(pdf.locator('body')).toHaveCSS('color-scheme', 'light');
      await expect(page.locator('html')).toHaveClass(new RegExp('\\b' + theme + '\\b'));
      expect(await page.evaluate(() => localStorage.getItem('theme'))).toBe(theme);
      await pdf.emulateMedia({ media: 'print' });
      await expect(pdf.locator('.sheet').first()).toHaveCSS('background-color', 'rgb(255, 255, 255)');
      await expect(pdf.locator('main')).toHaveAttribute('lang', locale);
      await expect(pdf.locator('.employer')).toHaveCount(experience.length);
      await checkWorkplaces(pdf, locale);
      await checkHighlights(pdf, locale);
      await expect(pdf.locator('.role-duration')).toHaveCount(0);
      await expect(pdf.locator('.role-text').first()).toHaveCSS('font-size', /^13\.33/);
      for (const cert of certifications) {
        const link = pdf.locator('a[href="' + cert.url + '"]');
        await expect(link).toBeVisible();
        if (cert.issuerLogo) expect(await link.locator('img').evaluate(img => img.naturalWidth)).toBeGreaterThan(0);
        expect(await link.evaluate(el => el.getBoundingClientRect().right <= el.closest('.sheet').getBoundingClientRect().right + 1)).toBe(true);
      }
      const roles = experience.flatMap(company => company.roles);
      if (mode === 'compact') {
        for (const [index, role] of roles.entries()) {
          if (role.summary) await expect(pdf.locator('.role-text').nth(index)).toHaveText(role.summary[locale]);
        }
      } else {
        const shown = mode === 'full' ? roles : roles.slice(0, 1);
        for (const [index, role] of shown.entries()) {
          for (const point of role.description[locale].split(' - ')) {
            await expect(pdf.locator('.role-text').nth(index)).toContainText(point);
          }
        }
      }
      const bytes = await pdf.pdf({ format: 'A4', preferCSSPageSize: true });
      const count = bytes.toString('latin1').match(/\/Type\s*\/Page\b/g).length;
      expect(count).toBe(mode === 'compact' ? 1 : 2);
      expect(count).toBe(await pdf.locator('.sheet').count());
      await pdf.close();
    }
  });
}

test('CV mobile layout and floating chat', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/cv/');
  await expect(page.locator('.cv-toolbar > span')).toContainText('Actualizado');
  await expect(page.locator('.employer h3').first()).toBeInViewport();
  await expect(page.locator('.role-text').first()).toHaveCSS('font-size', '14px');
  await expect(page.locator('.work-location').first()).toHaveCSS('display', 'block');
  expect(await page.evaluate(() => document.body.scrollWidth)).toBe(390);
  const bubble = page.locator('button').filter({ hasText: 'forum' });
  await expect(bubble).toBeHidden();
  await page.locator('.employer').last().scrollIntoViewIfNeeded();
  await expect(bubble).toBeVisible();
});
