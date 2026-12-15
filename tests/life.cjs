'use strict';
// Optional V11_GAME, V12_GAME, V13_GAME, V14_GAME, V15_GAME, V16_GAME, V17_GAME and V18_GAME exercise each older page's own export path.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');
const game = process.env.GAMEPATH || path.join(__dirname, '..', 'dist', '甲虫物语·林间杯.html');
const settings = '[aria-label="设置与玩法"]';
const errors = [];

async function enter(browser, filename) {
  assert.ok(fs.existsSync(filename), '找不到游戏文件 ' + filename);
  const p = await browser.newPage({
    viewport: { width: 1366, height: 920 }, hasTouch: true, offline: true,
    acceptDownloads: true, reducedMotion: 'no-preference',
  });
  p.setDefaultTimeout(12000);
  p.setDefaultNavigationTimeout(60000);
  p.on('pageerror', e => errors.push(e.message));
  await p.goto(pathToFileURL(path.resolve(filename)).href);
  await pause(p);
  return p;
}
async function pause(p) {
  await p.click('#rate70');
  await p.waitForSelector('#rate70.active');
}
async function downloadSave(old) {
  await old.click(settings);
  const [download] = await Promise.all([
    old.waitForEvent('download'),
    old.getByRole('button', { name: '导出存档', exact: true }).first().click(),
  ]);
  const buffer = fs.readFileSync(await download.path());
  await download.delete();
  await old.close();
  return buffer;
}
async function oldSave(browser) {
  const buffer = await downloadSave(await enter(browser, process.env.V11_GAME));
  assert.ok(JSON.parse(buffer).data.list.every(b => !b.habits12), 'V11_GAME 应指向旧版');
  return buffer;
}
const identity = b => [b.id, b.name, b.sp, b.quirk, b.stage, b.food, b.energy];
async function importSave(p, buffer, name) {
  await p.click(settings);
  await p.setInputFiles('#upload', { name, mimeType: 'application/json', buffer });
  await p.getByRole('button', { name: '确认导入', exact: true }).click();
  await pause(p);
}
async function migration(p, buffer) {
  const data = JSON.parse(buffer).data;
  await importSave(p, buffer, 'old.json');
  const list = await p.evaluate(() => S.list);
  assert.deepEqual(list.map(identity), data.list.map(identity));
  assert.ok(list.every(b => b.habits12 && b.observed12 && Array.isArray(b.memories12)));
  console.log('PASS  从 v11 页面导出并导入，保留原有个体、性格及照料状态');
}
async function model(p) {
  const check = await p.evaluate(() => {
    const b = get(1);
    const test = { ...b, quirk: '<invalid>', habits12: { days: -9, fed: 1e30, bad: '!' } };
    habits12.ensure(test);
    const probe = { ...b, hum: 70, energy: 98, food: 85 };
    const quiet = habits12.react({ ...probe, quirk: '胆小' }, 'shade');
    const bold = habits12.react({ ...probe, quirk: '好斗' }, 'shade');
    const hungry = habits12.react({ ...probe, food: 0 }, 'scent');
    const first = habits12.choose(probe, 4);
    const second = habits12.choose(JSON.parse(JSON.stringify(probe)), 4);
    return [new Set(characters).size, characters.includes(test.quirk), test.habits12.days,
      test.habits12.fed, 'bad' in test.habits12, quiet.stance, bold.stance, hungry.stance, first, second];
  });
  assert.ok(check[0] >= 10);
  assert.deepEqual(check.slice(1, 8), [true, 0, 0, false, 'rest', 'alert', 'sniff']);
  assert.deepEqual(check[8], check[9]);
  console.log('PASS  性格差异、异常字段清洗、缺食反馈、行为选择可重现');
}
const resources = p => p.evaluate(() => [S.time, S.cash, ...S.list.map(b => [b.id,b.food,b.hum,b.energy,b.age,b.quirk])]);
const marks = p => p.evaluate(() => {
  const b = get(1);
  return [b.observed12, b.memories12.filter(r => r.title.startsWith('首次观察')), habits12.describe(b)];
});
async function layout(p, selectors) {
  const overflow = await p.evaluate(s => [document.documentElement, ...document.querySelectorAll(s)]
    .filter(el => el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 2)
    .map(el => [el.tagName, el.className, el.scrollWidth, el.clientWidth]), selectors);
  assert.deepEqual(overflow, [], '发现横向溢出');
}
async function observe(p) {
  const before = await resources(p);
  await p.click('.hit7[data-no="1"]');
  for (const width of [1366, 390, 320]) {
    await p.setViewportSize({ width, height: 844 });
    await p.waitForSelector('#mark12');
    await layout(p, '.deck,.observePane12,.watchControls12,.stamps12,.watchLabel12,.lifePane13');
  }
  for (const cue of ['air','shade','scent']) {
    await p.tap('#cue12-' + cue);
    await p.waitForSelector('#cue12-' + cue + '.pressed12');
    assert.equal(await p.evaluate(() => living12.current(cur()).cue.type), cue);
  }
  // Synchronous local animation steps avoid depending on the host frame rate.
  const sequence = await p.evaluate(() => {
    const b = cur(), start = seconds();
    const poses = [];
    for (let n = 0; n < 300; n++) {
      const pose = living12.sample(b, start + n / 20);
      if (!Number.isFinite(pose.x + pose.y + pose.ang)) throw Error('运动坐标无效');
      if (poses.at(-1) !== pose.stance) poses.push(pose.stance);
      if (pose.stance === 'eat') {
        observation12.sync(b,pose);
        document.getElementById('mark12').click();
        document.getElementById('mark12').click();
        return { poses, x: pose.x, cue: pose.cue?.type };
      }
    }
    return { poses };
  });
  assert.equal(sequence.cue, 'scent', JSON.stringify(sequence));
  assert.ok(sequence.x > 220, '取食应发生在食碟旁');
  await p.waitForSelector('.fieldNotes12');
  await layout(p, '.fieldNotes12,.notesItems12');
  const recorded = await marks(p);
  assert.deepEqual(recorded[0], { eat: before[0] });
  assert.equal(recorded[1].length, 1, '重复点击不能增加记录');
  await p.locator('.fieldNotes12').getByRole('button', { name:'生命履历' }).click();
  await p.waitForSelector('.mbBook12');
  assert.match(await p.innerText('.mbBook12'), /首次观察.*取食/);
  assert.deepEqual(await resources(p), before, '暂停时观察不能推进模拟或消耗资源');
  await p.reload();
  await pause(p);
  assert.deepEqual(await marks(p), recorded);
  assert.deepEqual(await resources(p), before);
  await layout(p, '#roomStage');
  console.log('PASS  窄屏触控、三种刺激、逐步到达食碟、记录幂等、履历与存档回读');
}
// A genuine v12 export must retain pre-existing discoveries and personal notes.
async function fromV12(browser) {
  const old = await enter(browser, process.env.V12_GAME);
  await old.click('.hit7[data-no="1"]');
  await old.click('#mark12');
  await old.evaluate(() => {
    const b=get(1);
    if (b.bond13 || !Object.keys(b.observed12).length) throw Error('V12_GAME 应指向 v12');
    memories12.record(b,'note','试验迁移前留下的一则手记',{title:'静观'});
    save();
  });
  const buffer=await downloadSave(old);
  const data=JSON.parse(buffer).data,first=data.list.find(b=>b.id===1);
  assert.ok(first.memories12.some(e=>e.text.includes('试验迁移')));
  const p=await enter(browser,game);
  await importSave(p,buffer,'v12.json');
  await p.reload();await pause(p);
  const list=await p.evaluate(()=>S.list);
  assert.deepEqual(list.map(identity),data.list.map(identity));
  const b=list.find(x=>x.id===1);
  for(const prop of ['observed12','habits12','memories12'])assert.deepEqual(b[prop],first[prop]);
  assert.ok(list.every(b=>b.bond13.days===0&&b.family13&&b.genes.veil13&&Object.keys(b.eco13).length===0));
  await p.close();
  console.log('PASS  v12 已有观察、手记、习惯与存档重载');
}
// Generate a genuine v13 clutch and progress through the old controls. Use the
// downloaded data as the reference because each egg's inheritance is random.
async function familySave(browser, version) {
  const old = await enter(browser, process.env['V'+version+'_GAME']);
  const key = 'v'+version;
  const oldVersion = await old.evaluate(() => typeof patina19 !== 'undefined' ? 19 : typeof proportion18 !== 'undefined' ? 18 : typeof lucanid17 !== 'undefined' ? 17 : typeof contact16 !== 'undefined' ? 16 : typeof sumo15 !== 'undefined' ? 15 :
    typeof vivarium14 !== 'undefined' ? 14 : typeof ecology13 !== 'undefined' ? 13 : 0);
  assert.equal(oldVersion,version,'网页版本应为 '+key);
  await old.click('.hit7[data-no="1"]');
  // Select the route before animation advances, independent of the first random route.
  await old.evaluate(() => {
    if(typeof vivarium14==='undefined')document.getElementById('ecology13Entry').click();
    else ecology13.open(1);
    document.querySelector('[data-route="climb"]').click();
  });
  await old.click('#ecoRecord13:enabled');
  await old.locator('.ecoLinks13').getByRole('button', { name: '家族图谱' }).click();
  await old.click('[data-goal13="4"]');
  await old.click('[data-mate13="4"]');
  await old.getByRole('button', { name: /配对开产房/ }).click();
  await old.evaluate(() => closeBox());
  const buffer = await downloadSave(old);
  const data = JSON.parse(buffer).data;
  const first = data.list.find(b => b.id === 1);
  assert.equal(first.eco13.climb, data.time);
  assert.ok(first.bond13.days > 0 && first.bond13.history.some(e => e.type === 'eco'));
  assert.ok(first.memories12.some(e => e.title.startsWith('栖地观察')));
  assert.ok(first.memories12.some(e => e.title.startsWith('相伴')));
  assert.equal(data.familyGoals13.rain.goal, 4);
  const kids = data.list.filter(b => b.parents.includes(1) && b.parents.includes(4));
  assert.ok(kids.length >= 2 && kids.every(b => b.genes.veil13 && b.family13), '旧版应已留下真实子代');
  const snapshot = s => ({
    goals: s.familyGoals13,
    beetles: s.list.map(b => ({
      identity: identity(b), eco: b.eco13, bond: b.bond13, memories: b.memories12,
      parents: b.parents, generation: b.gen, markings: b.genes.veil13, family: b.family13,
    })),
  });
  const p = await enter(browser, game);
  await importSave(p, buffer, key+'.json');
  const read = async () => snapshot(await p.evaluate(() => ({ list: S.list, familyGoals13: S.familyGoals13 })));
  assert.deepEqual(await read(), snapshot(data), key+' 导入后资料发生变化');
  await p.reload();
  await pause(p);
  assert.deepEqual(await read(), snapshot(data), key+' 存档重载后资料发生变化');
  await p.close();
  console.log('PASS  '+key+' 生态观察、相处记忆、培育目标和子代家系导入与重载');
}
async function main() {
  const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined });
  try {
    for(const v of [18,17,16,15,14,13])if(process.env['V'+v+'_GAME'])await familySave(browser,v);
    if (process.env.V12_GAME) await fromV12(browser);
    const old = process.env.V11_GAME ? await oldSave(browser) : null;
    const p = await enter(browser, game);
    if (old) await migration(p, old);
    await model(p);
    await observe(p);
    assert.deepEqual(errors, []);
  } finally { await browser.close(); }
}
main().catch(e => { console.error(e); process.exitCode = 1; });
