/**
 * 문서 사이트 스모크 검사 — `pnpm --filter @tenseigo/design smoke` (기본 http://localhost:5190).
 *   빌드본에 대고 돌린다: `vite build && vite preview` (preview 기본 5191) 를 띄우고 SMOKE_URL 로 가리킨다.
 *   개발 서버(vite)는 페이지마다 모듈 수백 개를 따로 실어, 페이지를 연달아 열면 탭이 가끔 통째로 멈춘다(어느 페이지든 — 2026-11-23 확인).
 *   SMOKE_URL 이 개발 서버면(/@vite/client 가 응답) 맨 위에 경고를 찍는다.
 *   - 콘솔 오류 0, 사이드바가 모든 페이지를 나열
 *   - 위 막대의 계절·밀도·동작 줄이기·테마 토글이 실제로 <html> 과 색·글자를 바꿈
 *   - 1440 · 1024 · 768 · 390 에서 가로 넘침 없음 (모든 페이지), 320(가장 좁은 폰)에서도 없음 (백오피스 페이지만 빼고 — 데스크톱 화면)
 *     320 에서는 미리보기 상자([data-preview]) 안에서 상자 밖으로 나간 요소·글자도 없음 (상자가 overflow-hidden 이라 문서 넘침으로는 안 보인다),
 *     DatePicker 달력이 여는 첫 프레임부터 화면 안 [8, 312]
 *   - 누르는 동안 미리보기 안 요소의 레이아웃 상자가 0.5px 넘게 움직이지 않음 (모든 페이지의 버튼)
 *   - 대화창·옆 시트 안의 Select·Combobox·DatePicker·Menu 가 겹침 위에 떠서 눌림 (밝게·어둡게)
 *   - 대화: ChatThread 앞쪽 불러오기(보던 자리 ±1px · 한 번만 · 「새 메시지 보기」 없음 · 칸이 줄어도 맨 아래), ChatComposer 는 답 뒤 칸으로 포커스를 돌리되 남의 포커스는 빼앗지 않음 (Chromium · WebKit)
 *   - 후리가나 규칙 (Chromium · WebKit)
 * 옵션: SMOKE_URL, SMOKE_SHOTS=<스크린샷 폴더>, SMOKE_ONLY=<경로 일부> (특정 페이지만)
 */
import { readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium, webkit, type Browser, type Page } from 'playwright-core';

const BASE = process.env.SMOKE_URL ?? 'http://localhost:5190';
const SHOTS = process.env.SMOKE_SHOTS;
const ONLY = process.env.SMOKE_ONLY;
const failures: string[] = [];

// 개발 서버면 경고만 하고 계속한다. 빌드본(vite preview)도 없는 주소에 index.html 을 200 으로 주므로 JS 로 답하는지까지 본다
const devServer = await fetch(new URL('/@vite/client', BASE)).then((r) => r.ok && /javascript/.test(r.headers.get('content-type') ?? ''), () => false);
if (devServer) console.log(`⚠ ${BASE} 는 개발 서버입니다. 페이지를 연달아 열면 탭이 멈춰 시간 초과가 날 수 있으니 \`vite build && vite preview\` 에 대고 돌리세요.`);
const fail = (m: string) => {
  failures.push(m);
  console.log(`  ✗ ${m}`);
};
const ok = (m: string) => console.log(`  ✓ ${m}`);

const pagesDir = new URL('../src/pages/', import.meta.url).pathname;
const pagePaths: string[] = [];
for (const d of await readdir(pagesDir, { withFileTypes: true })) {
  if (!d.isDirectory()) continue;
  for (const f of await readdir(join(pagesDir, d.name))) {
    const m = /^(.+)\.page\.tsx$/.exec(f);
    if (m) pagePaths.push(`/${d.name}/${m[1]!.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()}`);
  }
}
const targets = ONLY ? pagePaths.filter((p) => p.includes(ONLY)) : pagePaths;

async function open(browser: Browser, width = 1440, height = 900, mode?: Record<string, unknown>) {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: SHOTS ? 2 : 1 });
  if (mode) await ctx.addInitScript((m) => localStorage.setItem('tenseigo.theme', JSON.stringify(m)), mode);
  const page = await ctx.newPage();
  const errors: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(e.message));
  return { page, errors, close: () => ctx.close() };
}

async function go(page: Page, path: string) {
  // 다른 사람이 같은 개발 서버에서 파일을 고치면 Vite 가 전체를 다시 불러올 수 있다 — 한 번 더 시도한다
  for (let attempt = 0; ; attempt++) {
    try {
      await page.goto(BASE + path);
      await page.waitForSelector('main#main');
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(150);
      return;
    } catch (e) {
      if (attempt >= 2 || !/destroyed|navigat/i.test((e as Error).message)) {
        // 어느 페이지·폭에서 멈췄는지 남긴다 — 스택만으로는 반복문 안의 어느 페이지인지 알 수 없다
        const v = page.viewportSize();
        throw new Error(`go(${path}) 실패 — 폭 ${v?.width}×${v?.height}, 시도 ${attempt + 1}, 지금 주소 ${page.url()}: ${(e as Error).message.split('\n')[0]}`, { cause: e });
      }
    }
  }
}

const shot = async (page: Page, name: string, fullPage = false) => {
  if (SHOTS) await page.screenshot({ path: join(SHOTS, `site-${name}.png`), fullPage });
};

const html = (page: Page, attr: string) => page.evaluate((a) => document.documentElement.getAttribute(a), attr);
const cssVar = (page: Page, v: string) => page.evaluate((x) => getComputedStyle(document.documentElement).getPropertyValue(x).trim(), v);

// ───── Chromium (설치된 Chrome) ─────
const chrome = await chromium.launch({ channel: 'chrome' });

console.log('▸ 내비게이션 · 콘솔');
{
  const { page, errors, close } = await open(chrome, 1440, 900, { theme: 'light', season: 'spring', density: 'app', reducedMotion: false });
  await go(page, '/');
  const links = await page.locator('aside nav a[href]').evaluateAll((as) => as.map((a) => a.getAttribute('href')));
  const missing = pagePaths.filter((p) => !links.includes(p));
  if (missing.length) fail(`사이드바에 없는 페이지: ${missing.join(', ')}`);
  else ok(`사이드바가 페이지 ${pagePaths.length}개를 모두 나열`);
  await page.fill('aside input[type=search]', 'toast');
  const found = await page.locator('aside nav ul a').count();
  if (found < 1) fail('검색이 Toast 를 찾지 못함');
  else ok(`검색 "toast" → ${found}개`);
  await page.fill('aside input[type=search]', '');
  await shot(page, 'home-1440', true);
  for (const p of pagePaths) await go(page, p);
  if (errors.length) fail(`콘솔 오류 ${errors.length}건: ${errors.slice(0, 3).join(' | ')}`);
  else ok('모든 페이지에서 콘솔 오류 0');
  await close();
}

console.log('▸ 전역 토글');
{
  const { page, errors, close } = await open(chrome, 1440, 900, { theme: 'light', season: 'spring', density: 'app', reducedMotion: false });
  await go(page, '/');
  const accent0 = await cssVar(page, '--color-accent');
  await page.getByRole('radio', { name: '겨울' }).first().click();
  await page.waitForTimeout(800);
  const accent1 = await cssVar(page, '--color-accent');
  if ((await html(page, 'data-season')) !== 'winter' || accent0 === accent1) fail(`계절 토글: season=${await html(page, 'data-season')} accent ${accent0} → ${accent1}`);
  else ok(`계절 → 겨울 (accent ${accent0} → ${accent1})`);
  await shot(page, 'home-winter');

  const body0 = await page.evaluate(() => getComputedStyle(document.querySelector('.text-body') ?? document.body).fontSize);
  await page.getByRole('radio', { name: '관리' }).first().click();
  await page.waitForTimeout(100);
  const body1 = await page.evaluate(() => getComputedStyle(document.querySelector('.text-body') ?? document.body).fontSize);
  const adminAccent = await cssVar(page, '--color-accent');
  if ((await html(page, 'data-density')) !== 'admin' || body0 === body1) fail(`밀도 토글: density=${await html(page, 'data-density')} body ${body0} → ${body1}`);
  else ok(`밀도 → 관리 (본문 ${body0} → ${body1}, accent 고정 ${adminAccent})`);
  await page.getByRole('radio', { name: '앱' }).first().click();

  await page.getByRole('switch', { name: '동작 줄이기' }).first().click();
  if ((await html(page, 'data-motion')) !== 'reduce') fail('동작 줄이기 토글이 data-motion 을 바꾸지 않음');
  else ok('동작 줄이기 → data-motion=reduce');
  await page.getByRole('switch', { name: '동작 줄이기' }).first().click();

  const bg0 = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  await page.locator('header').getByRole('button', { name: '다크 모드' }).click();
  await page.waitForTimeout(900);
  const bg1 = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  if ((await html(page, 'data-theme')) !== 'dark' || bg0 === bg1) fail(`위 막대 테마 버튼: theme=${await html(page, 'data-theme')} bg ${bg0} → ${bg1}`);
  else ok(`위 막대 테마 버튼 → dark (바탕 ${bg0} → ${bg1})`);
  await shot(page, 'home-dark', true);

  await go(page, '/actions/icon-button');
  const t0 = await html(page, 'data-theme');
  await page.locator('main').getByRole('button', { name: '다크 모드' }).click();
  await page.waitForTimeout(900);
  const t1 = await html(page, 'data-theme');
  const bg2 = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  if (t0 === t1) fail(`IconButton 페이지의 테마 버튼이 테마를 바꾸지 않음 (${t0})`);
  else ok(`IconButton 페이지 테마 버튼: ${t0} → ${t1} (바탕 ${bg2})`);
  await shot(page, 'icon-button-light', true);
  if (errors.length) fail(`토글 중 콘솔 오류: ${errors.join(' | ')}`);
  await close();
}

console.log('▸ 전역 토스트');
{
  const { page, close } = await open(chrome, 1440, 900, { theme: 'light', season: 'spring', density: 'app', reducedMotion: false });
  await go(page, '/feedback/toast');
  const preview = page.locator('main figure').nth(0);
  await preview.getByRole('button', { name: '기본' }).click();
  await preview.getByRole('button', { name: '성공' }).click();
  await preview.getByRole('button', { name: '오류' }).click();
  await page.waitForTimeout(900);
  const info = await page.evaluate(() => {
    const region = document.querySelector('section[aria-label="알림"]')!;
    const items = [...region.querySelectorAll('li')].map((li) => li.getBoundingClientRect());
    return { position: getComputedStyle(region).position, parentIsBody: region.parentElement === document.body, ys: items.map((r) => Math.round(r.top)), bottom: Math.max(...items.map((r) => r.bottom)), vh: innerHeight, cx: items.map((r) => Math.round(r.left + r.width / 2)) };
  });
  const stacked = info.ys.length === 3 && info.ys[0]! < info.ys[1]! && info.ys[1]! < info.ys[2]!;
  if (info.position !== 'fixed' || !info.parentIsBody || !stacked || info.bottom > info.vh) fail(`토스트: ${JSON.stringify(info)}`);
  else ok(`토스트 3개가 화면(fixed, body 직속) 아래 가운데에 쌓임 y=${info.ys.join('/')} 가운데 x=${info.cx.join('/')}`);
  await shot(page, 'toast-stacked');
  await page.waitForTimeout(4600);
  const left = await page.locator('section[aria-label="알림"] li').count();
  if (left !== 0) fail(`토스트가 4초 뒤 닫히지 않음 (${left}개 남음)`);
  else ok('4초 뒤 자동으로 닫힘');
  await page.locator('main').getByRole('button', { name: /先輩/ }).click();
  await page.waitForTimeout(500);
  await page.getByRole('button', { name: '실행 취소' }).click();
  await page.waitForTimeout(300);
  const restored = await page.locator('main').getByRole('button', { name: /先輩/ }).count();
  if (restored !== 1) fail('실행 취소가 되돌리지 못함');
  else ok('실행 취소 행동이 되돌림');
  await close();
}

/**
 * 미리보기(Example · Variant 칸) 안에서 상자 밖으로 나간 요소, 그리고 제 상자 밖으로 삐져나온 글자(긴 낱말·경로)를 찾는다.
 * 일부러 굴리거나 자르는 칸(overflow-x auto·scroll·hidden) 안쪽과 후리가나(.furi-r — 줄 끝에서 한자 밖으로 걸치게 둔다)는 뺀다.
 * page.evaluate 로 브라우저에서 도니 바깥 변수를 쓰지 않는다.
 */
function previewOverflow(): { roots: number; issues: string[] } {
  // 미리보기 칸은 kit 의 Example · VariantGrid 가 data-preview 로 표시한다
  const PREVIEW = 'main [data-preview]';
  const visible = (e: Element) => {
    const r = e.getBoundingClientRect();
    if (r.width <= 1 || r.height <= 1) return false;
    const cs = getComputedStyle(e);
    return cs.visibility !== 'hidden' && cs.display !== 'none' && !e.closest('[hidden], dialog:not([open])');
  };
  const clipsX = (e: Element) => ['hidden', 'clip', 'auto', 'scroll'].includes(getComputedStyle(e).overflowX);
  const clippedBelow = (e: Element, root: Element) => {
    for (let a = e.parentElement; a && a !== root; a = a.parentElement) if (clipsX(a)) return true;
    return false;
  };
  const name = (e: Element) => `<${e.tagName.toLowerCase()}> .${(e.getAttribute('class') ?? '').trim().slice(0, 60)}`;
  const out: string[] = [];
  const roots = document.querySelectorAll(PREVIEW);
  for (const root of roots) {
    if (!visible(root)) continue;
    const R = root.getBoundingClientRect();
    const title = root.closest('figure')?.querySelector('figcaption span')?.textContent?.trim() ?? root.parentElement?.querySelector('span.font-mono')?.textContent?.trim() ?? '';
    const where = title ? `[${title.slice(0, 30)}]` : '';
    const seen = new Set<Element>();
    for (const e of root.querySelectorAll('*')) {
      if (!(e instanceof HTMLElement || e instanceof SVGSVGElement) || !visible(e)) continue;
      if (getComputedStyle(e).position === 'fixed' || e.closest('[popover], dialog, .furi-r')) continue;
      const r = e.getBoundingClientRect();
      const over = Math.max(r.right - R.right, R.left - r.left);
      if (over <= 1 || clippedBelow(e, root) || (e.parentElement && seen.has(e.parentElement))) continue;
      seen.add(e);
      out.push(`${where} ${name(e)} +${Math.round(over)}`);
    }
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const textSeen = new Set<Element>();
    for (let n = tw.nextNode(); n; n = tw.nextNode()) {
      const par = n.parentElement;
      if (!n.textContent?.trim() || !par || textSeen.has(par) || !visible(par) || par.closest('.furi-r, [popover], dialog') || clipsX(par) || clippedBelow(par, root) || seen.has(par)) continue;
      let block: Element = par;
      while (block !== root && getComputedStyle(block).display.startsWith('inline') && block.parentElement) block = block.parentElement;
      const bcs = getComputedStyle(block);
      const right = Math.min(block.getBoundingClientRect().right - parseFloat(bcs.paddingRight) - parseFloat(bcs.borderRightWidth), R.right);
      const range = document.createRange();
      range.selectNodeContents(n);
      const over = range.getBoundingClientRect().right - right;
      if (over <= 1) continue;
      textSeen.add(par);
      out.push(`${where} 글자 «${n.textContent.trim().slice(0, 24)}» in ${name(block)} +${Math.round(over)}`);
    }
  }
  return { roots: roots.length, issues: out };
}

console.log('▸ 가로 넘침 (1440 · 1024 · 768 · 390 · 320 — 320 은 백오피스 빼고)');
for (const width of [1440, 1024, 768, 390, 320]) {
  // 320 은 미리보기 안까지 재므로 움직임을 끈다 — 도장처럼 커졌다 돌아오는 중간 모습을 넘침으로 읽지 않게
  const { page, close } = await open(chrome, width, 900, width === 320 ? { theme: 'light', season: 'spring', density: 'app', reducedMotion: true } : undefined);
  const bad: string[] = [];
  // 백오피스는 데스크톱 화면이라 가장 좁은 폰(320)을 목표로 하지 않는다
  const list = ['/', ...(width === 320 ? targets.filter((p) => !p.startsWith('/backoffice/')) : targets)];
  const inside: string[] = [];
  let previewRoots = 0;
  for (const p of list) {
    await go(page, p);
    const o = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
    if (o.sw > o.cw) bad.push(`${p} (${o.sw} > ${o.cw})`);
    // 미리보기 상자는 overflow-hidden 이라 안에서 삐져나온 것이 문서 넘침에 잡히지 않는다 — 상자 안을 따로 본다
    if (width === 320) {
      const r = await page.evaluate(previewOverflow);
      previewRoots += r.roots;
      for (const m of r.issues) inside.push(`${p} ${m}`);
    }
  }
  if (bad.length) fail(`${width}px 가로 넘침: ${bad.join(', ')}`);
  else ok(`${width}px — ${list.length}페이지 넘침 없음`);
  if (width === 320) {
    // 미리보기 칸을 하나도 못 찾으면 검사가 아무것도 안 본 것이다 — 통과로 치지 않는다
    if (!previewRoots) fail('320px 미리보기 칸([data-preview])을 하나도 찾지 못함 — kit 의 Example · VariantGrid 표시가 빠졌는지 확인');
    else if (inside.length) fail(`320px 미리보기 안 넘침 ${inside.length}건: ${inside.slice(0, 8).join(' | ')}`);
    else ok(`320px — 미리보기 칸 ${previewRoots}개 안에서 상자 밖으로 나간 요소·글자 없음 (${list.length - 1}페이지)`);
    // 달력은 칸보다 넓다 — 여는 순간부터(첫 프레임 포함) 화면 안 [8, 폭−8] 에 그려져야 한다
    await go(page, '/inputs/date-picker');
    const trigger = page.locator('main [data-preview] button[aria-haspopup=dialog]').first();
    await trigger.scrollIntoViewIfNeeded();
    await page.evaluate(() => {
      const w = window as unknown as { __dp: number[][] };
      w.__dp = [];
      const tick = (n: number) => {
        const p = document.querySelector('[role=dialog][popover]:popover-open');
        if (p) {
          const r = p.getBoundingClientRect();
          if (r.width > 0) w.__dp.push([r.left, r.right]);
        }
        if (n < 30) requestAnimationFrame(() => tick(n + 1));
      };
      requestAnimationFrame(() => tick(0));
    });
    // rAF 표본은 첫 그림을 놓칠 수 있다 — 누른 직후(React 가 커밋한 뒤, 그리기 전)의 자리도 바로 잰다
    const immediate = await trigger.evaluate(async (b) => {
      (b as HTMLElement).click();
      await Promise.resolve();
      const r = document.querySelector('[role=dialog][popover]:popover-open')?.getBoundingClientRect();
      return r && r.width > 0 ? [r.left, r.right] : null;
    });
    await page.waitForTimeout(700);
    const frames = [...(immediate ? [immediate] : []), ...(await page.evaluate(() => (window as unknown as { __dp: number[][] }).__dp))];
    const vw = 320;
    const off = frames.filter(([l, r]) => l! < 8 - 0.5 || r! > vw - 8 + 0.5);
    if (!immediate) fail('320px DatePicker 달력이 누른 직후 열리지 않음');
    else if (!frames.length) fail('320px DatePicker 달력이 열리지 않음');
    else if (off.length) fail(`320px DatePicker 달력이 화면 밖: ${off.length}/${frames.length}프레임, 예 ${off[0]!.map(Math.round).join('–')}`);
    else ok(`320px — DatePicker 달력이 첫 프레임부터 화면 안 (${frames.length}프레임, ${frames.at(-1)!.map(Math.round).join('–')})`);
    await page.keyboard.press('Escape');
  }
  if (width === 390) {
    await go(page, '/learning/ruby-text');
    await shot(page, 'mobile-ruby-390', true);
    await page.getByRole('button', { name: '메뉴 열기' }).click();
    await page.waitForTimeout(600);
    await shot(page, 'mobile-drawer-390');
  }
  if (width === 768) {
    await go(page, '/actions/button');
    await shot(page, 'button-768', true);
  }
  await close();
}

console.log('▸ 누를 때 이웃 들썩임 (0.5px)');
{
  const { page, close } = await open(chrome, 1440, 900, { theme: 'light', season: 'spring', density: 'app', reducedMotion: false });
  let checked = 0;
  for (const p of targets) {
    await go(page, p);
    const count = await page.locator('main figure button').count();
    let reloads = 0;
    for (let i = 0; i < count; i++) {
      try {
        const btn = page.locator('main figure button').nth(i);
        if (!(await btn.isVisible()) || !(await btn.isEnabled())) continue;
        const name = (await btn.getAttribute('aria-label')) ?? (await btn.innerText()).trim();
        if (/복사|다시 생성|알림 다시|후리가나|실행 취소/.test(name)) continue;
        // 버튼이 든 미리보기 칸의 모든 요소 레이아웃 상자 (transform 은 레이아웃이 아니므로 offset* 로 잰다).
        // 요소마다 번호를 붙여 두고, 앞뒤에 모두 있는 요소끼리만 비교한다 (스피너처럼 새로 생긴 겹침 요소는 레이아웃에 영향이 없다).
        const snap = () =>
          btn.evaluate((b) => {
            const box = b.closest('figure > div > div') ?? b.parentElement!;
            const out: Record<string, number[]> = {};
            let n = 0;
            for (const e of box.querySelectorAll('*')) {
              // aria-live 안내 글과 data-smoke-dynamic 영역(누르면 내용이 바뀌는 게 일인 곳 — 행 순서 바꾸기·행 더하기)은 빼고 잰다
              if (!(e instanceof HTMLElement) || e.closest('[aria-live], [data-smoke-dynamic]')) continue;
              if (!e.dataset.smoke) e.dataset.smoke = `${Date.now()}-${n++}-${Math.random()}`;
              out[e.dataset.smoke] = [e.offsetLeft, e.offsetTop, e.offsetWidth, e.offsetHeight];
            }
            return { boxes: out, connected: b.isConnected };
          });
        await btn.scrollIntoViewIfNeeded();
        const before = await snap();
        const handle = await btn.elementHandle();
        const r = (await btn.boundingBox())!;
        await page.mouse.move(r.x + r.width / 2, r.y + r.height / 2);
        await page.mouse.down();
        await page.waitForTimeout(60);
        const during = await snap();
        await page.mouse.up();
        await page.waitForTimeout(450);
        // 눌러서 내용이 바뀌는 버튼(항목 지우기·알림 닫기)은 누르는 동안만 본다
        const removed = !(await handle!.evaluate((b) => b.isConnected));
        // 펼침 버튼(aria-expanded — Accordion · 접는 Sidebar)은 누른 뒤 아래가 내려가는 것이 의도된 동작이라 누르는 동안만 본다
        const disclosure = !removed && (await handle!.evaluate((b) => b.hasAttribute('aria-expanded')));
        const after = removed || disclosure ? during : await snap();
        const diff = (a: Record<string, number[]>, b: Record<string, number[]>) =>
          Math.max(0, ...Object.entries(a).flatMap(([k, row]) => (b[k] ? row.map((v, j) => Math.abs(v - b[k]![j]!)) : [])));
        const d = Math.max(diff(before.boxes, during.boxes), diff(before.boxes, after.boxes));
        checked++;
        if (d > 0.5) fail(`${p} 「${name}」 누름 중/후 레이아웃 이동 ${d}px`);
      } catch (e) {
        // 다른 사람이 공용 파일을 고치면 Vite 가 페이지를 통째로 다시 불러온다 — 다시 열고 다음 버튼부터 이어 간다
        if (!/destroyed|navigat|detached|Target closed/i.test((e as Error).message) || ++reloads > 5) throw e;
        console.log(`  · ${p} 다시 불러옴 (버튼 ${i + 1}) — 이어서 검사`);
        await go(page, p);
      }
    }
  }
  ok(`버튼 ${checked}개 누름 검사 완료`);
  await go(page, '/learning/stamp');
  await page.waitForTimeout(1500);
  await shot(page, 'stamp', true);
  await go(page, '/actions/button');
  await shot(page, 'button-1440', true);
  await go(page, '/feedback/inline-alert');
  await shot(page, 'inline-alert', true);
  await close();
}

await chrome.close();

// ───── 후리가나: Chromium · WebKit ─────
async function rubyChecks(browser: Browser, label: string) {
  const { page, errors, close } = await open(browser, 1280, 900, { theme: 'light', season: 'spring', density: 'app', reducedMotion: false });
  await go(page, '/learning/ruby-text');
  for (const w of [200, 260, 520]) {
    await page.locator('input[type=range]').fill(String(w));
    await page.waitForTimeout(200);
    const r = await page.evaluate(() => {
      const out = { gaps: [] as number[], center: [] as number[], outside: [] as number[], spread: [] as number[], count: 0 };
      for (const reading of document.querySelectorAll<HTMLElement>('main [data-furi]')) {
        const word = reading.parentElement!;
        const range = document.createRange();
        range.selectNodeContents(reading);
        const rr = range.getBoundingClientRect();
        const base = document.createRange();
        base.setStartAfter(reading);
        base.setEnd(word, word.childNodes.length);
        const br = base.getBoundingClientRect();
        out.count++;
        // 틈: 읽기 잉크 아래 ↔ 한자 잉크 위. 범위 상자는 글꼴 ascent·descent 를 포함하므로 캔버스로 잉크 높이를 잰다
        const ink = (el: Element, text: string, rect: DOMRect) => {
          const ctx = document.createElement('canvas').getContext('2d')!;
          const cs = getComputedStyle(el);
          ctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
          const m = ctx.measureText(text);
          const baseline = rect.bottom - m.fontBoundingBoxDescent;
          return { top: baseline - m.actualBoundingBoxAscent, bottom: baseline + m.actualBoundingBoxDescent };
        };
        const baseText = [...word.childNodes].filter((n) => n !== reading).map((n) => n.textContent).join('');
        out.gaps.push(ink(word, baseText, br).top - ink(reading, reading.textContent ?? '', rr).bottom);
        // 한자를 벌리지 않음: 낱말 상자 폭 = 한자 폭
        out.spread.push(Math.abs(word.getBoundingClientRect().width - br.width));
        let block = word.parentElement!;
        while (getComputedStyle(block).display.startsWith('inline')) block = block.parentElement!;
        const cs = getComputedStyle(block);
        const bb = block.getBoundingClientRect();
        const left = bb.left + parseFloat(cs.paddingLeft) + parseFloat(cs.borderLeftWidth);
        const right = bb.right - parseFloat(cs.paddingRight) - parseFloat(cs.borderRightWidth);
        const clamped = reading.style.marginLeft !== '';
        if (!clamped) out.center.push(Math.abs((rr.left + rr.right) / 2 - (br.left + br.right) / 2));
        out.outside.push(Math.max(0, left - rr.left, rr.right - right));
      }
      return out;
    });
    const minGap = Math.min(...r.gaps);
    const maxCenter = Math.max(0, ...r.center);
    const maxOut = Math.max(...r.outside);
    const maxSpread = Math.max(...r.spread);
    const good = minGap >= 1 && maxCenter <= 1 && maxOut <= 0.6 && maxSpread <= 0.6;
    (good ? ok : fail)(
      `${label} ${w}px: 읽기 ${r.count}개 — 최소 틈 ${minGap.toFixed(2)}px · 가운데 어긋남 ${maxCenter.toFixed(2)}px · 상자 밖 ${maxOut.toFixed(2)}px · 한자 벌어짐 ${maxSpread.toFixed(2)}px`,
    );
    if (w === 200) await shot(page, `ruby-${label.toLowerCase()}-200`, false);
  }
  if (errors.length) fail(`${label} 콘솔 오류: ${errors.join(' | ')}`);
  await close();
}

console.log('▸ 겹침 안의 고르기 (대화창 · 옆 시트 × 밝게 · 어둡게)');
{
  // 목록·달력·메뉴가 모달(showModal) 위에 떠서 실제로 눌리는지 — body 로 빼던 때는 대화창 아래에 깔려 보이지 않았다
  const onTop = (l: import('playwright-core').Locator) =>
    l.evaluate((el) => {
      const r = el.getBoundingClientRect();
      const hit = document.elementFromPoint(r.left + Math.min(24, r.width / 2), r.top + Math.min(24, r.height / 2));
      return !!hit && el.contains(hit);
    });
  const browser = await chromium.launch({ channel: 'chrome' });
  for (const theme of ['light', 'dark'] as const) {
    for (const host of ['dialog', 'sheet'] as const) {
      const tag = `${host === 'dialog' ? '대화창' : '옆 시트'}·${theme === 'light' ? '밝게' : '어둡게'}`;
      const { page, errors, close } = await open(browser, 1440, 900, { theme, season: 'spring', density: 'app', reducedMotion: false });
      await go(page, '/inputs/select');
      await page.getByRole('button', { name: host === 'dialog' ? '대화창에서 열기' : '옆 시트에서 열기' }).click();
      const box = page.getByRole('dialog', { name: host === 'dialog' ? '계정 추가' : '장면 정보' });
      await box.waitFor();
      await page.waitForTimeout(400);
      const problems: string[] = [];
      // 겹침 아래에 깔리면 눌림이 대화창에 가로채여 기다리다 끝난다 — 멈추지 않고 실패로 적는다
      const press = (l: import('playwright-core').Locator, what: string) => l.click({ timeout: 3000 }).catch(() => void problems.push(`${what}을 누를 수 없음`));

      page.setDefaultTimeout(5000);
      try {
        const lang = box.getByRole('combobox', { name: '화면 언어' });
        await lang.click();
        const list = page.getByRole('listbox', { name: '화면 언어' });
        await list.waitFor();
        await page.waitForTimeout(250);
        if (!(await onTop(list))) problems.push('Select 목록이 겹침 아래에 깔림');
        await shot(page, `select-in-${host}-${theme}`);
        await press(list.getByRole('option', { name: '한국어' }), 'Select 칸');
        if (!(await lang.textContent())?.includes('한국어')) problems.push('Select 칸을 눌러 고르지 못함');
        await lang.focus();
        await page.keyboard.press('ArrowDown');
        await page.keyboard.press('ArrowUp');
        await page.keyboard.press('Enter');
        if (!(await lang.textContent())?.includes('일본어')) problems.push('Select 를 키보드(↑ Enter)로 고르지 못함');
        await page.keyboard.press('ArrowDown');
        await page.waitForTimeout(150);
        await page.keyboard.press('Escape');
        await page.waitForTimeout(300);
        if (await list.isVisible()) problems.push('Esc 로 목록이 닫히지 않음');
        if (!(await box.isVisible())) problems.push('Esc 한 번에 겹침까지 닫힘');

        const combo = box.getByRole('combobox', { name: '학년 단계' });
        await combo.click();
        await combo.fill('중학');
        const clist = page.getByRole('listbox', { name: '학년 단계' });
        await clist.waitFor();
        await page.waitForTimeout(250);
        if (!(await onTop(clist))) problems.push('Combobox 목록이 겹침 아래에 깔림');
        await press(clist.getByRole('option', { name: /중학 2학년/ }), 'Combobox 칸');
        if ((await combo.inputValue()) !== '중학 2학년') problems.push(`Combobox 를 눌러 고르지 못함 (${await combo.inputValue()})`);

        await box.getByRole('button', { name: /공개일/ }).click();
        const cal = page.getByRole('dialog', { name: /공개일 — 달력/ });
        await cal.waitFor();
        await page.waitForTimeout(250);
        if (!(await onTop(cal))) problems.push('DatePicker 달력이 겹침 아래에 깔림');
        await press(cal.getByRole('button', { name: /15일/ }).first(), 'DatePicker 날짜');
        await page.waitForTimeout(400);
        const picked = (await box.getByRole('button', { name: /공개일/ }).textContent()) ?? '';
        if (!picked.includes('15일') || (await cal.isVisible())) problems.push(`DatePicker 날짜를 눌러 고르지 못함 (${picked})`);

        await box.getByRole('button', { name: '더 보기' }).click();
        const menu = page.getByRole('menu', { name: '더 보기' });
        await menu.waitFor();
        await page.waitForTimeout(250);
        if (!(await onTop(menu))) problems.push('Menu 가 겹침 아래에 깔림');
        await page.keyboard.press('Escape');
        await page.waitForTimeout(300);
        if (!(await box.isVisible())) problems.push('메뉴의 Esc 에 겹침까지 닫힘');
      } catch (e) {
        problems.push(`멈춤 — ${(e as Error).message.split('\n')[0]}`);
      }

      if (errors.length) problems.push(`콘솔 오류 ${errors.join(' | ')}`);
      if (problems.length) fail(`${tag}: ${problems.join(', ')}`);
      else ok(`${tag}: Select·Combobox·DatePicker·Menu 가 위에 떠서 눌리고, 키보드·Esc 도 목록만`);
      await close();
    }
  }
  await browser.close();
}

// ───── 대화: Chromium · WebKit ─────
// ChatThread 앞쪽 대화 불러오기(보던 자리 · 한 번만 · 「새 메시지 보기」 없음 · 칸이 줄어도 맨 아래) + ChatComposer 가 남의 포커스를 빼앗지 않음
async function chatChecks(browser: Browser, label: string) {
  const { page, errors, close } = await open(browser, 1280, 900, { theme: 'light', season: 'spring', density: 'app', reducedMotion: true });
  page.setDefaultTimeout(8000);
  const problems: string[] = [];
  try {
    await go(page, '/learning/chat-thread');
    const demo = page.locator('[data-smoke-older-calls]');
    // 예제 칸까지 화면만 굴린다 — 대화 칸 안은 건드리지 않는다
    await demo.evaluate((d) => d.parentElement!.closest('figure')!.scrollIntoView({ block: 'center' }));
    await page.waitForTimeout(300);
    const calls = () => demo.evaluate((d) => Number((d as HTMLElement).dataset.smokeOlderCalls));
    const c0 = await calls();
    await demo.evaluate((d) => {
      d.querySelector('[role=log]')!.parentElement!.scrollTop = 0;
    });
    await page.waitForTimeout(300);
    // 불러오는 동안 보이던 log 첫 말의 화면 자리
    const top0 = await demo.evaluate((d) => {
      const a = d.querySelector<HTMLElement>('[role=log] > *')!;
      a.dataset.smokeAnchor = '1';
      return a.getBoundingClientRect().top;
    });
    await page.waitForFunction(() => (document.querySelector('[data-smoke-older-calls] [role=log]')?.previousElementSibling?.childElementCount ?? 0) >= 10);
    await page.waitForTimeout(400);
    const top1 = await demo.evaluate((d) => d.querySelector('[data-smoke-anchor]')!.getBoundingClientRect().top);
    if (Math.abs(top1 - top0) > 1) problems.push(`앞에 붙인 뒤 보던 말이 ${(top1 - top0).toFixed(1)}px 움직임`);
    const asked = (await calls()) - c0;
    if (asked !== 1) problems.push(`onLoadOlder ${asked}회 (1회여야 함)`);
    if (await demo.getByRole('button', { name: '새 메시지 보기' }).count()) problems.push('앞에 붙인 말에 「새 메시지 보기」가 뜸');
    // 끝(end)까지 불러온다 — 마지막 묶음과 end 가 함께 와도 늘어난 수를 조용히 읽어 준다
    for (const n of [20, 30]) {
      await demo.evaluate((d) => {
        d.querySelector('[role=log]')!.parentElement!.scrollTop = 0;
      });
      await page.waitForFunction((k) => (document.querySelector('[data-smoke-older-calls] [role=log]')?.previousElementSibling?.childElementCount ?? 0) >= k, n);
    }
    await page.waitForTimeout(400);
    const said = await demo.evaluate((d) => d.querySelector('p[role=status].sr-only')?.textContent ?? '');
    if (!said.includes('10개를 더 불러왔어요')) problems.push(`end 뒤 읽어 주는 글이 「10개를 더 불러왔어요」가 아님 («${said}»)`);

    await demo.evaluate((d) => {
      const sc = d.querySelector('[role=log]')!.parentElement!;
      sc.scrollTop = sc.scrollHeight;
    });
    await page.waitForTimeout(300);
    const box = () =>
      demo.evaluate((d) => {
        const sc = d.querySelector('[role=log]')!.parentElement!;
        return { h: sc.clientHeight, gap: sc.scrollHeight - sc.scrollTop - sc.clientHeight };
      });
    const b0 = await box();
    await demo.locator('textarea').fill('곧 갈게');
    await demo.locator('textarea').press('Enter');
    await page.waitForTimeout(1400);
    const b1 = await box();
    if (b1.h >= b0.h) problems.push(`칩이 생겨도 대화 칸이 줄지 않음 (${b0.h} → ${b1.h}) — 검사가 그 경우를 못 봄`);
    else if (b1.gap > 1) problems.push(`칸이 ${b0.h - b1.h}px 줄어든 뒤 맨 아래에서 ${b1.gap.toFixed(1)}px 떨어짐`);

    await go(page, '/learning/chat-composer');
    const fig = page.locator('main figure').filter({ hasText: '칸에 포커스 주기' });
    await fig.scrollIntoViewIfNeeded();
    const field = fig.locator('textarea');
    // 1바퀴(처음 켜지는 때) — 꺼진 동안 「대화 삭제」로 옮긴 포커스(누르지는 않음)는 빼앗지 않는다
    await field.fill('テスト');
    await field.press('Enter');
    await fig.locator('textarea:disabled').waitFor({ timeout: 3000 });
    const other = fig.getByRole('button', { name: '대화 삭제' });
    await other.focus();
    await fig.locator('textarea:enabled').waitFor({ timeout: 3000 });
    await page.waitForTimeout(300);
    if (!(await other.evaluate((b) => document.activeElement === b))) problems.push('칸이 꺼진 동안 「대화 삭제」로 옮긴 포커스를 칸이 켜지며 빼앗음');
    // 2바퀴 — 포커스를 옮기지 않으면 답이 붙은 뒤 칸으로 돌아온다
    await field.fill('もう一回');
    await field.press('Enter');
    await fig.locator('textarea:disabled').waitFor({ timeout: 3000 });
    await fig.locator('textarea:enabled').waitFor({ timeout: 3000 });
    await page.waitForTimeout(300);
    if (!(await field.evaluate((t) => document.activeElement === t))) problems.push('답이 붙은 뒤 포커스가 칸으로 돌아오지 않음');
  } catch (e) {
    problems.push(`멈춤 — ${(e as Error).message.split('\n')[0]}`);
  }
  if (errors.length) problems.push(`콘솔 오류 ${errors.join(' | ')}`);
  if (problems.length) fail(`${label} 대화: ${problems.join(', ')}`);
  else ok(`${label} 대화: 앞쪽을 붙여도 보던 자리 그대로 · 한 번만 부름 · 「새 메시지 보기」 없음 · end 뒤 늘어난 수 읽음 · 칸이 줄어도 맨 아래 · 답 뒤 칸으로 포커스 · 남의 포커스를 빼앗지 않음`);
  await close();
}

console.log('▸ 대화 (Chromium · WebKit)');
{
  const c = await chromium.launch({ channel: 'chrome' });
  await chatChecks(c, 'Chrome');
  await c.close();
  try {
    const wk = await webkit.launch();
    await chatChecks(wk, 'WebKit');
    await wk.close();
  } catch (e) {
    fail(`WebKit 을 띄우지 못함 — npx playwright-core install webkit (${(e as Error).message.split('\n')[0]})`);
  }
}

console.log('▸ 후리가나 (Chromium · WebKit)');
const chrome2 = await chromium.launch({ channel: 'chrome' });
await rubyChecks(chrome2, 'Chrome');
await chrome2.close();
try {
  const wk = await webkit.launch();
  await rubyChecks(wk, 'WebKit');
  await wk.close();
} catch (e) {
  fail(`WebKit 을 띄우지 못함 — npx playwright-core install webkit (${(e as Error).message.split('\n')[0]})`);
}

console.log(failures.length ? `\n✗ ${failures.length}건 실패` : '\n✓ 스모크 검사 통과');
process.exit(failures.length ? 1 : 0);
