'use strict';

// Run in a new, offline browser context. The game is loaded only from a local file.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

const game = process.env.GAMEPATH
  ? path.resolve(process.env.GAMEPATH)
  : path.join(__dirname, '..', 'dist', '甲虫物语·林间杯.html');

async function pause(page) {
  await page.locator('#roomCanvas').waitFor();
  await page.click('#rate70');
  assert.ok(await page.locator('#rate70.active').isVisible());
}

function state(page) {
  return page.evaluate(() => ({
    capacity: S.cap,
    cash: S.cash,
    roster: S.list.map(b => [b.id, b.sp, b.stage, b.energy]),
  }));
}

async function roomAndSave(page) {
  await pause(page);
  const initial = await state(page);
  assert.ok(initial.roster.length > 0);
  assert.equal(await page.locator('#rack button').count(), initial.roster.length);
  assert.equal(await page.locator('#nav button').count(), 8);
  const species = await page.evaluate(() => Object.keys(SP));
  assert.ok(species.length >= 26);

  const settings = '[aria-label="设置与玩法"]';
  await page.click(settings);
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    (await page.locator('#phoneSave').count() ? page.locator('#phoneSave') : page.getByRole('button', { name: '导出存档', exact: true })).click(),
  ]);
  const data = fs.readFileSync(await download.path());
  await download.delete();
  assert.equal(JSON.parse(data).data.cap, initial.capacity);
  await page.click('#modalbody .dhead button');
  await page.click('#expand11');
  await page.click('[data-packs11="8"]');
  assert.ok(await page.locator('#payNine').isDisabled(), '余额不足时应禁用大额购买');
  await page.click('#cancelNine');
  assert.deepEqual(await state(page), initial);

  // Only the throwaway save gets enough money to exceed the original 32-slot ceiling.
  await page.evaluate(() => { S.cash = 5000; render(); });
  for (const packs of [8, 1]) {
    await page.click('#expand11');
    await page.click('[data-packs11="' + packs + '"]');
    await page.click('#payNine');
  }
  const expected = { ...initial, capacity: initial.capacity + 36, cash: 500 };
  assert.deepEqual(await state(page), expected);
  await page.reload();
  await pause(page);
  assert.deepEqual(await state(page), expected, '重载后容量、虫币或个体数据发生变化');
  await page.click(settings);
  await page.setInputFiles('#upload', { name: 'backup.json', mimeType: 'application/json', buffer: data });
  await page.getByRole('button', { name: '确认导入', exact: true }).click();
  assert.deepEqual(await state(page), initial);
  console.log('PASS  饲育室、扩建、自动保存、JSON 导出与导入');
  return { initial, species };
}

async function comparison(page) {
  await page.click('.zone7');
  await page.click('#showPair11');
  await page.selectOption('#pairSp110', 'herc');
  await page.selectOption('#pairSp111', 'giraffe');
  await page.click('[data-pair11="1"]');
  const first = Number(await page.inputValue('#pairTime11'));
  assert.notEqual(await page.textContent('#note110'), await page.textContent('#note111'));
  await page.click('[data-pair11="4"]');
  assert.ok(Number(await page.inputValue('#pairTime11')) > first);
  const panes = page.locator('.molter11 canvas');
  assert.equal(await panes.count(), 2);
  assert.ok(await panes.evaluateAll(([a, b]) => a.toDataURL() !== b.toDataURL()), '左右羽化图像应不同');
  await page.setViewportSize({ width: 360, height: 800 });
  assert.ok(await page.locator('.pair11').evaluate(el => el.scrollWidth <= el.clientWidth + 2));
  await page.click('#pairBack11');
  await page.click('#modalbody .dhead button');
  await page.setViewportSize({ width: 1366, height: 900 });
  console.log('PASS  羽化对比、阶段切换及窄屏布局');
}

async function demonstration(page, species) {
  await page.click('#nav-trophy');
  await page.click('.moveIntro11 button');
  assert.equal(await page.locator('#seeSp11 option').count(), species.length);
  await page.selectOption('#seeSp11', 'frog');
  const changed = await page.locator('#seeScrub11').evaluate(bar => {
    const frame = time => {
      bar.value = time;
      bar.dispatchEvent(new Event('input'));
      return document.querySelector('#seeCanvas11').toDataURL();
    };
    return frame(0) !== frame(408);
  });
  assert.ok(changed, '拖动进度后招式画面应改变');
  const sex = await page.textContent('#sexSp11');
  await page.click('#sexSp11');
  assert.notEqual(await page.textContent('#sexSp11'), sex);
  await page.getByRole('button', { name: '练习操作', exact: true }).click();
  console.log('PASS  招式观摩、切换品种和雌雄、暂停与拖动');
}

async function training(page) {
  const modes = ['双重交锋', '封堵退路', '闪身反制', '挑角翻身', '爆发连打'];
  const tabs = page.locator('.practiceGames button');
  assert.equal(await tabs.count(), modes.length);
  for (const [i, title] of modes.entries()) {
    await tabs.nth(i).click();
    assert.ok((await page.textContent('.quick .qIntro strong')).includes(title));
    if (i === 0) {
      await page.keyboard.press('Space', { delay: 200 });
      await page.keyboard.press('Space');
    } else if (i === 1) {
      await page.keyboard.press('ArrowLeft', { delay: 120 });
      await page.keyboard.press('ArrowRight');
    } else if (i === 2) {
      for (const key of ['ArrowLeft', 'ArrowUp', 'ArrowRight']) {
        await page.keyboard.press(key, { delay: 100 });
      }
    } else if (i === 3) {
      await page.click('#flickBoard');
      await page.click('#flickLaunch');
    } else {
      await page.keyboard.down('f');
      await page.keyboard.down('f');
      await page.keyboard.up('f');
      assert.equal(parseInt(await page.textContent('#pushCount11'), 10), 1, '按住不应连发');
      for (let j = 0; j < 13; j++) await page.keyboard.press(j % 2 ? 'f' : 'j');
    }
    // Timing and random targets vary. Validate the result format and score bounds.
    const result = page.locator('#practiceResult').filter({ hasText: '得分' });
    await result.waitFor();
    const message = await result.textContent();
    const match = message.match(/得分\s*(\d+)\s*\/\s*18/);
    assert.ok(match && Number(match[1]) <= 18, message);
    if (i === 3) assert.match(message, /方向.*力度/);
    if (i === 4) assert.match(message, /18\s*\/\s*18.*14 击.*2 格/);
    console.log('PASS  ' + title);
  }
}

async function main() {
  assert.ok(fs.existsSync(game), '找不到游戏 HTML，请先构建或设置 GAMEPATH');
  const browser = await chromium.launch({
    headless: true,
    executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined,
  });
  try {
    const context = await browser.newContext({
      viewport: { width: 1366, height: 900 },
      offline: true,
      acceptDownloads: true,
    });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.setDefaultTimeout(10000);
    page.setDefaultNavigationTimeout(60000);
    await page.goto(pathToFileURL(game).href);
    const { initial, species } = await roomAndSave(page);
    await comparison(page);
    await demonstration(page, species);
    await training(page);
    assert.deepEqual(await state(page), initial, '观摩与训练应保持容量、虫币和甲虫状态');
    assert.deepEqual(errors, [], '页面脚本抛出了未捕获的异常');
    console.log('PASS  所有检查完成');
  } finally {
    await browser.close();
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
