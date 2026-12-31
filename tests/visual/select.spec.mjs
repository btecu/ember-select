import { argosScreenshot } from '@argos-ci/playwright';
import { expect, test } from '@playwright/test';

const example = (page, title) =>
  page.locator('section', { has: page.getByRole('heading', { name: title, exact: true }) }).locator('.ember-select');

const option = (select, label) => select.locator('.es-options').getByText(label, { exact: true });

const screenshot = (page, name, options) => argosScreenshot(page, name, { fullPage: false, ...options });

test.beforeEach(async ({ page }) => {
  let heading = page.getByRole('heading', { name: 'ember-select' });

  await page.goto('/');
  await expect(heading).toBeVisible();
});

test('closed', async ({ page }) => {
  await screenshot(page, 'closed');
});

test.describe('single', () => {
  test('focused', async ({ page }) => {
    let select = example(page, 'Single');
    let input = select.locator('input');

    await input.focus();

    await expect(select).toHaveClass(/es-focus/);
    await screenshot(page, 'single-focused');
  });

  test('open', async ({ page }) => {
    let select = example(page, 'Single');
    let arrow = select.locator('.es-arrow-zone');
    let options = select.locator('.es-option');

    await arrow.click();

    await expect(options).toHaveCount(8);
    await screenshot(page, 'single-open');
  });

  test('searching', async ({ page }) => {
    let select = example(page, 'Single');
    let input = select.locator('input');
    let highlight = select.locator('.es-highlight');

    await input.fill('ro');
    await page.keyboard.press('ArrowDown');

    await expect(highlight).toHaveText('Rojo');
    await screenshot(page, 'single-searching');
  });

  test('nothing matches', async ({ page }) => {
    let select = example(page, 'Single');
    let input = select.locator('input');
    let dropdown = select.locator('.es-options');

    await input.fill('zzz');

    await expect(dropdown).toBeHidden();
    await screenshot(page, 'single-nothing-matches');
  });

  test('last option', async ({ page }) => {
    let select = example(page, 'Single');
    let arrow = select.locator('.es-arrow-zone');
    let highlight = select.locator('.es-highlight');

    await arrow.click();
    await page.keyboard.press('ArrowUp');

    await expect(highlight).toHaveText('Verde');
    await screenshot(page, 'single-last-option');
  });

  test('closed after selecting', async ({ page }) => {
    let select = example(page, 'Single');
    let arrow = select.locator('.es-arrow-zone');
    let input = select.locator('input');
    let dropdown = select.locator('.es-options');
    let rosa = option(select, 'Rosa');

    await arrow.click();
    await rosa.click();

    await expect(input).toHaveValue('Rosa');
    await expect(dropdown).toHaveCount(0);
    await screenshot(page, 'single-selected');
  });

  test('hovering the clear button', async ({ page }) => {
    let select = example(page, 'Single');
    let clear = select.locator('.es-clear-zone');

    await clear.hover();

    await screenshot(page, 'single-clear-hover', { disableHover: false });
  });
});

test.describe('objects', () => {
  test('hovering an option', async ({ page }) => {
    let select = example(page, 'Objects');
    let arrow = select.locator('.es-arrow-zone');
    let highlight = select.locator('.es-highlight');
    let citroen = option(select, 'Citroën');

    await arrow.click();
    await citroen.hover();

    await expect(highlight).toHaveText('Citroën');
    await screenshot(page, 'objects-option-hover');
  });
});

test.describe('multiple', () => {
  test('open', async ({ page }) => {
    let select = example(page, 'Multiple');
    let input = select.locator('input');
    let options = select.locator('.es-option');
    let highlight = select.locator('.es-highlight');

    await input.click();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');

    await expect(options).toHaveCount(6);
    await expect(highlight).toHaveText('Amarillo');
    await screenshot(page, 'multiple-open');
  });

  test('searching', async ({ page }) => {
    let select = example(page, 'Multiple');
    let input = select.locator('input');
    let options = select.locator('.es-option');

    await input.fill('a');

    await expect(options).toHaveText(['Amarillo', 'Blanco', 'Naranja', 'Rosa']);
    await screenshot(page, 'multiple-searching');
  });

  test('selections on two lines', async ({ page }) => {
    let select = example(page, 'Multiple');
    let input = select.locator('input');
    let selections = select.locator('.es-selections > span');

    await input.click();
    await page.keyboard.press('ArrowDown');

    for (let label of ['Amarillo', 'Blanco', 'Naranja']) {
      let color = option(select, label);

      await color.click();
    }

    await expect(selections).toHaveCount(5);
    await screenshot(page, 'multiple-two-lines');
  });

  test('hovering a selection', async ({ page }) => {
    let select = example(page, 'Multiple');
    let selection = select.locator('.es-selections > span').first();

    await selection.hover();

    await screenshot(page, 'multiple-selection-hover', { disableHover: false });
  });

  test('after removing a selection', async ({ page }) => {
    let select = example(page, 'Multiple');
    let selections = select.locator('.es-selections > span');
    let selection = selections.first();

    await selection.click();

    await expect(selections).toHaveText(['Verde ×']);
    await screenshot(page, 'multiple-removed');
  });
});

test.describe('groups', () => {
  test('moving through the options', async ({ page }) => {
    let select = example(page, 'Groups');
    let arrow = select.locator('.es-arrow-zone');
    let highlight = select.locator('.es-highlight');

    await arrow.click();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');

    await expect(highlight).toHaveText('Orange');
    await screenshot(page, 'groups-highlight');
  });

  test('searching', async ({ page }) => {
    let select = example(page, 'Groups');
    let input = select.locator('input');
    let groups = select.locator('.es-group');
    let options = select.locator('.es-option');

    await input.fill('on');

    await expect(groups).toHaveText(['Fruit', 'Vegetable']);
    await expect(options).toHaveText(['Lemon', 'Onion']);
    await screenshot(page, 'groups-searching');
  });

  test('closed after selecting', async ({ page }) => {
    let select = example(page, 'Groups');
    let arrow = select.locator('.es-arrow-zone');
    let input = select.locator('input');
    let garlic = option(select, 'Garlic');

    await arrow.click();
    await garlic.click();

    await expect(input).toHaveValue('Garlic');
    await screenshot(page, 'groups-selected');
  });
});

test.describe('free text', () => {
  test('typing', async ({ page }) => {
    let select = example(page, 'Free text');
    let input = select.locator('input');
    let options = select.locator('.es-option');
    let highlight = select.locator('.es-highlight');

    await input.fill('mar');

    await expect(options).toHaveText(['Amarillo']);
    await expect(highlight).toHaveCount(0);
    await screenshot(page, 'free-text-typing');
  });

  test('keeping what was typed', async ({ page }) => {
    let select = example(page, 'Free text');
    let input = select.locator('input');

    await input.fill('Fucsia');
    await page.keyboard.press('Tab');

    await expect(input).toHaveValue('Fucsia');
    await expect(select).not.toHaveClass(/es-focus/);
    await screenshot(page, 'free-text-kept');
  });
});

test.describe('required', () => {
  test('typing', async ({ page }) => {
    let select = example(page, 'Required');
    let input = select.locator('input');
    let clear = select.locator('.es-clear-zone');

    await input.fill('a');

    await expect(clear).toBeVisible();
    await screenshot(page, 'required-typing');
  });
});

test.describe('not searchable', () => {
  test('open', async ({ page }) => {
    let select = example(page, 'Not searchable');
    let control = select.locator('.es-control');
    let options = select.locator('.es-option');

    await control.click();

    await expect(options).toHaveCount(8);
    await screenshot(page, 'not-searchable-open');
  });
});

test.describe('disabled', () => {
  test('enabled again', async ({ page }) => {
    let select = example(page, 'Disabled');
    let button = page.getByRole('button', { name: 'Enable' });

    await button.click();

    await expect(select).not.toHaveClass(/es-disabled/);
    await screenshot(page, 'disabled-enabled');
  });
});

test.describe('position', () => {
  test('inside a parent that clips', async ({ page }) => {
    let select = example(page, 'Inside a parent that clips');
    let arrow = select.locator('.es-arrow-zone');
    let options = select.locator('.es-option');

    await arrow.click();

    await expect(options).toHaveCount(8);
    await screenshot(page, 'position-clipping-parent');
  });

  test('no room below', async ({ page }) => {
    let select = example(page, 'Free text');
    let input = select.locator('input');
    let control = select.locator('.es-control');
    let dropdown = select.locator('.es-options');
    let { y, height } = await select.boundingBox();

    await page.setViewportSize({ width: 500, height: Math.round(y + height + 10) });
    await input.fill('a');

    let controlBox = await control.boundingBox();
    let dropdownBox = await dropdown.boundingBox();

    expect(dropdownBox.y + dropdownBox.height).toBeLessThanOrEqual(controlBox.y + 2);
    await screenshot(page, 'position-above');
  });
});

test.describe('without anchor positioning', () => {
  test.skip(({ browserName }) => browserName !== 'chromium', 'The fallback layout is the same in every browser');

  test.beforeEach(async ({ page }) => {
    await page.evaluate(() => {
      for (let sheet of document.styleSheets) {
        for (let index = sheet.cssRules.length - 1; index >= 0; index--) {
          if (sheet.cssRules[index] instanceof CSSSupportsRule) {
            sheet.deleteRule(index);
          }
        }
      }
    });
  });

  test('open', async ({ page }) => {
    let select = example(page, 'Objects');
    let arrow = select.locator('.es-arrow-zone');
    let dropdown = select.locator('.es-options');
    let citroen = option(select, 'Citroën');

    await arrow.click();
    await citroen.hover();

    await expect(dropdown).toHaveCSS('position', 'absolute');
    await screenshot(page, 'fallback-open');
  });

  test('nothing matches', async ({ page }) => {
    let select = example(page, 'Single');
    let input = select.locator('input');
    let dropdown = select.locator('.es-options');

    await input.fill('zzz');

    await expect(dropdown).toBeHidden();
    await screenshot(page, 'fallback-nothing-matches');
  });
});
