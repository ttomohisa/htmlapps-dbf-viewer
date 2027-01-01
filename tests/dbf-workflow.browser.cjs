'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { japaneseDbf, dbaseIVMemo } = require('./dbf-fixtures.cjs');

async function checkWorkflow(page) {
  const file = (name, buffer) => ({name, buffer, mimeType: 'application/octet-stream'});
  const otherName = 'Other-$&-' + 'a'.repeat(60) + '.dbf';
  await page.locator('#fileInput').setInputFiles([
    file('People.dbf', japaneseDbf()), file('People.dbt', dbaseIVMemo()), file(otherName, japaneseDbf())
  ]);
  await page.waitForFunction(() => !document.querySelector('#fileInput').files.length);
  const encoding = page.locator('#encodingSelect');
  assert.equal(await encoding.inputValue(), 'auto');
  for (const mode of ['auto', 'windows-1252', 'shift_jis', 'auto']) {
    await encoding.selectOption(mode);
    await page.locator('#downloadCsvButton:enabled').waitFor();
    const name = await page.locator('.field-name').first().textContent();
    assert.equal(name === '氏名', mode !== 'windows-1252');
    assert.equal(await page.locator('.sort-button').first().textContent(), name);
    await page.locator('#columnsButton').click();
    assert.equal(await page.locator('.column-option span').first().textContent(), name + ' · C');
    await page.keyboard.press('Escape');
    await page.locator('.cell-button').first().click();
    assert.equal(await page.locator('#cellField').textContent(), name);
    if (mode !== 'windows-1252') assert.equal(await page.locator('#cellValue').textContent(), '山田太郎');
    await page.keyboard.press('Escape');
  }

  await page.locator('#columnsButton').click();
  const boxes = page.locator('#columnsList input');
  await boxes.first().uncheck();
  await boxes.last().uncheck();
  assert.ok(await page.locator('#applyColumnsButton').isDisabled());
  assert.match(await page.locator('#columnError').innerText(), /1つ以上/);
  await page.locator('#showAllColumnsButton').click();
  assert.equal(await page.locator('#columnError').textContent(), '');
  await page.locator('#applyColumnsButton').click();
  await page.locator('#outputFilename').fill('people-01');
  const [download] = await Promise.all([
    page.waitForEvent('download'), page.locator('#downloadCsvButton').click()
  ]);
  assert.equal(download.suggestedFilename(), 'people-01.csv');
  assert.equal(await fs.readFile(await download.path(), 'utf8'), '\uFEFF氏名,NOTE\r\n山田太郎,Hello dBASE IV memo');

  await page.setViewportSize({width: 621, height: 568});
  assert.ok(await page.locator('#closeFileButton').isHidden());
  await page.locator('.file-tab-name').first().focus();
  await page.keyboard.press('Tab');
  assert.ok(await page.locator('.file-tab-close').first().evaluate(el => el === document.activeElement));

  await page.setViewportSize({width: 620, height: 568});
  const select = page.locator('#fileSelect'), close = page.locator('#closeFileButton');
  assert.ok(await close.isVisible());
  await select.selectOption({label: otherName});
  await page.locator('#languageButton').click();
  assert.equal(await close.getAttribute('aria-label'), 'Close ' + otherName);
  await page.locator('#languageButton').click();
  assert.equal(await close.getAttribute('aria-label'), otherName + ' を閉じる');
  await page.setViewportSize({width: 390, height: 844});
  assert.ok(await page.locator('#activeFileSubtitle').evaluate(el => el.scrollWidth <= el.clientWidth));
  await select.focus();
  await page.keyboard.press('Tab');
  assert.ok(await close.evaluate(el => el === document.activeElement));
  await page.keyboard.press('Enter');
  assert.ok(await select.evaluate(el => el === document.activeElement));
  assert.equal(await select.locator('option:checked').textContent(), 'People.dbf');
  assert.equal(await close.getAttribute('aria-label'), 'People.dbf を閉じる');
  await page.setViewportSize({width: 320, height: 568});
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await close.tap();
  assert.ok(await page.locator('#chooseButton').evaluate(el => el === document.activeElement));
  assert.ok(await page.locator('#mobileBottomBar').isHidden());
}

module.exports = async function checkDbfWorkflow(browser) {
  for (const file of ['src/index.template.html', 'dist/index.html', 'dbf-viewer.html', 'dist/index.self-extract.html']) {
    const page = await browser.newPage({locale: 'ja-JP', hasTouch: true, offline: true, reducedMotion: 'reduce'});
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
    page.on('request', request => { if (/^https?:/.test(request.url())) errors.push(request.url()); });
    try {
      // Supply only the three build placeholders when exercising the unbuilt source.
      if (file.startsWith('src/')) await page.addInitScript(config => {
        window.__APP_CONFIG_JSON__ = config;
        window.__BUILD_MANIFEST_JSON__ = {};
        window.__EMBEDDED_ASSET_BUNDLE_JSON__ = {};
      }, require('../app.config.json'));
      await page.goto(pathToFileURL(path.resolve(__dirname, '..', file)).href);
      await checkWorkflow(page);
      assert.deepEqual(errors, []);
      console.log('PASS offline DBF workflow ' + file);
    } finally {
      await page.close();
    }
  }
};
