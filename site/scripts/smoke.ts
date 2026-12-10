/**
 * 문서 사이트 스모크 검사 — `pnpm --filter @tenseigo/design smoke` (기본 http://localhost:5190).
 *   빌드본에 대고 돌린다: `vite build && vite preview` (preview 기본 5191) 를 띄우고 SMOKE_URL 로 가리킨다.
 *   개발 서버(vite)는 페이지마다 모듈 수백 개를 따로 실어, 페이지를 연달아 열면 탭이 가끔 통째로 멈춘다(어느 페이지든 — 2026-11-23 확인).
 *   SMOKE_URL 이 개발 서버면(/@vite/client 가 응답) 맨 위에 경고를 찍는다.
 *   - 콘솔 오류 0, 사이드바가 모든 페이지를 나열
 *   - 위 막대의 계절·밀도·동작 줄이기·테마 토글이 실제로 <html> 과 색·글자를 바꿈
 *   - 화면 모드 — 시스템 설정: 저장된 system 은 첫 그림부터 기기 밝기 · 기기가 바뀌면 따라감 · 테마 버튼 · 「라이트」로 고르면 고정되고 themeMode 를 함께 저장,
 *     예전 저장값(밝기만)과 처음 연 사용자는 0.5.0 과 같은 저장값 · 저장값의 모르는 키는 남김 (Chromium · WebKit)
 *   - 1440 · 1024 · 768 · 390 에서 가로 넘침 없음 (모든 페이지), 320(가장 좁은 폰)에서도 없음 (백오피스 페이지만 빼고 — 데스크톱 화면)
 *     320 에서는 미리보기 상자([data-preview]) 안에서 상자 밖으로 나간 요소·글자도 없음 (상자가 overflow-hidden 이라 문서 넘침으로는 안 보인다),
 *     DatePicker 달력이 여는 첫 프레임부터 화면 안 [8, 312]
 *   - 누르는 동안 · 뗀 뒤 미리보기 안 요소의 레이아웃 상자가 0.5px 넘게 움직이지 않음 (모든 페이지의 버튼, click 은 막고 누름 모양만)
 *   - 대화창·옆 시트 안의 Select·Combobox·DatePicker·Menu 가 겹침 위에 떠서 눌림 (밝게·어둡게)
 *   - 대화: ChatThread 앞쪽 불러오기(보던 자리 ±1px · 한 번만 · 「새 메시지 보기」 없음 · 칸이 줄어도 맨 아래), ChatComposer 는 답 뒤 칸으로 포커스를 돌리되 남의 포커스는 빼앗지 않음,
 *     refocusOnSend — 기본은 Enter · 버튼 모두 칸으로, false 는 Enter · 버튼이면 칸에서 빠지고 키보드로 누른 버튼 · 칩이면 칸으로 · 마우스로 누른 칩이면 그 자리,
 *     'auto' 는 손가락 화면(hasTouch · isMobile 에뮬레이션)에서 칸 밖 · 마우스 화면에서 칸으로 (Chromium · WebKit)
 *   - 새 말 등장(animateNew): 맨 끝 임시 줄(transient) 앞에 붙은 말을 포함해 뒤에 붙은 말만 아래에서 차례로 올라오고(첫 프레임부터 옅음 · 끝나면 인라인 값 없음) 처음 그림 · 앞에 붙인 말은 그대로, 동작 줄이기면 이동 없이 투명도만, 맨 아래 유지 · 「새 메시지 보기」 없음. pending 은 빼도 줄 높이 그대로 (Chromium · WebKit)
 *   - ChatComposer box: 한 줄 ↔ 두 줄이 직전 높이에서 튐 없이 이어지고 칸 · 포커스 · 글이 그대로, 동작 줄이기면 즉시, 주 버튼이 바뀌어도 포커스가 그 버튼에 남음 (Chromium · WebKit)
 *   - 후리가나 규칙 (Chromium · WebKit)
 *   - Tabs panelHeight: 기본은 탭을 바꿔도 패널 자리 높이 그대로, selected 는 짧은 탭에서 자리가 줄고(직전 높이에서 이어서, 동작 줄이기면 즉시) 탭 줄은 화면에서 제자리 (Chromium · WebKit)
 *   - MicButton 크기: sm · md · lg 지름 40 · 56 · 72 와 아이콘 16 · 20 · 24, level 1 고리가 안내 글자를 덮지 않음, 누를 수 있는 영역 44 이상 (Chromium · WebKit)
 *   - AnswerLine 작은 조각(size="sm"): 390 에서 영어 조각 10개 보관함이 3줄 이하 · 기본보다 줄 수가 적음 · 조각 높이 44 이상 · 한 문제 안 조각 높이가 같음(글자 1.5배 포함, 후리가나 섞인 문제도) ·
 *     후리가나 틈 1px 이상 · 조각 밖 없음 · 누르기로 옮겨도 보관함 · 답 줄 높이 그대로이고 되돌림(sm · sm-ruby, app · site 밀도) · 320 · 390 예제 밖 없음 (Chromium · WebKit, 그 페이지가 대상일 때만)
 *   - WordEntry 영어 표현(lang): 320 · 390 에서 긴 문장이 줄바꿈되고 뜻이 표현 아래, 글 칸이 줄 폭의 50% 이상(뒤 칸에 밀리지 않음), 줄 밖으로 나간 것 없음 (Chromium · WebKit)
 *   - WordEntry 일본어 쌓기(layout="stacked"): 320 · 390 에서 낱말 · 문장을 섞은 줄의 표현 · 뜻 · 줄 사이 선 시작이 같음(±1px), 일본어 글꼴 · 줄 높이 · 후리가나가 글 칸 안, 넘침 · 뜬 뒤 들썩임 없음 (Chromium · WebKit, 그 페이지가 대상일 때만)
 *   - MatchPairs 좁은 칸: 가운데 맞춘 flex 줄 안에서도 담는 폭을 채움, 300~248 칸에서 칸 · 글이 줄 · 담는 폭 밖으로 안 나감, 다섯 글자 낱말이 한 줄 · 굵기 그대로 · 296 아래에서만 작아짐, 칸 높이 한도 안,
 *     맞힘 · 오답 도장 칸에서 글이 도장 자리 안으로 안 들어감, 390 · 375 · 768 첫 예제 글이 칸 가운데 (Chromium · WebKit, 그 페이지가 대상일 때만)
 *   - MatchPairs 긴 낱말(이슈 #34): app · site · admin 밀도 × 360~240 칸에서 jaLine 으로 들어가는 낱말은 그대로, 안 들어가는 낱말만 body 한 줄, body 로도 안 들어가면
 *     줄 시작이 같고 실제 줄 덩이가 가운데 ± 반 글자(금칙), 칸 153 의 はじめまして 한 줄, 굵기 500, 글 · 후리가나가 칸 · 도장 자리 밖으로 안 나감, 후리가나 한자 위 가운데 (Chromium · WebKit, 그 페이지가 대상일 때만)
 *   - SwipeActions 고른 줄: 고른 바탕 · 올림 · 누름이 ListItem 칸과 「더 보기」 칸에서 같은 색 — 화면 점 색으로 (Chromium · WebKit, 그 페이지가 대상일 때만)
 *   - SpeechResult 글자만 모양(compact): 320 · 390 표 칸에서 글 한 줄로 흐르며 줄을 바꾸고 칸 · 표 밖으로 넘치지 않음, 낱말마다 판정 글(누락 포함), 빈 칸 문구, 영어 문장(wordLang="en")은 낱말만 lang="en" (Chromium · WebKit)
 *   - SaveBar saveDisabled: 꺼진 저장은 누르기 · 포커스 · Tab · Enter 로 저장되지 않고 막대 글을 설명으로 읽음, guardUnload 는 그대로 묻고 「취소」로 되돌림 (Chromium · WebKit, 그 페이지가 대상일 때만)
 *   - Resizable stackBelow: 1280 에서 나란히(목록 패널에 Tab 이 멈추지 않음), 390 에서 위아래(손잡이 숨김 · Tab 제외 · 첫 패널만 안에서 스크롤하며 Tab 으로 감 · 가로 넘침 없음 · 저장한 크기 그대로), 다시 넓으면 크기 그대로 · 패널의 Tab 멈춤이 풀림 (Chromium · WebKit, 그 페이지가 대상일 때만)
 *   - 글 그대로인 줄 안의 후리가나(plainRuby): ChatThread 섞은 대화 · SpeakerBubble 예제에서 한국어 글에는 lang 이 없고 후리가나 조각에만 lang="ja" · 읽기, 줄바꿈 그대로, 읽기가 윗줄로 삐져나가지 않음, 320 · 390 넘침 없음, 일본어 대사 줄(plain: false)은 후리가나 (Chromium · WebKit, 그 페이지가 대상일 때만)
 *   - DeviceFrame 실물 모양: md · sm 화면 비율 402:874(±1%) · 카메라 자리 가운데 · 상태 줄이 내용과 겹치지 않음 · 1440 에서 화면 폭 390 · 320 · 1440/390/320 가로 넘침 없음 · 뜬 뒤 들썩임 없음 · 어둡게에서 상태 줄 글자만 바뀌고 금속 테는 그대로 (Chromium · WebKit, 그 페이지가 대상일 때만)
 *   - RotatingWords 자리 폭: 멈춰 있을 때 지금 낱말 폭(±2px) · 바뀌는 동안 뒤 글이 한 방향으로 중간 위치를 지나며 미끄러짐 · 보이는 낱말이 자리 밖으로 안 나감 · 320 · 390 넘침 없음 ·
 *     「다시 보기」 뒤 첫 네 프레임 폭 그대로 · 한 바퀴 다시 같은 검사 · slotWidth="longest" 는 폭 · 뒤 글 그대로 · 동작 줄이기는 안 바뀌고 안 움직임 (Chromium · WebKit, 그 페이지가 대상일 때만)
 *   - 그래프 말풍선(#29): UptimeBars · FunnelChart 를 카드 맨 아래에 둔 예제에서 마지막 막대를 마우스 · End 로 고르면 말풍선 네 모서리가 보이고(카드에 안 잘림), 넉넉하면 전 자리 ±0.5px · 굴려도 따라감,
 *     화면 아래 끝이면 막대 위로 · 막대를 덮지 않음 · 1440/390/320 가로 넘침 없음 (Chromium · WebKit, 그 페이지가 대상일 때만)
 *     ScheduleTimeline 은 옆으로 굴려 막대가 가려지면 말풍선이 닫히고 보이는 동안은 막대 위 · 끄는 동안 유지, HeatmapGrid 첫 줄은 화면 끝이면 칸 위로,
 *     Popover API 가 없는 창에서도 같은 자리에 뜸 (Chromium · WebKit, 그 페이지가 대상일 때만)
 *   - ChatComposer 칩 줄(이슈 #33): 300 · 1440 에서 넘치면 처음엔 끝 쪽만 · 끝까지 밀면 처음 쪽만 흐림(space.12), Tab 으로 온 칩은 흐린 폭 안쪽(긴 칩은 줄 가운데 ±1px), wrapSuggestions 는 넘침 없이 칩이 다 보임,
 *     넘치지 않는 줄은 흐림 없이 전과 같은 자리, 뜬 뒤 칩이 움직이지 않음 (Chromium · WebKit, 그 페이지가 대상일 때만)
 * 옵션: SMOKE_URL, SMOKE_SHOTS=<스크린샷 폴더>, SMOKE_ONLY=<경로 일부>[,…] (특정 페이지만), SMOKE_SECTION=<▸ 묶음 제목 일부>[,…] (특정 묶음만),
 *   SMOKE_LANES=<탭 수> (가로 넘침 · 누름 검사를 나눠 돌릴 탭, 기본 4)
 */
import { readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { inflateSync } from 'node:zlib';
import { motion as motionTokens } from '@tenseigo/design-tokens';
import { chromium, webkit, type Browser, type Page } from 'playwright-core';
// 자동화 전용 Chrome(CHROME_PATH)이 있으면 그것을 쓴다 — 사용자의 Chrome 앱을 화면 없이 띄우면 macOS 가 켜진 Chrome 으로 여겨 사용자가 눌러도 창이 안 뜬다
const chromeLaunch = process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' };

const BASE = process.env.SMOKE_URL ?? 'http://localhost:5190';
const SHOTS = process.env.SMOKE_SHOTS;
const ONLY = process.env.SMOKE_ONLY?.split(',').map((x) => x.trim()).filter(Boolean);
const failures: string[] = [];

// 개발 서버면 경고만 하고 계속한다. 빌드본(vite preview)도 없는 주소에 index.html 을 200 으로 주므로 JS 로 답하는지까지 본다
const devServer = await fetch(new URL('/@vite/client', BASE)).then((r) => r.ok && /javascript/.test(r.headers.get('content-type') ?? ''), () => false);
if (devServer) console.log(`⚠ ${BASE} 는 개발 서버입니다. 페이지를 연달아 열면 탭이 멈춰 시간 초과가 날 수 있으니 \`vite build && vite preview\` 에 대고 돌리세요.`);
const fail = (m: string) => {
  failures.push(m);
  console.log(`  ✗ ${m}`);
};
const ok = (m: string) => console.log(`  ✓ ${m}`);
// SMOKE_SECTION=<▸ 제목 일부>[,…] 이면 그 묶음만 돈다 — 고치는 중에 한 묶음만 다시 볼 때 (SMOKE_ONLY 와 함께 쓸 수 있다)
const SECTIONS = process.env.SMOKE_SECTION?.split(',').map((x) => x.trim()).filter(Boolean);
const sectionsHit = new Set<string>();
const section = (title: string) => {
  if (SECTIONS && !SECTIONS.some((x) => title.includes(x))) return false;
  for (const x of SECTIONS ?? []) if (title.includes(x)) sectionsHit.add(x);
  console.log(`▸ ${title}`);
  return true;
};
// 묶음(▸ 줄)마다 걸린 시간을 남긴다 — 어디가 느린지 봐야 나눠 돌릴 곳을 고를 수 있다
const timings: [string, number][] = [];
{
  const log = console.log.bind(console);
  const t0 = Date.now();
  let start = t0;
  console.log = (...a: unknown[]) => {
    if (typeof a[0] === 'string' && a[0].startsWith('▸')) {
      const now = Date.now();
      if (timings.length) timings.at(-1)![1] = now - start;
      timings.push([a[0].slice(2, 60), 0]);
      start = now;
    }
    log(...a);
  };
  process.on('exit', () => {
    if (timings.length) timings.at(-1)![1] = Date.now() - start;
    log(`\n⏱ 묶음별 시간 (긴 순, 모두 ${((Date.now() - t0) / 60000).toFixed(1)}분)`);
    for (const [name, ms] of [...timings].sort((x, y) => y[1] - x[1])) log(`  ${(ms / 1000).toFixed(0).padStart(5)}초  ${name}`);
  });
}

const pagesDir = new URL('../src/pages/', import.meta.url).pathname;
const pagePaths: string[] = [];
for (const d of await readdir(pagesDir, { withFileTypes: true })) {
  if (!d.isDirectory()) continue;
  for (const f of await readdir(join(pagesDir, d.name))) {
    const m = /^(.+)\.page\.tsx$/.exec(f);
    if (m) pagePaths.push(`/${d.name}/${m[1]!.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()}`);
  }
}
const targets = ONLY?.length ? pagePaths.filter((p) => ONLY.some((o) => p.includes(o))) : pagePaths;
const onlyMissed = ONLY?.filter((o) => !pagePaths.some((p) => p.includes(o))) ?? [];
if (onlyMissed.length) fail(`SMOKE_ONLY 에 맞는 페이지가 없음: ${onlyMissed.join(', ')}`);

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
      // 탭이 가끔 통째로 멈춰 main 을 30초 안에 못 그린다(어느 페이지든) — 다시 열면 뜬다, 세 번째도 안 되면 진짜 문제로 본다
      // hako-debt: 멈춤의 원인(탭 수 · 부하)은 못 가렸다, 다시 엶 줄이 자주 보이면 SMOKE_LANES=1 로 견줘 원인부터
      if (attempt >= 2 || !/destroyed|navigat|Timeout/i.test((e as Error).message)) {
        // 어느 페이지·폭에서 멈췄는지 남긴다 — 스택만으로는 반복문 안의 어느 페이지인지 알 수 없다
        const v = page.viewportSize();
        throw new Error(`go(${path}) 실패 — 폭 ${v?.width}×${v?.height}, 시도 ${attempt + 1}, 지금 주소 ${page.url()}: ${(e as Error).message.split('\n')[0]}`, { cause: e });
      }
      console.log(`  · ${path} ${/Timeout/i.test((e as Error).message) ? '시간 초과' : '다시 불러옴'} — 다시 엶 (시도 ${attempt + 2})`);
    }
  }
}

// 서로 상관없는 페이지들을 탭(컨텍스트) 여러 개에 나눠 돈다 — 레이아웃 상자만 재는 검사용. 시간 · 움직임 프레임을 재는 검사는 하나씩 돈다
const LANES = ((n) => (Number.isFinite(n) && n >= 1 ? Math.floor(n) : 4))(Number(process.env.SMOKE_LANES ?? NaN));
async function inLanes<T>(items: T[], make: () => ReturnType<typeof open>, fn: (page: Page, item: T, index: number) => Promise<void>) {
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(LANES, items.length) }, async () => {
      const lane = await make();
      try {
        while (next < items.length) {
          const i = next++;
          await fn(lane.page, items[i]!, i);
        }
      } finally {
        await lane.close();
      }
    }),
  );
}
// 움직임(끝없는 것 빼고)이 멎을 때까지만 기다린다 — 길어도 450ms, rAF 가 멈춘 탭에서도 600ms 면 끝난다
// hako-debt: JS(rAF)로 돌리는 레이아웃 움직임은 getAnimations 에 안 잡힌다, 그런 부품이 생기면 그 부품만 고정 대기로
const settle = (page: Page) =>
  page.evaluate(async () => {
    const frame = () => new Promise((r) => requestAnimationFrame(r));
    const run = async () => {
      await frame();
      await frame();
      const end = performance.now() + 450;
      const moving = () => document.getAnimations().some((a) => a.playState === 'running' && a.effect?.getComputedTiming().iterations !== Infinity);
      while (performance.now() < end && moving()) await frame();
    };
    await Promise.race([run(), new Promise((r) => setTimeout(r, 600))]);
  });
const byIndex = (rows: [number, string][]) => rows.sort((a, b) => a[0] - b[0]).map((r) => r[1]);

const shot = async (page: Page, name: string, fullPage = false) => {
  if (SHOTS) await page.screenshot({ path: join(SHOTS, `site-${name}.png`), fullPage });
};

const html = (page: Page, attr: string) => page.evaluate((a) => document.documentElement.getAttribute(a), attr);
const cssVar = (page: Page, v: string) => page.evaluate((x) => getComputedStyle(document.documentElement).getPropertyValue(x).trim(), v);

// ───── Chromium (설치된 Chrome) ─────
const chrome = await chromium.launch(chromeLaunch);

if (section('내비게이션 · 콘솔')) {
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
  // 페이지마다 따로라 탭 여러 개에 나눠 연다 — 오류는 페이지 이름을 붙여 페이지 순서로 모은다
  const opened: Awaited<ReturnType<typeof open>>[] = [];
  const mode = { theme: 'light', season: 'spring', density: 'app', reducedMotion: false };
  const pageErrors: [number, string][] = [];
  const openLane = async () => {
    const lane = await open(chrome, 1440, 900, mode);
    opened.push(lane);
    return lane;
  };
  await inLanes(targets, openLane, async (pg, p, i) => {
    const laneErrors = opened.find((l) => l.page === pg)!.errors;
    const from = laneErrors.length;
    await go(pg, p);
    for (const m of laneErrors.slice(from)) pageErrors.push([i, `${p}: ${m}`]);
  });
  errors.push(...byIndex(pageErrors));
  if (errors.length) fail(`콘솔 오류 ${errors.length}건: ${errors.slice(0, 3).join(' | ')}`);
  else ok('모든 페이지에서 콘솔 오류 0');
  await close();
}

if (section('전역 토글')) {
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

/** 화면 모드 「시스템 설정」 — 기기 밝기(emulateMedia)를 첫 그림부터 따라가고, 테마 버튼 · 「라이트」로 고정하면 더는 따라가지 않는다. 예전 저장값은 그대로 */
async function themeModeChecks(browser: Browser, label: string) {
  const problems: string[] = [];
  const base = { season: 'spring', density: 'app', reducedMotion: false };
  const stored = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem('tenseigo.theme') ?? '{}') as Record<string, unknown>);
  // WebKit 은 emulateMedia 로 바꾼 기기 밝기를 0.4–0.6초 뒤에 알린다 — 바뀌어야 하면 그 값을 기다리고, 그대로여야 하면 넉넉히 기다린 뒤 본다
  const themeBecomes = async (page: Page, want: string) => {
    await page.waitForFunction((w) => document.documentElement.dataset.theme === w, want, { timeout: 2500 }).catch(() => {});
    return html(page, 'data-theme');
  };
  const quiet = (page: Page) => page.waitForTimeout(1200);
  {
    // 저장된 theme 이 dark 여도 system 이면 기기(밝게)로 — 첫 화면 스크립트가 건 값을 앱 스크립트(module)가 돌기 전(interactive)에 붙잡는다
    const { page, errors, close } = await open(browser, 1280, 900, { ...base, theme: 'dark', themeMode: 'system' });
    await page.emulateMedia({ colorScheme: 'light' });
    await page.addInitScript(() =>
      document.addEventListener('readystatechange', () => {
        if (document.readyState === 'interactive') (window as unknown as { firstTheme: string }).firstTheme = document.documentElement.dataset.theme ?? '';
      }),
    );
    await go(page, '/actions/icon-button');
    const first = await page.evaluate(() => (window as unknown as { firstTheme: string }).firstTheme);
    if (first !== 'light') problems.push(`system · 기기 밝게인데 첫 그림이 ${first}`);
    const radio = (name: string) => page.locator('main').getByRole('radio', { name, exact: true });
    if ((await radio('시스템 설정').getAttribute('aria-checked')) !== 'true') problems.push('「시스템 설정」이 골라져 있지 않음');
    await page.emulateMedia({ colorScheme: 'dark' });
    if ((await themeBecomes(page, 'dark')) !== 'dark') problems.push(`기기를 어둡게 바꿨는데 ${await html(page, 'data-theme')}`);
    const s1 = await stored(page);
    if (s1.themeMode !== 'system' || s1.theme !== 'dark') problems.push(`따라간 뒤 저장값 ${JSON.stringify(s1)}`);
    if ((await page.locator('main').getByRole('button', { name: '다크 모드' }).getAttribute('aria-pressed')) !== 'true') problems.push('기기를 따라 어두워졌는데 테마 버튼이 꺼짐');
    // 테마 버튼 — 보이는 밝기(dark)의 반대로 고정
    await page.locator('main').getByRole('button', { name: '다크 모드' }).click();
    if ((await themeBecomes(page, 'light')) !== 'light' || (await radio('라이트').getAttribute('aria-checked')) !== 'true') problems.push(`system 중 테마 버튼 → ${await html(page, 'data-theme')} · 라이트 ${await radio('라이트').getAttribute('aria-checked')}`);
    await page.emulateMedia({ colorScheme: 'light' });
    await page.emulateMedia({ colorScheme: 'dark' });
    await quiet(page);
    if ((await html(page, 'data-theme')) !== 'light') problems.push('고정한 뒤에도 기기를 따라감');
    const s2 = await stored(page);
    if (s2.themeMode !== 'light' || s2.theme !== 'light') problems.push(`고정한 뒤 저장값 ${JSON.stringify(s2)} (고른 밝기는 themeMode 도 적어야 함)`);
    // 다시 시스템 설정 — 지금 기기(어둡게)로
    await radio('시스템 설정').click();
    if ((await themeBecomes(page, 'dark')) !== 'dark') problems.push(`「시스템 설정」을 다시 골랐는데 ${await html(page, 'data-theme')}`);
    await page.emulateMedia({ colorScheme: 'light' });
    if ((await themeBecomes(page, 'light')) !== 'light') problems.push('다시 고른 시스템 설정이 기기를 따라가지 않음');
    if (errors.length) problems.push(`콘솔 오류 ${errors.join(' | ')}`);
    await close();
  }
  {
    // 예전 저장값(밝기만) — 기기가 어두워도, 바뀌어도 그대로. 다른 버전이 적은 모르는 키는 지우지 않는다
    const { page, errors, close } = await open(browser, 1280, 900, { ...base, theme: 'light', smokeOther: 1 });
    await page.emulateMedia({ colorScheme: 'dark' });
    await go(page, '/actions/icon-button');
    await page.emulateMedia({ colorScheme: 'light' });
    await page.emulateMedia({ colorScheme: 'dark' });
    await quiet(page);
    if ((await html(page, 'data-theme')) !== 'light') problems.push(`예전 저장값 light 가 기기를 따라 ${await html(page, 'data-theme')}`);
    const s = await stored(page);
    if ('themeMode' in s || s.theme !== 'light') problems.push(`예전 저장값이 바뀜 ${JSON.stringify(s)}`);
    if (s.smokeOther !== 1) problems.push(`저장값의 모르는 키가 지워짐 ${JSON.stringify(s)}`);
    if (errors.length) problems.push(`콘솔 오류 ${errors.join(' | ')}`);
    await close();
  }
  {
    // 처음 연 사용자(저장값 없음) — 예전처럼 그때의 기기 밝기를 기억한다
    const { page, close } = await open(browser, 1280, 900);
    await page.emulateMedia({ colorScheme: 'dark' });
    await go(page, '/actions/icon-button');
    await page.emulateMedia({ colorScheme: 'light' });
    await quiet(page);
    const s = await stored(page);
    if ((await html(page, 'data-theme')) !== 'dark' || s.theme !== 'dark' || 'themeMode' in s) problems.push(`처음 연 사용자: ${await html(page, 'data-theme')} · 저장값 ${JSON.stringify(s)}`);
    await close();
  }
  if (problems.length) fail(`${label} 화면 모드: ${problems.join(', ')}`);
  else ok(`${label} 화면 모드: system 은 첫 그림부터 기기 밝기 · 기기가 바뀌면 따라감 · 테마 버튼은 보이는 밝기의 반대로 고정(themeMode 저장) · 「시스템 설정」으로 되돌림 · 예전 저장값과 처음 연 사용자는 그대로 · 모르는 키 남김`);
}

if (section('화면 모드 — 시스템 설정 (Chromium · WebKit)')) {
  await themeModeChecks(chrome, 'Chrome');
  try {
    const wk = await webkit.launch();
    await themeModeChecks(wk, 'WebKit');
    await wk.close();
  } catch (e) {
    fail(`WebKit 을 띄우지 못함 — npx playwright-core install webkit (${(e as Error).message.split('\n')[0]})`);
  }
}

if (section('전역 토스트')) {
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
  // 화면에 붙은(fixed) 요소와 그 안쪽은 미리보기 칸이 아니라 화면 기준이다 (BackToTop 등)
  // hako-debt: transform · contain 조상에 갇힌 fixed 도 건너뛴다, fixed 예제가 미리보기 안에 생기면 조상 상자와 겹치는지까지 본다
  const pinned = (e: Element, root: Element) => {
    for (let a: Element | null = e; a && a !== root; a = a.parentElement) if (getComputedStyle(a).position === 'fixed') return true;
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
      if (e.closest('[popover], dialog, .furi-r') || pinned(e, root)) continue;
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
      if (!n.textContent?.trim() || !par || textSeen.has(par) || !visible(par) || par.closest('.furi-r, [popover], dialog') || pinned(par, root) || clipsX(par) || clippedBelow(par, root) || seen.has(par)) continue;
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

if (section('가로 넘침 (1440 · 1024 · 768 · 390 · 320 — 320 은 백오피스 빼고)')) for (const width of [1440, 1024, 768, 390, 320]) {
  // 320 은 미리보기 안까지 재므로 움직임을 끈다 — 도장처럼 커졌다 돌아오는 중간 모습을 넘침으로 읽지 않게
  const mode = width === 320 ? { theme: 'light', season: 'spring', density: 'app', reducedMotion: true } : undefined;
  const { page, close } = await open(chrome, width, 900, mode);
  const badRows: [number, string][] = [];
  // 백오피스는 데스크톱 화면이라 가장 좁은 폰(320)을 목표로 하지 않는다
  const list = ['/', ...(width === 320 ? targets.filter((p) => !p.startsWith('/backoffice/')) : targets)];
  const insideRows: [number, string][] = [];
  let previewRoots = 0;
  await inLanes(list, () => open(chrome, width, 900, mode), async (pg, p, i) => {
    await go(pg, p);
    const o = await pg.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
    if (o.sw > o.cw) badRows.push([i, `${p} (${o.sw} > ${o.cw})`]);
    // 미리보기 상자는 overflow-hidden 이라 안에서 삐져나온 것이 문서 넘침에 잡히지 않는다 — 상자 안을 따로 본다
    if (width === 320) {
      const r = await pg.evaluate(previewOverflow);
      previewRoots += r.roots;
      for (const m of r.issues) insideRows.push([i, `${p} ${m}`]);
    }
  });
  const bad = byIndex(badRows);
  const inside = byIndex(insideRows);
  if (bad.length) fail(`${width}px 가로 넘침: ${bad.join(', ')}`);
  else ok(`${width}px — ${list.length}페이지 넘침 없음`);
  if (width === 320) {
    // 미리보기 칸을 하나도 못 찾으면 검사가 아무것도 안 본 것이다 — 통과로 치지 않는다
    // SMOKE_ONLY 가 백오피스 페이지만 고르면 320 에서 볼 페이지가 없으니 이 검사를 건너뛴다
    if (list.length === 1) console.log('  · 320px 미리보기 안 넘침 — 고른 페이지가 모두 백오피스라 건너뜀');
    else if (!previewRoots) fail('320px 미리보기 칸([data-preview])을 하나도 찾지 못함 — kit 의 Example · VariantGrid 표시가 빠졌는지 확인');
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

if (section('누를 때 이웃 들썩임 (0.5px)')) {
  const pressMode = { theme: 'light', season: 'spring', density: 'app', reducedMotion: false };
  const { page, close } = await open(chrome, 1440, 900, pressMode);
  let checked = 0;
  let grabbedCount = 0;
  let restlessCount = 0;
  const shifted: [number, string][] = [];
  await inLanes(targets, () => open(chrome, 1440, 900, pressMode), async (pg, p, pi) => {
    await go(pg, p);
    const count = await pg.locator('main figure button').count();
    let reloads = 0;
    for (let i = 0; i < count; i++) {
      try {
        const btn = pg.locator('main figure button').nth(i);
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
        const diff = (a: Record<string, number[]>, b: Record<string, number[]>) =>
          Math.max(0, ...Object.entries(a).flatMap(([k, row]) => (b[k] ? row.map((v, j) => Math.abs(v - b[k]![j]!)) : [])));
        await btn.scrollIntoViewIfNeeded();
        // 「누르기 전」은 가만히 있는 모습이어야 한다 — 끌어와서 시작한 등장 움직임(FeatureCard)이나 스스로 글을 늘리는 부품(TypewriterText)이 멎을 때까지 본다
        await settle(pg);
        let before = await snap();
        let restless = true;
        for (let k = 0; k < 6 && restless; k++) {
          await pg.waitForTimeout(150);
          const again = await snap();
          restless = diff(before.boxes, again.boxes) > 0.5;
          before = again;
        }
        if (restless) {
          restlessCount++;
          continue;
        }
        const handle = await btn.elementHandle();
        const r = (await btn.boundingBox())!;
        // 누름 모양(:active · 포커스 · 눌림 색)만 본다 — click 은 막아 「이전 달」·「카드 추가」처럼 내용을 바꾸는 게 일인 동작은 재지 않는다 (pointerdown 처리기는 그대로 돈다).
        // hako-debt: click 뒤 선택 상태(aria-pressed · aria-checked · 탭 · 라디오)로 이웃이 들썩이는 것은 안 본다, 그런 회귀가 나면 토글 버튼만 click 을 허용하고 바뀌는 내용은 data-smoke-dynamic 으로 뺀다
        await pg.evaluate(() => {
          const w = window as unknown as { __noClick?: (e: Event) => void; __pid?: number };
          w.__noClick = (e) => (e.stopPropagation(), e.preventDefault());
          window.addEventListener('click', w.__noClick, true);
          window.addEventListener('pointerdown', (e) => (w.__pid = e.pointerId), { capture: true, once: true });
        });
        await pg.mouse.move(r.x + r.width / 2, r.y + r.height / 2);
        await pg.mouse.down();
        await pg.waitForTimeout(60);
        const during = await snap();
        // 누르자마자 포인터를 붙잡는 부품(Kanban 손잡이로 들기 · IndexBar 훑기)은 누름이 곧 동작이라 움직이는 게 맞다 — 재지 않는다
        // hako-debt: 이런 손잡이의 누름 모양 들썩임은 이 검사가 못 본다, 끄는 부품이 늘면 부품별 검사로
        const grabbed = await handle!.evaluate((b) => {
          const id = (window as unknown as { __pid?: number }).__pid;
          for (let e: Element | null = b; e; e = e.parentElement) if (id !== undefined && e.hasPointerCapture(id)) return true;
          return false;
        });
        await pg.mouse.up();
        // 뗀 뒤 움직임(끝없는 것 빼고)이 멎을 때까지만 기다린다 — 길어도 450ms
        await settle(pg);
        // 손을 뗀 자리가 버튼 밖이면 click 이 안 생긴다 — 막는 처리기를 남겨 두지 않는다
        await pg.evaluate(() => window.removeEventListener('click', (window as unknown as { __noClick: (e: Event) => void }).__noClick, true));
        // pointerdown 에서 스스로 사라지는 버튼이면 뒤 상자를 잴 수 없다 — 누르는 동안만 본다
        const removed = !(await handle!.evaluate((b) => b.isConnected));
        const after = removed ? during : await snap();
        const d = Math.max(diff(before.boxes, during.boxes), diff(before.boxes, after.boxes));
        if (grabbed) {
          grabbedCount++;
          continue;
        }
        checked++;
        if (d > 0.5) shifted.push([pi, `${p} 「${name}」 누름 중/후 레이아웃 이동 ${d}px`]);
      } catch (e) {
        // 다른 사람이 공용 파일을 고치면 Vite 가 페이지를 통째로 다시 불러온다 — 다시 열고 다음 버튼부터 이어 간다
        if (!/destroyed|navigat|detached|Target closed/i.test((e as Error).message) || ++reloads > 5) throw e;
        console.log(`  · ${p} 다시 불러옴 (버튼 ${i + 1}) — 이어서 검사`);
        await go(pg, p);
      }
    }
  });
  for (const m of byIndex(shifted)) fail(m);
  ok(`버튼 ${checked}개 누름 검사 완료` + (grabbedCount ? ` (누르면 바로 붙잡는 손잡이 ${grabbedCount}개는 건너뜀)` : '') + (restlessCount ? ` (1초 넘게 스스로 움직이는 미리보기의 버튼 ${restlessCount}개는 건너뜀)` : ''));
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

if (section('겹침 안의 고르기 (대화창 · 옆 시트 × 밝게 · 어둡게)')) {
  // 목록·달력·메뉴가 모달(showModal) 위에 떠서 실제로 눌리는지 — body 로 빼던 때는 대화창 아래에 깔려 보이지 않았다
  const onTop = (l: import('playwright-core').Locator) =>
    l.evaluate((el) => {
      const r = el.getBoundingClientRect();
      const hit = document.elementFromPoint(r.left + Math.min(24, r.width / 2), r.top + Math.min(24, r.height / 2));
      return !!hit && el.contains(hit);
    });
  const browser = await chromium.launch(chromeLaunch);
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

    // 보낸 뒤 포커스 (#15) — 기본은 Enter · 보내기 버튼 어느 쪽이든 칸으로
    const focusedIn = (l: typeof field) => l.evaluate((t) => document.activeElement === t);
    const plain = page.locator('main figure').filter({ hasText: '답변 예시 · 마이크' }).first();
    await plain.scrollIntoViewIfNeeded();
    const plainField = plain.locator('textarea');
    await plainField.fill('はい');
    await plainField.press('Enter');
    if (!(await focusedIn(plainField))) problems.push('기본: Enter 로 보낸 뒤 포커스가 칸에 없음');
    await plainField.fill('はい');
    await plain.getByRole('button', { name: '보내기' }).click();
    if (!(await focusedIn(plainField))) problems.push('기본: 보내기 버튼으로 보낸 뒤 포커스가 칸에 없음');
    // refocusOnSend={false} — Enter · 버튼을 눌러 보내면 칸에서 빠지고(키보드가 내려감), 키보드로 버튼을 눌렀으면 칸으로
    const off = page.locator('[data-smoke-refocus]');
    await off.scrollIntoViewIfNeeded();
    const offField = off.locator('textarea');
    const offSend = off.getByRole('button', { name: '보내기' });
    await offField.fill('はい');
    await offField.press('Enter');
    if (await focusedIn(offField)) problems.push('refocusOnSend=false: Enter 로 보낸 뒤에도 칸에 포커스');
    await offField.fill('はい');
    await offField.focus();
    await offSend.click();
    if (await focusedIn(offField)) problems.push('refocusOnSend=false: 보내기 버튼을 누른 뒤에도 칸에 포커스');
    await offField.fill('はい');
    await offSend.focus();
    await page.keyboard.press('Enter');
    if (!(await focusedIn(offField))) problems.push('refocusOnSend=false: 키보드로 보내기 버튼을 누른 뒤 포커스가 칸으로 오지 않음 (꺼진 버튼에서 잃음)');
    if ((await off.locator('ul li.self-end').count()) !== 3) problems.push(`refocusOnSend=false: 보낸 말이 ${await off.locator('ul li.self-end').count()}개 (3개여야 함)`);
    // 칩 — 키보드로 누르면 칸으로(꺼지는 칩에서 포커스를 잃지 않게), 마우스로 누르면 그 자리(칸으로 오면 휴대폰 키보드가 다시 뜬다)
    const chip = off.getByRole('button', { name: 'はい', exact: true });
    await chip.focus();
    await page.keyboard.press('Enter');
    if (!(await focusedIn(offField))) problems.push('refocusOnSend=false: 키보드로 칩을 누른 뒤 포커스가 칸으로 오지 않음');
    await chip.click();
    if (await focusedIn(offField)) problems.push('refocusOnSend=false: 마우스로 칩을 누른 뒤 포커스가 칸으로 감 (그 자리에 둬야 함)');
    if ((await off.locator('ul li.self-end').count()) !== 5) problems.push(`refocusOnSend=false: 칩으로 보낸 뒤 보낸 말이 ${await off.locator('ul li.self-end').count()}개 (5개여야 함)`);
    // 'auto' — 마우스 화면((pointer: fine))이면 Enter 로 보낸 뒤 칸으로
    await off.getByRole('radio', { name: "'auto'", exact: true }).click();
    await offField.fill('はい');
    await offField.press('Enter');
    if (!(await focusedIn(offField))) problems.push("refocusOnSend='auto': 마우스 화면에서 Enter 로 보낸 뒤 칸에 포커스가 없음");
  } catch (e) {
    problems.push(`멈춤 — ${(e as Error).message.split('\n')[0]}`);
  }
  // 'auto' — 손가락 화면(hasTouch 면 Chromium · WebKit 모두 (pointer: coarse))에서는 보낸 뒤 칸에서 빠진다
  const touch = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
  try {
    await touch.addInitScript(() => localStorage.setItem('tenseigo.theme', JSON.stringify({ theme: 'light', season: 'spring', density: 'app', reducedMotion: true })));
    const tp = await touch.newPage();
    tp.setDefaultTimeout(8000);
    tp.on('pageerror', (e) => errors.push(e.message));
    await go(tp, '/learning/chat-composer');
    if (await tp.evaluate(() => matchMedia('(pointer: fine)').matches)) problems.push("손가락 화면 에뮬레이션이 (pointer: fine) — 'auto' 검사를 못 함");
    const off = tp.locator('[data-smoke-refocus]');
    await off.scrollIntoViewIfNeeded();
    await off.getByRole('radio', { name: "'auto'", exact: true }).tap();
    const f = off.locator('textarea');
    await f.fill('はい');
    await f.focus();
    await f.press('Enter');
    if (await f.evaluate((t) => document.activeElement === t)) problems.push("refocusOnSend='auto': 손가락 화면에서 Enter 로 보낸 뒤에도 칸에 포커스");
    await off.getByRole('button', { name: 'はい', exact: true }).tap();
    if (await f.evaluate((t) => document.activeElement === t)) problems.push("refocusOnSend='auto': 손가락 화면에서 칩을 누른 뒤 칸에 포커스");
  } catch (e) {
    problems.push(`손가락 화면 멈춤 — ${(e as Error).message.split('\n')[0]}`);
  }
  await touch.close();
  if (errors.length) problems.push(`콘솔 오류 ${errors.join(' | ')}`);
  if (problems.length) fail(`${label} 대화: ${problems.join(', ')}`);
  else ok(`${label} 대화: 앞쪽을 붙여도 보던 자리 그대로 · 한 번만 부름 · 「새 메시지 보기」 없음 · end 뒤 늘어난 수 읽음 · 칸이 줄어도 맨 아래 · 답 뒤 칸으로 포커스 · 남의 포커스를 빼앗지 않음 · 보낸 뒤 칸으로(refocusOnSend=false 면 빠짐, 키보드로 버튼 · 칩을 눌렀으면 칸으로, 마우스로 누른 칩은 그 자리, 'auto' 는 마우스 화면에서 칸 · 손가락 화면에서 빠짐)`);
  await close();
}

// 넓은 화면 가운데 칸(contentClassName, #39) — 굴림 칸은 상자 폭 그대로 · 칸과 입력 줄의 폭 · 가운데가 같음 · 여백에서 휠로 굴러감 ·
// 앞쪽을 붙여도 보던 자리 · 칸을 껐다 켠 뒤에도 스트리밍으로 길어지는 말을 따라 내려감
async function chatColumnChecks(browser: Browser, label: string) {
  const { page, errors, close } = await open(browser, 1440, 900, { theme: 'light', season: 'spring', density: 'app', reducedMotion: true });
  page.setDefaultTimeout(8000);
  const problems: string[] = [];
  try {
    await go(page, '/learning/chat-thread');
    const demo = page.locator('[data-smoke-column]');
    await demo.evaluate((d) => d.closest('figure')!.scrollIntoView({ block: 'center' }));
    await page.waitForTimeout(300);
    const geo = () =>
      demo.evaluate((d) => {
        const sc = d.querySelector('[role=log]')!.closest<HTMLElement>('.overflow-y-auto')!;
        const root = sc.parentElement!.parentElement!;
        const col = sc.firstElementChild!;
        // 입력 자리(shrink-0) > 테두리 칸 > ChatComposer
        const composer = root.lastElementChild!.firstElementChild!.firstElementChild!;
        const r = (e: Element) => e.getBoundingClientRect();
        const mid = (b: DOMRect) => b.left + b.width / 2;
        return {
          scRight: r(sc).right,
          rootRight: r(root).right - parseFloat(getComputedStyle(root).borderRightWidth),
          colW: r(col).width,
          colMax: parseFloat(getComputedStyle(col).maxWidth),
          composerW: r(composer).width,
          colMid: mid(r(col)),
          composerMid: mid(r(composer)),
          marginX: (r(sc).left + r(col).left) / 2,
          midY: r(sc).top + sc.clientHeight / 2,
        };
      });
    // 굴림 칸 — 맨 아래 · 맨 위로 보내거나(bottom · top) 값을 읽는다
    const scroller = (op: 'bottom' | 'top' | 'scrollTop' | 'scrollHeight' | 'gap') =>
      demo.evaluate((d, o) => {
        const sc = d.querySelector('[role=log]')!.closest<HTMLElement>('.overflow-y-auto')!;
        if (o === 'bottom') sc.scrollTop = sc.scrollHeight;
        if (o === 'top') sc.scrollTop = 0;
        return o === 'scrollHeight' ? sc.scrollHeight : o === 'gap' ? sc.scrollHeight - sc.scrollTop - sc.clientHeight : sc.scrollTop;
      }, op);
    const g = await geo();
    if (Math.abs(g.scRight - g.rootRight) > 1) problems.push(`굴림 칸 오른쪽 끝이 상자 안쪽 끝과 ${(g.rootRight - g.scRight).toFixed(1)}px 떨어짐`);
    if (Math.abs(g.colW - g.colMax) > 1) problems.push(`메시지 칸 폭 ${g.colW.toFixed(1)} (max-width ${g.colMax})`);
    if (Math.abs(g.colW - g.composerW) > 1) problems.push(`메시지 칸 폭 ${g.colW.toFixed(1)} ≠ 입력 줄 폭 ${g.composerW.toFixed(1)}`);
    if (Math.abs(g.colMid - g.composerMid) > 1) problems.push(`메시지 칸 가운데가 입력 줄 가운데와 ${(g.colMid - g.composerMid).toFixed(1)}px 어긋남`);

    // 왼쪽 여백에서 휠 — 그 자리가 굴림 칸이고 위로 굴러간다
    await scroller('bottom');
    await page.waitForTimeout(300);
    const st0 = await scroller('scrollTop');
    const hit = await page.evaluate(([x, y]) => !!document.elementFromPoint(x!, y!)?.matches('.overflow-y-auto'), [g.marginX, g.midY]);
    if (!hit) problems.push('왼쪽 여백 자리가 굴림 칸이 아님');
    await page.mouse.move(g.marginX, g.midY);
    await page.mouse.wheel(0, -240);
    await page.waitForTimeout(500);
    const st1 = await scroller('scrollTop');
    if (!(st1 < st0 - 1)) problems.push(`왼쪽 여백에서 휠을 굴려도 굴러가지 않음 (${st0} → ${st1})`);

    // 앞쪽 불러오기 — 붙인 뒤 보던 말이 제자리
    await scroller('top');
    await page.waitForTimeout(100);
    // 붙기 전 앞쪽 말 수를 함께 받아, 마운트 때 미리 불러온 묶음이 있어도 실제로 붙는 순간을 지나서 잰다
    const { top: top0, n: older0 } = await demo.evaluate((d) => {
      const a = d.querySelector<HTMLElement>('[role=log] > *')!;
      a.dataset.smokeAnchor = '1';
      return { top: a.getBoundingClientRect().top, n: d.querySelector('[role=log]')?.previousElementSibling?.childElementCount ?? 0 };
    });
    await page.waitForFunction((n) => (document.querySelector('[data-smoke-column] [role=log]')?.previousElementSibling?.childElementCount ?? 0) > n, older0);
    await page.waitForTimeout(400);
    const top1 = await demo.evaluate((d) => d.querySelector('[data-smoke-anchor]')!.getBoundingClientRect().top);
    if (Math.abs(top1 - top0) > 1) problems.push(`가운데 칸에서 앞쪽을 붙인 뒤 보던 말이 ${(top1 - top0).toFixed(1)}px 움직임`);

    // 칸을 껐다 켠 뒤(켬 → 끔 → 켬) 스트리밍 — 같은 말풍선이 길어져도 맨 아래를 따라간다
    // hako-debt: 데모가 칸을 준 채 시작해 「안 줌 → 줌」 첫 감싸기(log 를 다시 만드는 경우)의 ResizeObserver 재연결은 이 단계가 못 본다, 그 회귀가 나오면 key 로 새로 띄우는 숨은 버튼을 더해 검사한다
    for (let i = 0; i < 2; i++) {
      await demo.evaluate((d) => d.querySelector<HTMLButtonElement>('[data-smoke-column-toggle]')!.click());
      await page.waitForTimeout(200);
    }
    if (Math.abs((await geo()).colW - g.colW) > 1) problems.push('칸을 다시 켰는데 폭이 처음과 다름');
    await scroller('bottom');
    await page.waitForTimeout(300);
    await demo.locator('textarea').fill('うん！');
    await demo.locator('textarea').press('Enter');
    await page.waitForSelector('[data-smoke-column="streaming"]', { timeout: 4000 });
    const h0 = await scroller('scrollHeight');
    await page.waitForSelector('[data-smoke-column="idle"]', { timeout: 6000 });
    await page.waitForTimeout(400);
    const grown = (await scroller('scrollHeight')) - h0;
    const gap = await scroller('gap');
    if (grown < 20) problems.push(`스트리밍으로 ${grown}px 만 길어짐 — 검사가 그 경우를 못 봄`);
    else if (gap > 1) problems.push(`칸을 껐다 켠 뒤 스트리밍으로 ${grown}px 길어진 말을 따라가지 않음 (맨 아래에서 ${gap.toFixed(1)}px)`);
  } catch (e) {
    problems.push(`멈춤 — ${(e as Error).message.split('\n')[0]}`);
  }
  if (errors.length) problems.push(`콘솔 오류 ${errors.join(' | ')}`);
  if (problems.length) fail(`${label} 가운데 칸: ${problems.join(', ')}`);
  else ok(`${label} 가운데 칸: 굴림 칸은 상자 끝까지 · 칸과 입력 줄의 폭 · 가운데 같음 · 여백에서 휠로 굴러감 · 앞쪽을 붙여도 보던 자리 · 칸을 껐다 켠 뒤에도 스트리밍을 따라 내려감`);
  await close();
}

// 새 말 등장(animateNew) — 매 프레임 줄마다 투명도 · 세로 이동을 적어, 뒤에 붙은 말만 · 차례로 · 줄 높이 그대로 움직이는지 본다
async function chatAnimateChecks(browser: Browser, label: string) {
  const problems: string[] = [];
  for (const reduced of [false, true]) {
    const { page, errors, close } = await open(browser, 1280, 900, { theme: 'light', season: 'spring', density: 'app', reducedMotion: reduced });
    page.setDefaultTimeout(8000);
    const tag = reduced ? '동작 줄이기' : '움직임';
    try {
      await go(page, '/learning/chat-thread');
      const demo = page.locator('[data-smoke-animate]');
      await demo.evaluate((d) => d.parentElement!.closest('figure')!.scrollIntoView({ block: 'center' }));
      await page.waitForTimeout(300);
      // 줄마다 { 첫 본 시각, 투명도들, 세로 이동들, 레이아웃 높이들, 처음 볼 때 걸린 움직임 } — data-smoke-row 로 줄을 구별한다
      const sample = (root: string) =>
        page.evaluate((sel) => {
          const w = window as unknown as { __rows: Record<string, { t0: number; op: number[]; ty: number[]; h: number[]; seenAt: number[]; busy?: boolean; anim?: { fill: string; delay: number; op0: number; tf0: string; ct0: number } | null }>; __stop: boolean; __gap: number[] };
          w.__rows = {};
          w.__gap = [];
          w.__stop = false;
          let n = 0;
          const log = document.querySelector(sel)!.querySelector('[role=log]')!;
          const sc = log.parentElement!;
          const tick = () => {
            const now = performance.now();
            // 앞에 붙인 말 칸(log 바로 앞 div)과 log 의 줄들
            const before = log.previousElementSibling?.tagName === 'DIV' ? [...log.previousElementSibling.children] : [];
            for (const row of [...before, ...log.children] as HTMLElement[]) {
              const id = (row.dataset.smokeRow ??= String(n++));
              const cs = getComputedStyle(row);
              const ty = cs.transform === 'none' ? 0 : new DOMMatrixReadOnly(cs.transform).m42;
              let r = w.__rows[id];
              if (!r) {
                // 프레임 시각과 무관하게 판정하려고 처음 볼 때 걸린 움직임의 설정과 그때의 진행 시각(아직 시작 전이면 null → 0)을 읽는다
                const a = row.getAnimations()[0];
                const t = a?.effect?.getTiming();
                const k0 = a ? (a.effect as KeyframeEffect).getKeyframes()[0] : undefined;
                r = w.__rows[id] = { t0: now, op: [], ty: [], h: [], seenAt: [], anim: a && t && k0 ? { fill: String(t.fill), delay: Number(t.delay), op0: Number(k0.opacity), tf0: String(k0.transform ?? 'none'), ct0: Number(a.currentTime ?? 0) } : null };
              }
              r.op.push(+cs.opacity);
              r.ty.push(ty);
              r.h.push(row.offsetHeight);
              r.seenAt.push(now);
              if (row.getAttribute('aria-busy') === 'true') r.busy = true;
            }
            w.__gap.push(sc.scrollHeight - sc.scrollTop - sc.clientHeight);
            if (!w.__stop) requestAnimationFrame(tick);
          };
          tick();
        }, root);
      const collect = () =>
        page.evaluate(() => {
          const w = window as unknown as { __rows: Record<string, { t0: number; op: number[]; ty: number[]; h: number[]; seenAt: number[]; busy?: boolean; anim?: { fill: string; delay: number; op0: number; tf0: string; ct0: number } | null }>; __stop: boolean; __gap: number[] };
          w.__stop = true;
          return { rows: w.__rows, gap: w.__gap };
        });
      const inlineLeft = (root: string) => page.evaluate((sel) => [...document.querySelectorAll<HTMLElement>(`${sel} [role=log] > div`)].filter((r) => r.style.opacity || r.style.transform).length, root);

      // 1) 처음 그림은 움직이지 않고, 보낸 말 하나 + 한 번에 온 답 둘만 움직인다
      await sample('[data-smoke-animate]');
      const field = demo.locator('textarea');
      await field.fill('テスト');
      await field.press('Enter');
      await demo.locator('textarea:disabled').waitFor({ timeout: 3000 });
      await demo.locator('textarea:enabled').waitFor({ timeout: 4000 });
      await page.waitForTimeout(900);
      const got = await collect();
      const rows = Object.values(got.rows).sort((a, b) => a.t0 - b.t0);
      const first = rows.filter((r) => r.t0 === rows[0]!.t0);
      const added = rows.filter((r) => r.t0 !== rows[0]!.t0);
      const moved = (r: (typeof rows)[number]) => r.op.some((x) => x < 0.99) || r.ty.some((y) => Math.abs(y) > 0.1);
      if (first.some(moved)) problems.push(`${tag}: 처음 그린 말이 움직임`);
      if (added.length !== 3) problems.push(`${tag}: 새로 붙은 말이 ${added.length}개 (3개여야 함)`);
      // 보낸 말은 혼자 온 묶음(차례 0), 두 답은 한 묶음(차례 0 · 1)
      const order = [0, 0, 1];
      for (const [i, r] of added.entries()) {
        // 첫 모양 · 기다림은 프레임 시각과 무관하게 걸린 움직임의 설정으로 본다 — fill backwards 라야 늦게 들어오는 줄이 기다리는 동안 옅은 채 아래에 있다
        const want = { fill: 'backwards', delay: Math.min((order[i] ?? 0) * motionTokens.stagger, motionTokens.duration.base), op0: 0, tf0: reduced ? 'none' : 'translateY(8px)' };
        if (!r.anim) problems.push(`${tag}: 새 말 ${i + 1} 에 등장 움직임이 걸리지 않음`);
        else if (r.anim.fill !== want.fill || r.anim.delay !== want.delay || r.anim.op0 !== want.op0 || r.anim.tf0.replace(/\s/g, '') !== want.tf0) problems.push(`${tag}: 새 말 ${i + 1} 의 움직임 설정이 다름 (${JSON.stringify({ ...r.anim, ct0: undefined })}, 기대 ${JSON.stringify(want)})`);
        // 번쩍임 = 첫 프레임에 이미 다 보임. 처음 본 때가 기다림 안(진행 시각 < delay)이면 fill backwards 로 투명 · 8px 아래가 정해져 있으니 엄격히, 이미 지났으면(느린 첫 프레임) 「덜 보임」이면 통과
        const waiting = r.anim !== null && r.anim !== undefined && want.delay > 0 && r.anim.ct0 < want.delay;
        if (r.op[0]! >= 0.99) problems.push(`${tag}: 새 말 ${i + 1} 이 첫 프레임에 이미 보임(번쩍임, 투명도 ${r.op[0]})`);
        if (waiting && r.op[0]! > 0.01) problems.push(`${tag}: 늦게 들어오는 새 말 ${i + 1} 이 기다리는 동안 보임(첫 프레임 투명도 ${r.op[0]})`);
        if (waiting && !reduced && r.ty[0]! < 7.5) problems.push(`${tag}: 늦게 들어오는 새 말 ${i + 1} 이 기다리는 동안 8px 아래에 있지 않음 (${r.ty[0]!.toFixed(1)})`);
        if (!r.op.some((x) => x < 0.99)) problems.push(`${tag}: 새 말 ${i + 1} 이 옅었다 나타나지 않음`);
        if (Math.abs(r.op.at(-1)! - 1) > 0.01 || Math.abs(r.ty.at(-1)!) > 0.1) problems.push(`${tag}: 새 말 ${i + 1} 이 제자리 · 또렷함에서 멈추지 않음`);
        if (new Set(r.h).size > 1) problems.push(`${tag}: 새 말 ${i + 1} 의 줄 높이가 움직이는 동안 바뀜 (${[...new Set(r.h)].join(',')})`);
        const maxTy = Math.max(...r.ty);
        if (reduced && r.ty.some((y) => Math.abs(y) > 0.1)) problems.push(`${tag}: 새 말 ${i + 1} 이 이동함 (투명도만이어야 함)`);
        if (!reduced && (maxTy < 0.5 || maxTy > 8.5)) problems.push(`${tag}: 새 말 ${i + 1} 이 아래에서 8px 안쪽으로 올라오지 않음 (최대 ${maxTy.toFixed(1)})`);
      }
      // 한 번에 온 두 답 — 같은 프레임끼리 견주어 둘째가 첫째를 앞서지 않고, 뒤처진 프레임이 있다(30ms 차이라 「반쯤 보인 시각」 비교는 느린 프레임 하나에 같아질 수 있다)
      if (added.length === 3) {
        const [r1, r2] = [added[1]!, added[2]!];
        const pairs = r1.op.map((o, k) => [o, r2.op[k]] as const).filter((x): x is readonly [number, number] => x[1] !== undefined);
        if (pairs.some(([o1, o2]) => o2 > o1 + 0.01) || !pairs.some(([o1, o2]) => o2 < o1 - 0.01)) problems.push(`${tag}: 한 번에 온 두 말이 차례로 늦게 들어오지 않음`);
      }
      if (got.gap.at(-1)! > 1) problems.push(`${tag}: 새 말이 붙은 뒤 맨 아래에서 ${got.gap.at(-1)!.toFixed(1)}px 떨어짐`);
      if (await demo.getByRole('button', { name: '새 메시지 보기' }).count()) problems.push(`${tag}: 맨 아래에 있는데 「새 메시지 보기」가 뜸`);
      if (await inlineLeft('[data-smoke-animate]')) problems.push(`${tag}: 움직임이 끝난 뒤 줄에 인라인 opacity · transform 이 남음`);

      // 2) 앞쪽 불러오기로 앞에 붙인 말은 animateNew 여도 움직이지 않는다
      const older = page.locator('[data-smoke-older-calls]');
      await older.evaluate((d) => d.parentElement!.closest('figure')!.scrollIntoView({ block: 'center' }));
      await page.waitForTimeout(300);
      await sample('[data-smoke-older-calls]');
      await older.evaluate((d) => {
        d.querySelector('[role=log]')!.parentElement!.scrollTop = 0;
      });
      await page.waitForFunction(() => (document.querySelector('[data-smoke-older-calls] [role=log]')?.previousElementSibling?.childElementCount ?? 0) >= 10);
      await page.waitForTimeout(600);
      const pre = await collect();
      const preMoved = Object.values(pre.rows).filter((r) => r.op.some((x) => x < 0.99) || r.ty.some((y) => Math.abs(y) > 0.1)).length;
      if (preMoved) problems.push(`${tag}: 앞에 붙인 말 ${preMoved}개가 움직임`);

      // 3) 임시 줄(transient) — 맨 끝 뼈대가 떠 있는 동안 그 앞에 한 줄씩 붙는 말도 올라오고, 이미 뜬 뼈대는 같은 id 로 결과가 되어도 다시 움직이지 않는다
      const tr = page.locator('[data-smoke-transient]');
      await tr.evaluate((d) => d.parentElement!.closest('figure')!.scrollIntoView({ block: 'center' }));
      await page.waitForTimeout(300);
      await sample('[data-smoke-transient]');
      await tr.locator('textarea').fill('窓を開けてもいいですか？');
      await tr.locator('textarea').press('Enter');
      await tr.locator('textarea:disabled').waitFor({ timeout: 3000 });
      await tr.locator('textarea:enabled').waitFor({ timeout: 6000 });
      await page.waitForTimeout(700);
      const tg = Object.values((await collect()).rows).sort((a, b) => a.t0 - b.t0);
      const tAdded = tg.filter((r) => r.t0 !== tg[0]!.t0);
      const skel = tAdded.filter((r) => r.busy);
      const real = tAdded.filter((r) => !r.busy);
      const dips = (r: (typeof tg)[number]) => r.op.filter((x, k) => x < 0.99 && (k === 0 || r.op[k - 1]! >= 0.99)).length;
      if (skel.length !== 1) problems.push(`${tag}: 임시 줄(aria-busy)이 ${skel.length}개 (1개여야 함)`);
      else if (dips(skel[0]!) > 1) problems.push(`${tag}: 이미 뜬 임시 줄이 결과로 풀리며 다시 움직임 (${dips(skel[0]!)}번)`);
      if (real.length !== 4) problems.push(`${tag}: 임시 줄 예제에서 새로 붙은 말이 ${real.length}개 (보낸 말 + 채점 말 셋 = 4개여야 함)`);
      const still = real.filter((r) => r.op[0]! >= 0.99 || !r.op.some((x) => x < 0.99)).length;
      if (still) problems.push(`${tag}: 임시 줄 앞에 붙은 말 ${still}개가 올라오지 않고 툭 나타남`);
      if (await tr.locator('[role=log] > div[aria-busy]').count()) problems.push(`${tag}: 결과로 풀린 뒤에도 aria-busy 가 남음`);

      // 3-1) 위로 올려 둔 채 — 아무것도 안 붙으면 「새 메시지 보기」가 없고, 뼈대 앞에 말이 붙거나 그 자리에서 결과로 풀리면 뜬다. 뼈대만 생기고 사라질 때는 chatThread.test.ts 의 listChange 단위 테스트가 본다(보내기는 내 말과 뼈대를 맨 아래에서 함께 붙여 여기선 그 장면을 못 만든다)
      if (!reduced) {
        const unread = tr.getByRole('button', { name: '새 메시지 보기' });
        const up = () =>
          tr.evaluate((d) => {
            const sc = d.querySelector('[role=log]')!.parentElement!;
            sc.scrollTop = 0;
            return sc.scrollHeight - sc.clientHeight;
          });
        const plain = () => tr.evaluate((d) => d.querySelectorAll('[role=log] > div:not([aria-busy])').length);
        // 뼈대 앞에 붙은 말
        await tr.locator('textarea').fill('もう一度');
        await tr.locator('textarea').press('Enter');
        await tr.locator('textarea:disabled').waitFor({ timeout: 3000 });
        if ((await up()) < 50) problems.push(`${tag}: 임시 줄 예제가 위로 올릴 만큼 길지 않음`);
        await page.waitForTimeout(250);
        if (await unread.count()) problems.push(`${tag}: 보낸 뒤 위로 올렸을 뿐 아무것도 안 붙었는데 「새 메시지 보기」가 뜸`);
        if (!(await unread.waitFor({ timeout: 2000 }).then(() => true, () => false))) problems.push(`${tag}: 위로 올려 둔 채 뼈대 앞에 붙은 말에 「새 메시지 보기」가 안 뜸`);
        await tr.locator('textarea:enabled').waitFor({ timeout: 6000 });
        if (await unread.count()) await unread.click();
        await page.waitForTimeout(500);
        // 그 자리에서 풀린 결과 — 줄 수 · 끝 id 가 그대로라 임시 줄을 뺀 목록으로만 알 수 있다
        const base = await plain();
        await tr.locator('textarea').fill('もう一度');
        await tr.locator('textarea').press('Enter');
        await tr.locator('textarea:disabled').waitFor({ timeout: 3000 });
        await page.waitForFunction((n) => document.querySelectorAll('[data-smoke-transient] [role=log] > div:not([aria-busy])').length >= n, base + 4, { timeout: 4000 });
        await up();
        await page.waitForTimeout(250);
        if (await unread.count()) problems.push(`${tag}: 새로 붙은 것 없이 위로 올렸는데 「새 메시지 보기」가 뜸`);
        await tr.locator('textarea:enabled').waitFor({ timeout: 3000 });
        await page.waitForTimeout(300);
        if (!(await unread.count())) problems.push(`${tag}: 위로 올려 둔 채 그 자리에서 결과로 풀렸는데 「새 메시지 보기」가 안 뜸`);
      }

      // 4) pending — 말풍선 바탕 · 대사 글자만 옅고(얼굴 · 이름 묶음은 그대로) 숨은 글자로 읽으며, 빼도 줄 높이가 그대로(들썩임 없음). 받아 적는 동안은 aria-busy
      if (reduced) {
        const pend = page.locator('main figure').filter({ hasText: '보내는 중 · 받아 적는 중 옅게' }).first();
        await pend.scrollIntoViewIfNeeded();
        const last = () =>
          pend.evaluate((f) => {
            const row = [...f.querySelectorAll<HTMLElement>('[role=log] > div')].at(-1)!;
            const group = row.querySelector<HTMLElement>('[role=group]')!;
            return {
              h: row.offsetHeight,
              busy: row.getAttribute('aria-busy'),
              note: row.querySelector('.sr-only:last-child')?.textContent ?? '',
              group: +getComputedStyle(group).opacity,
              face: getComputedStyle(group.querySelector('.grid')!).backgroundColor,
            };
          });
        await pend.locator('textarea').fill('곧 갈게');
        await pend.locator('textarea').press('Enter');
        await page.waitForTimeout(300);
        const a = await last();
        await page.waitForTimeout(1500);
        const b = await last();
        if (a.note !== '보내는 중') problems.push(`pending 보내는 중의 숨은 글자가 없음 («${a.note}»)`);
        if (a.group !== 1) problems.push(`pending 이 말풍선 묶음 전체(얼굴 · 이름)를 옅게 함 (${a.group})`);
        if (a.face === b.face) problems.push(`pending 말풍선 바탕이 옅지 않음 (${a.face})`);
        if (b.note === '보내는 중') problems.push('pending 을 뺀 뒤에도 숨은 글자가 남음');
        if (Math.abs(a.h - b.h) > 0.5) problems.push(`pending 을 빼며 줄 높이가 ${a.h} → ${b.h} 로 바뀜(들썩임)`);
        if (a.busy) problems.push('보내는 중인데 aria-busy 가 붙음');
        await pend.getByRole('button', { name: '말하기' }).click();
        await page.waitForTimeout(700);
        const c = await last();
        if (c.busy !== 'true' || c.note !== '듣는 중') problems.push(`받아 적는 중 줄에 aria-busy · 「듣는 중」이 없음 (${c.busy}, «${c.note}»)`);
        await page.waitForTimeout(2600);
        if ((await last()).busy) problems.push('받아 적기가 끝난 뒤에도 aria-busy 가 남음');
      }
    } catch (e) {
      problems.push(`${tag} 멈춤 — ${(e as Error).message.split('\n')[0]}`);
    }
    if (errors.length) problems.push(`${tag} 콘솔 오류 ${errors.join(' | ')}`);
    await close();
  }
  if (problems.length) fail(`${label} 새 말 등장: ${problems.join(', ')}`);
  else ok(`${label} 새 말 등장: 뒤에 붙은 말만 아래에서 차례로 · 첫 프레임부터 옅음 · 줄 높이 그대로 · 처음 그림 · 앞에 붙인 말은 그대로 · 동작 줄이기는 투명도만 · 맨 아래 유지 · pending 은 바탕 · 대사만 옅고 빼도 높이 그대로 · 받아 적는 동안 aria-busy · 임시 줄 앞에 붙은 말도 올라오고 결과로 풀린 뼈대는 다시 움직이지 않음 · 위로 올려 둔 채 뼈대 앞에 붙은 말 · 그 자리에서 풀린 결과에 「새 메시지 보기」(아무것도 안 붙으면 없음)`);
}

// ChatComposer box — 한 줄 ↔ 두 줄 높이 스프링(튐 · 넘침 · 남은 높이 없음, 칸 · 포커스 · 글 그대로), 동작 줄이기면 즉시, 주 버튼 상태가 바뀌어도 포커스 유지
async function composerBoxChecks(browser: Browser, label: string) {
  const problems: string[] = [];
  for (const reduced of [false, true]) {
    const { page, errors, close } = await open(browser, 1280, 900, { theme: 'light', season: 'spring', density: 'app', reducedMotion: reduced });
    page.setDefaultTimeout(8000);
    const tag = reduced ? '동작 줄이기' : '스프링';
    try {
      await go(page, '/learning/chat-composer');
      const fig = page.locator('main figure').filter({ hasText: '버튼을 품는 상자' }).first();
      await fig.scrollIntoViewIfNeeded();
      const form = fig.locator('form[data-layout]');
      const field = fig.locator('textarea');
      const action = fig.locator('[data-composer-action]');
      // 상자 높이를 매 프레임 적는다. 칸에 글이 들어온 순간(input — React 가 다시 그리기 전)의 보이는 높이와 그 뒤 첫 프레임 번호도 적는다
      type Rec = { __h: number[]; __stop: boolean; __atInput: number; __iAt: number };
      const sample = () =>
        form.evaluate((f) => {
          const w = window as unknown as Rec;
          w.__h = [];
          w.__stop = false;
          w.__atInput = NaN;
          w.__iAt = -1;
          f.querySelector('textarea')!.addEventListener(
            'input',
            () => {
              w.__atInput = f.getBoundingClientRect().height;
              w.__iAt = w.__h.length;
            },
            { once: true },
          );
          const tick = () => {
            w.__h.push(f.getBoundingClientRect().height);
            if (!w.__stop) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        });
      const collect = () =>
        form.evaluate((f) => {
          const w = window as unknown as Rec;
          w.__stop = true;
          return { h: w.__h, atInput: w.__atInput, after: w.__h[w.__iAt], inline: (f as HTMLElement).style.height, natural: f.getBoundingClientRect().height };
        });
      // 두 줄 · 한 줄 제 높이 차 — 튐 판정의 기준 거리 (앞 switchTo 에서 잰다)
      const natural: Partial<Record<'row' | 'stacked', number>> = {};
      const switchTo = async (text: string, want: 'row' | 'stacked') => {
        await field.focus();
        const before = await form.evaluate((f) => f.getBoundingClientRect().height);
        await field.evaluate((t) => ((t as HTMLElement).dataset.smokeField = '1'));
        await sample();
        await field.fill(text);
        await page.waitForTimeout(900);
        const got = await collect();
        const layout = await form.getAttribute('data-layout');
        if (layout !== want) return problems.push(`${tag}: ${want === 'stacked' ? '긴 글에서 두 줄' : '비운 뒤 한 줄'}이 되지 않음 (${layout})`);
        if (!(await fig.locator('textarea[data-smoke-field]').count())) problems.push(`${tag}: ${want} 로 바뀌며 칸이 새로 만들어짐`);
        if (!(await field.evaluate((t) => document.activeElement === t))) problems.push(`${tag}: ${want} 로 바뀌며 칸의 포커스를 잃음`);
        if ((await field.inputValue()) !== text) problems.push(`${tag}: ${want} 로 바뀌며 글이 달라짐`);
        if (got.inline) problems.push(`${tag}: 움직임이 끝난 뒤에도 높이가 남음 (${got.inline})`);
        natural[want] = got.natural;
        const hs = got.h;
        const grow = want === 'stacked';
        if (reduced) {
          // 첫 프레임부터 제 높이 — 중간 높이가 없다
          const mid = hs.filter((x) => Math.abs(x - before) > 0.5 && Math.abs(x - got.natural) > 0.5);
          if (mid.length) problems.push(`${tag}: 높이가 바로 바뀌지 않고 ${mid.length}프레임 움직임`);
        } else {
          // 글이 들어온 뒤 첫 프레임이 그 순간 보이던 높이 근처여야 한다 — 중간 그림이나 새 높이로 튀면 걸린다
          const span = Math.abs(got.natural - before);
          if (got.after === undefined || Math.abs(got.after - got.atInput) > span * 0.2) problems.push(`${tag}: ${want} 글이 들어온 뒤 첫 프레임이 ${got.atInput} 에서 ${got.after} 로 튐`);
          if (hs.some((x) => x < Math.min(before, got.natural) - 1 || x > Math.max(before, got.natural) + 1)) problems.push(`${tag}: ${want} 높이가 넘쳤다 돌아옴`);
          const back = hs.slice(1).some((x, i) => (grow ? x < hs[i]! - 0.5 : x > hs[i]! + 0.5));
          if (back) problems.push(`${tag}: ${want} 높이가 한 방향으로 가지 않음 (${hs.map((x) => x.toFixed(0)).join(',')})`);
          if (new Set(hs.map((x) => Math.round(x))).size < 3) problems.push(`${tag}: ${want} 높이가 움직이지 않고 바로 바뀜`);
        }
        if (Math.abs(hs.at(-1)! - got.natural) > 0.5) problems.push(`${tag}: ${want} 높이가 제 높이(${got.natural})에서 멈추지 않음 (${hs.at(-1)})`);
      };
      await switchTo('昨日は友だちと新しくできたカフェに行って、抹茶のケーキを食べました。とてもおいしかったです！', 'stacked');
      await switchTo('', 'row');

      if (!reduced) {
        // 두 줄로 바뀐 직후(움직이는 중) 비우면 — 지금 보이는 높이에서 되돌아가고 튀지 않는다
        await field.fill('昨日は友だちと新しくできたカフェに行って、抹茶のケーキを食べました。とてもおいしかったです！');
        await page.waitForTimeout(80);
        const mid = await form.evaluate((f) => f.getBoundingClientRect().height);
        await sample();
        await field.fill('');
        await page.waitForTimeout(900);
        const back = await collect();
        // 비운 순간 보이던 높이에서 다시 출발해야 한다 — 직전 목표 높이(두 줄 제 높이)로 튀었다가 내려오면 걸린다
        const d = Math.abs((natural.stacked ?? NaN) - (natural.row ?? NaN));
        if (!(mid > 0) || !(d > 0)) problems.push('움직이는 중 비우기 — 기준 높이를 재지 못함');
        else if (back.after === undefined || Math.abs(back.after - back.atInput) > d * 0.2)
          problems.push(`움직이는 중 비우면 그 순간 높이(${back.atInput.toFixed(0)})에서 ${back.after?.toFixed(0)} 로 튐 (${back.h.map((x) => x.toFixed(0)).join(',')})`);
        if (back.h.some((x) => x < back.natural - 1)) problems.push(`움직이는 중 비우면 제 높이 아래로 내려갔다 돌아옴`);
        if (back.inline || (await form.getAttribute('data-layout')) !== 'row') problems.push('움직이는 중 비운 뒤 한 줄 제 높이로 돌아오지 않음');

        // 주 버튼 — 보내면 정지, 키보드로 정지를 누르면 음성 모드로 바뀌어도 포커스는 그 버튼에
        await field.fill('テスト');
        await field.press('Enter');
        await fig.locator('[data-composer-action="stop"]').waitFor({ timeout: 3000 });
        await action.focus();
        const same = await action.elementHandle();
        await page.keyboard.press('Enter');
        await fig.locator('[data-composer-action="voice"]').waitFor({ timeout: 3000 });
        if (!(await same!.evaluate((b) => document.activeElement === b))) problems.push('정지 → 음성 모드로 바뀐 뒤 포커스가 주 버튼에 남지 않음');
        if ((await action.getAttribute('aria-label')) !== '음성 모드 시작') problems.push(`정지 뒤 주 버튼 이름이 「${await action.getAttribute('aria-label')}」`);
        // 저절로 바뀐 이름은 읽어 주고, 글을 쳐서 바뀐 것(음성 모드 → 보내기)은 읽지 않는다
        const status = fig.locator('p[role=status]');
        await page.waitForTimeout(100);
        if ((await status.textContent()) !== '음성 모드 시작') problems.push(`정지 → 음성 모드 뒤 상태 알림이 「${await status.textContent()}」`);
        await field.fill('x');
        await page.waitForTimeout(100);
        if ((await status.textContent()) !== '음성 모드 시작') problems.push(`글을 쳐서 보내기로 바뀐 것을 읽음 (「${await status.textContent()}」)`);
        await field.fill('');
        // 답하는 중에 쓴 글은 Enter 로 보내지지 않고 칸에 남는다
        await field.fill('もう一回');
        await field.press('Enter');
        await fig.locator('[data-composer-action="stop"]').waitFor({ timeout: 3000 });
        const mine = () => fig.locator('ul li.self-end').count();
        const sent0 = await mine();
        await field.fill('まだ');
        await field.press('Enter');
        await page.waitForTimeout(200);
        if ((await mine()) !== sent0 || (await field.inputValue()) !== 'まだ') problems.push('답하는 중에 Enter 로 보내짐 (또는 글이 사라짐)');
        // 상대가 답을 끝내 저절로 바뀔 때도 (정지 → 보내기) 포커스는 그 버튼에
        await action.focus();
        await fig.locator('[data-composer-action="send"]').waitFor({ timeout: 4000 });
        if (!(await same!.evaluate((b) => document.activeElement === b && b.isConnected))) problems.push('답이 끝나 주 버튼이 바뀐 뒤 포커스가 그 버튼에 남지 않음');
        await field.fill('');

        // 음성 모드가 없으면 — 정지에 포커스를 둔 채 답이 끝나 버튼이 꺼지면 포커스는 칸으로
        const fig2 = page.locator('main figure').filter({ hasText: '음성 모드 없이' }).first();
        await fig2.scrollIntoViewIfNeeded();
        const field2 = fig2.locator('textarea');
        await field2.fill('テスト');
        await field2.press('Enter');
        await fig2.locator('[data-composer-action="stop"]').waitFor({ timeout: 3000 });
        await fig2.locator('[data-composer-action]').focus();
        await fig2.locator('[data-composer-action="send"][disabled]').waitFor({ timeout: 4000 });
        await page.waitForTimeout(100);
        if (!(await field2.evaluate((t) => document.activeElement === t))) problems.push('음성 모드 없이 정지 → 꺼진 보내기가 되어도 포커스가 칸으로 오지 않음');

        // 도구가 많은 예제 — 두 줄이고, 아래 줄이 [앞 도구 | 뒤 도구] 한 줄로 남고, 상자 밖으로 넘치지 않는다
        for (const width of [320, 390, 1280]) {
          await page.setViewportSize({ width, height: 900 });
          await page.waitForTimeout(300);
          const crowded = page.locator('form[data-layout]').filter({ has: page.getByRole('button', { name: '힌트 보기' }) });
          const r = await crowded.evaluate((f) => {
            const box = f.getBoundingClientRect();
            const lead = f.firstElementChild!.getBoundingClientRect();
            const tail = f.lastElementChild!.getBoundingClientRect();
            const out = [...f.querySelectorAll('button')].filter((b) => {
              const x = b.getBoundingClientRect();
              return x.left < box.left - 0.5 || x.right > box.right + 0.5 || x.bottom > box.bottom + 0.5;
            }).length;
            return { layout: f.getAttribute('data-layout'), over: f.scrollWidth - f.clientWidth, out, sameRow: Math.abs(lead.bottom - tail.bottom) < 1 && lead.top >= tail.top - 1 };
          });
          if (r.layout !== 'stacked') problems.push(`${width}px 도구가 많은 예제가 두 줄이 아님 (${r.layout})`);
          if (r.over > 0.5 || r.out) problems.push(`${width}px 도구가 많은 예제가 상자 밖으로 넘침 (${r.over}px, 버튼 ${r.out}개)`);
          if (!r.sameRow) problems.push(`${width}px 도구가 많은 예제의 뒤 도구가 앞 도구와 다른 줄로 갈라짐`);
        }
      }
    } catch (e) {
      problems.push(`${tag} 멈춤 — ${(e as Error).message.split('\n')[0]}`);
    }
    if (errors.length) problems.push(`${tag} 콘솔 오류 ${errors.join(' | ')}`);
    await close();
  }
  if (problems.length) fail(`${label} ChatComposer box: ${problems.join(', ')}`);
  else ok(`${label} ChatComposer box: 한 줄 ↔ 두 줄이 직전 높이에서 이어지고 제 높이에서 멈춤 · 칸 · 포커스 · 글 그대로 · 동작 줄이기면 즉시 · 움직이는 중 되돌려도 튐 없음 · 주 버튼이 바뀌어도 포커스 유지(꺼지면 칸으로) · 답하는 중 Enter 안 보냄 · 도구가 많아도 아래 줄 하나에 넘침 없음(320 · 390 · 1280)`);
}

if (section('대화 (Chromium · WebKit)')) {
  const c = await chromium.launch(chromeLaunch);
  await chatChecks(c, 'Chrome');
  await chatColumnChecks(c, 'Chrome');
  await chatAnimateChecks(c, 'Chrome');
  await composerBoxChecks(c, 'Chrome');
  await c.close();
  try {
    const wk = await webkit.launch();
    await chatChecks(wk, 'WebKit');
    await chatColumnChecks(wk, 'WebKit');
    await chatAnimateChecks(wk, 'WebKit');
    await composerBoxChecks(wk, 'WebKit');
    await wk.close();
  } catch (e) {
    fail(`WebKit 을 띄우지 못함 — npx playwright-core install webkit (${(e as Error).message.split('\n')[0]})`);
  }
}

if (section('후리가나 (Chromium · WebKit)')) {
  const chrome2 = await chromium.launch(chromeLaunch);
  await rubyChecks(chrome2, 'Chrome');
  await chrome2.close();
  try {
    const wk = await webkit.launch();
    await rubyChecks(wk, 'WebKit');
    await wk.close();
  } catch (e) {
    fail(`WebKit 을 띄우지 못함 — npx playwright-core install webkit (${(e as Error).message.split('\n')[0]})`);
  }
}

// InlineEdit 밖에서 열기(이슈 #10) — 서랍(Sheet) 안 목록 줄의 「이름 수정」 메뉴로 열고, 끝난 이유(reason)를 예제의 상태 줄로 확인한다.
// 「앱이 편집을 닫을 때」 예제로 앱이 editing 을 false 로 바꾼 경우(알림 없음 · 저장 안 함, 저장 중이면 끝난 뒤 읽기)를 본다
async function inlineEditChecks(browser: Browser, label: string) {
  const { page, errors, close } = await open(browser, 1280, 900, { theme: 'light', season: 'spring', density: 'app', reducedMotion: true });
  page.setDefaultTimeout(8000);
  const problems: string[] = [];
  try {
    await go(page, '/inputs/inline-edit');
    const fig = page.locator('main figure').filter({ hasText: '밖에서 편집 열기' }).first();
    const reasonOf = (f: typeof fig) => f.locator('[data-smoke-last-reason]').getAttribute('data-smoke-last-reason');
    await fig.scrollIntoViewIfNeeded();
    await fig.getByRole('button', { name: '서랍에서 열기' }).click();
    const drawer = page.getByRole('dialog', { name: '대화 목록' });
    await drawer.waitFor();
    await page.waitForTimeout(400);
    const field = drawer.getByRole('textbox', { name: '대화 이름' });
    const isFocused = (l: typeof field) => l.evaluate((el) => document.activeElement === el);
    const rename = async (row: string) => {
      await drawer.getByRole('button', { name: `${row} 더 보기` }).click();
      await page.getByRole('menuitem', { name: '이름 수정' }).click();
      await field.waitFor();
      await page.waitForTimeout(150);
    };
    const more = drawer.getByRole('button', { name: '카페에서 주문하기 더 보기' });
    // 편집 줄 높이가 목록 줄과 같다 — 열고 닫아도 아래 줄이 들썩이지 않는다
    const nextTop = () => drawer.getByRole('button', { name: '편의점에서 길 묻기 더 보기' }).evaluate((b) => b.getBoundingClientRect().top);
    const top0 = await nextTop();

    // 메뉴로 열면 눌러 시작할 때처럼 포커스 + 글자 전체 선택
    await rename('카페에서 주문하기');
    const top1 = await nextTop();
    if (Math.abs(top1 - top0) > 0.5) problems.push(`편집 줄로 바뀌며 아래 줄이 ${(top1 - top0).toFixed(1)}px 움직임`);
    const sel = await field.evaluate((el) => {
      const i = el as HTMLInputElement;
      return { focused: document.activeElement === i, start: i.selectionStart, end: i.selectionEnd, len: i.value.length };
    });
    if (!sel.focused) problems.push('메뉴로 연 편집 칸에 포커스가 없음');
    if (sel.start !== 0 || sel.end !== sel.len) problems.push(`글자 전체가 선택되지 않음 (${sel.start}–${sel.end}/${sel.len})`);
    // 입력기 조합 중 Enter · Esc 는 저장 · 취소가 아니다
    await field.evaluate((el) => {
      for (const key of ['Enter', 'Escape']) el.dispatchEvent(new KeyboardEvent('keydown', { key, isComposing: true, bubbles: true, cancelable: true }));
    });
    await page.waitForTimeout(200);
    if (!(await field.count()) || !(await drawer.isVisible())) problems.push('조합 중 Enter · Esc 로 편집(또는 서랍)이 닫힘');
    // 같은 값 Enter — save 로 알리고 「더 보기」로 포커스
    await field.press('Enter');
    await page.waitForTimeout(300);
    if ((await reasonOf(fig)) !== 'save') problems.push(`같은 값 Enter 의 이유가 save 가 아님 (${await reasonOf(fig)})`);
    if (await field.count()) problems.push('같은 값 Enter 뒤에도 편집 칸이 남음');
    else if (!(await isFocused(more))) problems.push('같은 값 Enter 뒤 포커스가 「더 보기」로 돌아오지 않음');

    // Esc — cancel, 서랍은 그대로, 포커스는 「더 보기」
    await rename('카페에서 주문하기');
    await field.press('Escape');
    await page.waitForTimeout(400);
    if (!(await drawer.isVisible())) problems.push('Esc 로 서랍까지 닫힘');
    if ((await reasonOf(fig)) !== 'cancel') problems.push(`Esc 의 이유가 cancel 이 아님 (${await reasonOf(fig)})`);
    if (await field.count()) problems.push('Esc 뒤에도 편집 칸이 남음');
    else if (!(await isFocused(more))) problems.push('Esc 뒤 포커스가 「더 보기」로 돌아오지 않음');
    const top2 = await nextTop();
    if (Math.abs(top2 - top0) > 0.5) problems.push(`편집을 닫은 뒤 아래 줄이 ${(top2 - top0).toFixed(1)}px 움직임`);

    // 바꾼 뒤 칸 밖 — 저장이 끝난 뒤에야 blur 로 알리고, 포커스는 옮기지 않는다
    await rename('카페에서 주문하기');
    await field.fill('카페 주문 연습');
    await drawer.getByRole('heading', { name: '대화 목록' }).click();
    await page.waitForTimeout(200);
    if (!(await field.count())) problems.push('칸 밖 저장이 끝나기 전에 편집이 닫힘');
    if ((await reasonOf(fig)) !== 'cancel') problems.push(`칸 밖 저장이 끝나기 전에 알림이 옴 (${await reasonOf(fig)})`);
    const renamed = drawer.getByRole('button', { name: '카페 주문 연습 더 보기' });
    await renamed.waitFor({ timeout: 3000 });
    await page.waitForTimeout(150);
    if ((await reasonOf(fig)) !== 'blur') problems.push(`바꾼 뒤 칸 밖의 이유가 blur 가 아님 (${await reasonOf(fig)})`);
    if (await isFocused(renamed)) problems.push('칸 밖으로 나가 끝났는데 포커스를 「더 보기」로 옮김');

    // Promise 저장(Enter) — 끝나기 전에는 편집 칸, 끝난 뒤 save 와 「더 보기」로 포커스
    await rename('카페 주문 연습');
    await field.fill('카페 주문 연습 2');
    await field.press('Enter');
    await page.waitForTimeout(200);
    if (!(await field.count())) problems.push('저장이 끝나기 전에 편집이 닫힘');
    const renamed2 = drawer.getByRole('button', { name: '카페 주문 연습 2 더 보기' });
    await renamed2.waitFor({ timeout: 3000 });
    await page.waitForTimeout(150);
    if ((await reasonOf(fig)) !== 'save') problems.push(`Enter 저장의 이유가 save 가 아님 (${await reasonOf(fig)})`);
    if (!(await isFocused(renamed2))) problems.push('저장 뒤 포커스가 「더 보기」로 돌아오지 않음');

    // 저장 실패 — 알리지 않고 편집 유지 + 오류 문구, 포커스는 칸에. 그 뒤 Esc 도 서랍을 닫지 않는다
    await rename('카페 주문 연습 2');
    await field.fill('');
    await field.press('Enter');
    await page.waitForTimeout(1000);
    if (!(await field.count())) problems.push('저장이 실패했는데 편집이 닫힘');
    else {
      if ((await reasonOf(fig)) !== 'save') problems.push(`저장 실패에 알림이 옴 (${await reasonOf(fig)})`);
      if ((await field.getAttribute('aria-invalid')) !== 'true') problems.push('실패한 편집 칸이 오류 상태가 아님');
      if (!(await drawer.getByText('대화 이름이 비어 있어요').count())) problems.push('실패 문구가 보이지 않음');
      if (!(await isFocused(field))) problems.push('실패 뒤 포커스가 칸에 남지 않음');
      await field.press('Escape');
      await page.waitForTimeout(400);
      if (!(await drawer.isVisible())) problems.push('실패 뒤 Esc 로 서랍까지 닫힘');
      if (await field.count()) problems.push('실패 뒤 Esc 로 편집이 끝나지 않음');
    }

    // 앱이 닫음 — 「앱이 편집을 닫을 때」 예제
    await go(page, '/inputs/inline-edit');
    const fig2 = page.locator('main figure').filter({ hasText: '앱이 편집을 닫을 때' }).first();
    await fig2.scrollIntoViewIfNeeded();
    const title = fig2.getByRole('textbox', { name: '장면 제목' });
    const readBtn = fig2.getByRole('button', { name: '장면 제목 수정' });
    const openBtn = fig2.getByRole('button', { name: '수정', exact: true });
    const closeBtn = fig2.getByRole('button', { name: '닫기', exact: true });
    const shownTitle = () => fig2.locator('[id$="-value"]').innerText();
    const t0 = await shownTitle();
    // 밖에서 열고 고친 뒤 앱이 닫으면 — 저장 안 함 · 알림 없음 · 포커스는 읽기 글자로
    await openBtn.click();
    await title.waitFor();
    await page.waitForTimeout(150);
    if (!(await isFocused(title))) problems.push('앱이 연 편집 칸(늘 붙어 있는 부품)에 포커스가 없음');
    await title.fill('고친 제목');
    await closeBtn.click();
    await page.waitForTimeout(300);
    if (await title.count()) problems.push('앱이 닫았는데 편집 칸이 남음');
    else {
      if ((await shownTitle()) !== t0) problems.push('앱이 닫았는데 고친 글이 저장됨');
      if (!(await isFocused(readBtn))) problems.push('앱이 닫은 뒤 포커스가 읽기 글자로 돌아오지 않음');
    }
    if ((await reasonOf(fig2)) !== '—') problems.push(`앱이 닫은 것에 알림이 옴 (${await reasonOf(fig2)})`);
    // 저장 중에 앱이 닫으면 — 끝날 때까지 저장 중 칸, 성공이면 새 값 · 알림 없음
    await openBtn.click();
    await title.waitFor();
    await title.fill('저장 중에 닫은 제목');
    await title.press('Enter');
    await closeBtn.click();
    await page.waitForTimeout(200);
    if (!(await title.count())) problems.push('저장 중에 앱이 닫자 저장이 끝나기 전에 칸이 사라짐');
    await title.waitFor({ state: 'detached', timeout: 3000 });
    await page.waitForTimeout(150);
    if ((await shownTitle()) !== '저장 중에 닫은 제목') problems.push(`저장 중에 앱이 닫은 뒤 새 값이 아님 (${await shownTitle()})`);
    if ((await reasonOf(fig2)) !== '—') problems.push(`저장 중에 앱이 닫았는데 알림이 옴 (${await reasonOf(fig2)})`);
    // 저장 중에 앱이 닫고 실패하면 — 읽기로 돌아가 원래 값 + 오류 문구, 알림 없음, 다시 편집으로 돌아가지 않음
    await openBtn.click();
    await title.waitFor();
    await title.fill('');
    await title.press('Enter');
    await closeBtn.click();
    await page.waitForTimeout(1000);
    if (await title.count()) problems.push('저장 중에 앱이 닫고 실패했는데 편집으로 돌아감');
    if ((await shownTitle()) !== '저장 중에 닫은 제목') problems.push('저장 중에 앱이 닫고 실패했는데 값이 바뀜');
    if (!(await fig2.getByText('제목이 비어 있어요').count())) problems.push('저장 중에 앱이 닫고 실패했는데 오류 문구가 없음');
    if ((await reasonOf(fig2)) !== '—') problems.push(`저장 중에 앱이 닫고 실패했는데 알림이 옴 (${await reasonOf(fig2)})`);
  } catch (e) {
    problems.push(`멈춤 — ${(e as Error).message.split('\n')[0]}`);
  }
  if (errors.length) problems.push(`콘솔 오류 ${errors.join(' | ')}`);
  if (problems.length) fail(`${label} InlineEdit 밖에서 열기: ${problems.join(', ')}`);
  else
    ok(
      `${label} InlineEdit 밖에서 열기: 메뉴로 열면 포커스 + 전체 선택 · 편집 줄 높이가 목록 줄과 같음 · 조합 중 키 무시 · 같은 값 Enter=save · Esc=cancel(서랍 그대로) · 바꾼 뒤 칸 밖=저장 뒤 blur(포커스 그대로) · Promise 뒤 save · 실패면 알림 없이 편집 유지 · 앱이 닫으면 알림 없음 · 저장 안 함 · 저장 중 닫으면 끝난 뒤 읽기(알림 없음)`,
    );
  await close();
}

// WordEntry 일본어가 아닌 표현(이슈 #14) — 좁은 폰에서 긴 영어 문장이 줄바꿈되고, 뜻이 표현 아래에 놓이며, 글 칸이 뒤 칸에 밀리지 않고, 줄 밖으로 나가는 것이 없다
async function wordEntryLangChecks(browser: Browser, label: string) {
  const problems: string[] = [];
  for (const width of [320, 390]) {
    const { page, errors, close } = await open(browser, width, 900, { theme: 'light', season: 'spring', density: 'app', reducedMotion: true });
    try {
      await go(page, '/learning/word-entry');
      const fig = page.locator('main figure').filter({ hasText: '일본어가 아닌 표현' }).first();
      await fig.scrollIntoViewIfNeeded();
      const rows = await fig.locator('li').evaluateAll((lis) =>
        lis.map((li) => {
          const L = li.getBoundingClientRect();
          const expr = li.querySelector('[lang="en"]')!;
          const meaning = expr.parentElement!.lastElementChild!;
          const E = expr.getBoundingClientRect();
          const M = meaning.getBoundingClientRect();
          const out = [...li.querySelectorAll('*')].filter((e) => {
            const r = e.getBoundingClientRect();
            return r.width > 0 && (r.right > L.right + 1 || r.left < L.left - 1);
          }).length;
          // 글 칸(표현 · 뜻이 든 칸)의 폭 — 뒤 칸이 넓으면 여기가 줄어 한 낱말씩 꺾인다
          const col = expr.parentElement!.parentElement!.getBoundingClientRect();
          return { text: expr.textContent ?? '', lines: Math.round(E.height / parseFloat(getComputedStyle(expr).lineHeight)), exprBottom: E.bottom, meaningTop: M.top, colShare: col.width / L.width, out };
        }),
      );
      if (rows.length < 2) problems.push(`${width}px 영어 표현 줄을 찾지 못함 (${rows.length})`);
      for (const r of rows) {
        const name = `${width}px «${r.text.slice(0, 16)}»`;
        if (r.out) problems.push(`${name} 줄 밖으로 나간 요소 ${r.out}개`);
        if (r.meaningTop < r.exprBottom - 0.5) problems.push(`${name} 뜻이 표현 아래에 있지 않음 (뜻 위 ${Math.round(r.meaningTop)} < 표현 아래 ${Math.round(r.exprBottom)})`);
        // 50%: 320 에서 듣기 버튼만 남은 지금 모양은 약 67%, 뒤 칸에 badge · 품사까지 두면 약 17% — 그 가운데쯤에서 가른다
        if (r.colShare < 0.5) problems.push(`${name} 글 칸이 줄 폭의 ${Math.round(r.colShare * 100)}% — 뒤 칸에 밀림`);
      }
      const long = rows.find((r) => r.text.length > 40);
      if (long && long.lines < 2) problems.push(`${width}px 긴 문장이 줄바꿈되지 않음 (${long.lines}줄)`);
    } catch (e) {
      problems.push(`${width}px 멈춤 — ${(e as Error).message.split('\n')[0]}`);
    }
    if (errors.length) problems.push(`${width}px 콘솔 오류 ${errors.join(' | ')}`);
    await close();
  }
  if (problems.length) fail(`${label} WordEntry 영어 표현: ${problems.join(', ')}`);
  else ok(`${label} WordEntry 영어 표현: 320 · 390 에서 긴 문장이 줄바꿈되고 뜻이 표현 아래 · 글 칸이 줄 폭의 50% 이상 · 줄 밖으로 나간 것 없음`);
}

if ((targets.includes('/learning/word-entry')) && section('WordEntry 영어 표현 (Chromium · WebKit)')) {
  const c = await chromium.launch(chromeLaunch);
  await wordEntryLangChecks(c, 'Chrome');
  await c.close();
  try {
    const wk = await webkit.launch();
    await wordEntryLangChecks(wk, 'WebKit');
    await wk.close();
  } catch (e) {
    fail(`WebKit 을 띄우지 못함 — npx playwright-core install webkit (${(e as Error).message.split('\n')[0]})`);
  }
}

// WordEntry 일본어 쌓기(이슈 #26, layout="stacked") — 낱말과 문장을 섞은 목록에서 표현 · 뜻이 시작하는 자리와 줄 사이 선이 줄마다 같고(±1px),
// 표현은 lang="ja" · 일본어 글꼴 · 일본어 줄 높이에 후리가나가 붙으며 읽기가 줄 · 글 칸 밖으로 나가지 않고, 320 · 390 에서 넘침이 없고, 뜬 뒤 들썩이지 않는다
async function wordEntryStackedChecks(browser: Browser, label: string) {
  const problems: string[] = [];
  for (const width of [320, 390]) {
    const { page, errors, close } = await open(browser, width, 900, { theme: 'light', season: 'spring', density: 'app', reducedMotion: true });
    try {
      await go(page, '/learning/word-entry');
      const fig = page.locator('main figure').filter({ hasText: '낱말과 문장을 섞은 목록' }).first();
      await fig.scrollIntoViewIfNeeded();
      const measure = () =>
        fig.locator('li').evaluateAll((lis) =>
          lis.map((li) => {
            const L = li.getBoundingClientRect();
            const expr = li.querySelector<HTMLElement>('[lang="ja"]')!;
            const meaning = expr.parentElement!.querySelector<HTMLElement>(':scope > .text-text-muted')!;
            const textStart = (el: Element) => {
              const r = document.createRange();
              r.selectNodeContents(el);
              return r.getClientRects()[0]?.left ?? NaN;
            };
            // 줄 사이 선은 글 칸(min-h 를 가진 칸)이 긋는다 — 그 칸의 왼쪽 끝이 선의 시작
            const col = li.querySelector<HTMLElement>('[class*="min-h-(--list-min-height)"]')!.getBoundingClientRect();
            const block = expr.parentElement!.getBoundingClientRect();
            // 읽기 ↔ 한자 틈은 잉크로 잰다(범위 상자는 글꼴 ascent · descent 를 포함한다) — 후리가나 검사(rubyChecks)와 같은 방법
            const ink = (el: Element, text: string, rect: DOMRect) => {
              const ctx = document.createElement('canvas').getContext('2d')!;
              const cs = getComputedStyle(el);
              ctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
              const m = ctx.measureText(text);
              const baseline = rect.bottom - m.fontBoundingBoxDescent;
              return { top: baseline - m.actualBoundingBoxAscent, bottom: baseline + m.actualBoundingBoxDescent };
            };
            const furi = [...expr.querySelectorAll<HTMLElement>('[data-furi]')].map((r) => {
              const rr = document.createRange();
              rr.selectNodeContents(r);
              const R = rr.getBoundingClientRect();
              const word = r.parentElement!;
              const base = document.createRange();
              base.setStartAfter(r);
              base.setEnd(word, word.childNodes.length);
              const baseText = [...word.childNodes].filter((n) => n !== r).map((n) => n.textContent).join('');
              const gap = ink(word, baseText, base.getBoundingClientRect()).top - ink(r, r.textContent ?? '', R).bottom;
              return { text: r.textContent ?? '', hidden: r.getAttribute('aria-hidden') === 'true', left: R.left, right: R.right, top: R.top, gap };
            });
            // 기본 모양(앞 칸) 일본어 줄과 같은 글꼴 · 크기 · 줄 높이인지 — 같은 문서의 「단어장 목록」 예제와 비교한다
            const ref = [...document.querySelectorAll('main figure')].find((f) => f.textContent?.includes('단어장 목록'))?.querySelector('li [lang="ja"]');
            const font = (el: Element | null | undefined) => {
              if (!el) return '';
              const cs = getComputedStyle(el);
              return `${cs.fontFamily}|${cs.fontSize}|${cs.lineHeight}`;
            };
            const out = [...li.querySelectorAll('*')].filter((e) => {
              const r = e.getBoundingClientRect();
              return r.width > 0 && (r.right > L.right + 1 || r.left < L.left - 1);
            }).length;
            return {
              text: expr.textContent ?? '',
              exprX: textStart(expr),
              meaningX: textStart(meaning),
              exprBottom: expr.getBoundingClientRect().bottom,
              meaningTop: meaning.getBoundingClientRect().top,
              dividerX: col.left,
              jp: !!ref && font(expr) === font(ref),
              furi,
              blockL: block.left,
              blockR: block.right,
              rowTop: L.top,
              rect: [L.left, L.top, L.width, L.height].map((n) => Math.round(n * 2) / 2).join(','),
              out,
            };
          }),
        );
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(300);
      const rows = await measure();
      const docOver = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      if (docOver > 0) problems.push(`${width}px 문서가 가로로 ${docOver}px 넘침`);
      if (rows.length < 3) problems.push(`${width}px 줄을 찾지 못함 (${rows.length})`);
      const spread = (k: 'exprX' | 'meaningX' | 'dividerX') => Math.max(...rows.map((r) => r[k])) - Math.min(...rows.map((r) => r[k]));
      for (const k of ['exprX', 'meaningX', 'dividerX'] as const) {
        const s = spread(k);
        if (!(s <= 1)) problems.push(`${width}px ${{ exprX: '표현', meaningX: '뜻', dividerX: '줄 사이 선' }[k]} 시작이 줄마다 ${s.toFixed(1)}px 다름`);
      }
      for (const r of rows) {
        const name = `${width}px «${r.text.slice(0, 8)}»`;
        if (r.out) problems.push(`${name} 줄 밖으로 나간 요소 ${r.out}개`);
        if (!r.jp) problems.push(`${name} 표현이 일본어 글꼴 · 줄 높이가 아님`);
        if (r.meaningTop < r.exprBottom - 0.5) problems.push(`${name} 뜻이 표현 아래에 있지 않음`);
        if (!r.furi.length) problems.push(`${name} 후리가나가 없음`);
        for (const f of r.furi) {
          if (!f.text || !f.hidden) problems.push(`${name} 읽기 «${f.text}» 가 비었거나 화면 읽기에서 숨지 않음`);
          if (f.left < r.blockL - 0.6 || f.right > r.blockR + 0.6) problems.push(`${name} 읽기 «${f.text}» 가 글 칸 밖`);
          if (f.top < r.rowTop) problems.push(`${name} 읽기 «${f.text}» 가 줄 위로 삐져나감`);
          if (!(f.gap >= 1)) problems.push(`${name} 읽기 «${f.text}» 와 한자 틈 ${f.gap.toFixed(2)}px (1 미만)`);
        }
      }
      // 뜬 뒤 들썩임 — 글꼴이 다 실린 뒤 잠시 기다려도 줄 상자가 그대로
      await page.waitForTimeout(700);
      const later = await measure();
      const moved = later.filter((r, i) => r.rect !== rows[i]?.rect).length;
      if (moved) problems.push(`${width}px 뜬 뒤 줄 ${moved}개가 움직임`);
      if (width === 320) await shot(page, `word-entry-stacked-${label.toLowerCase()}-320`, false);
    } catch (e) {
      problems.push(`${width}px 멈춤 — ${(e as Error).message.split('\n')[0]}`);
    }
    if (errors.length) problems.push(`${width}px 콘솔 오류 ${errors.join(' | ')}`);
    await close();
  }
  if (problems.length) fail(`${label} WordEntry 일본어 쌓기: ${problems.join(', ')}`);
  else ok(`${label} WordEntry 일본어 쌓기: 320 · 390 에서 표현 · 뜻 · 줄 사이 선의 시작이 줄마다 같음(±1px) · 일본어 글꼴 · 줄 높이 · 후리가나가 글 칸 안 · 뜻이 표현 아래 · 넘침 없음 · 뜬 뒤 들썩임 없음`);
}

if ((targets.includes('/learning/word-entry')) && section('WordEntry 일본어 쌓기 (Chromium · WebKit)')) {
  const c = await chromium.launch(chromeLaunch);
  await wordEntryStackedChecks(c, 'Chrome');
  await c.close();
  try {
    const wk = await webkit.launch();
    await wordEntryStackedChecks(wk, 'WebKit');
    await wk.close();
  } catch (e) {
    fail(`WebKit 을 띄우지 못함 — npx playwright-core install webkit (${(e as Error).message.split('\n')[0]})`);
  }
}

// MatchPairs 좁은 칸(이슈 #32) — 「좁은 칸」 예제(가운데 맞춘 flex 줄 안)의 MatchPairs 가 담는 폭을 채우고, 그 칸을 300 · 296 · 295 · 288 · 280 · 256 · 250 · 248 로 바꿔 가며
// 칸이 줄 · 담는 폭을 넘지 않고 글도 칸 밖으로 나가지 않으며, 다섯 글자 낱말이 늘 한 줄, 칸 높이가 한도 안, 낱말 크기는 296(container.matchPairs) 아래에서만 작아진다.
// 맞힘 · 오답 도장이 찍힌 칸에서 한 줄을 꽉 채운 글도 도장 자리(오른쪽 choice.keySize) 안으로 들어가지 않는다. 390 · 375 · 768 의 첫 예제는 글이 칸 가운데 그대로다
function matchPairsMeasure() {
  const lineCount = (el: Element) => {
    // 후리가나(data-furi)를 뺀 글자 조각의 아래 끝으로 줄을 센다
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const bottoms: number[] = [];
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (n.parentElement?.closest('[data-furi]')) continue;
      const range = document.createRange();
      range.selectNodeContents(n);
      for (const b of range.getClientRects()) if (b.width > 0 && !bottoms.some((x) => Math.abs(x - b.bottom) < 4)) bottoms.push(b.bottom);
    }
    return bottoms.length;
  };
  const textBox = (el: Element) => {
    const range = document.createRange();
    range.selectNodeContents(el);
    const rs = [...range.getClientRects()].filter((x) => x.width > 0);
    return { l: Math.min(...rs.map((x) => x.left)), r: Math.max(...rs.map((x) => x.right)) };
  };
  const keySize = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--choice-key-size'));
  const cells = (root: Element) =>
    [...root.querySelectorAll('button')].map((b) => {
      const B = b.getBoundingClientRect();
      const col = b.parentElement!.getBoundingClientRect();
      const face = b.firstElementChild!;
      const F = face.getBoundingClientRect();
      const word = b.querySelector('.match-word [lang="ja"]');
      const body = face.firstElementChild!;
      const T = textBox(body);
      const mark = face.lastElementChild!;
      const M = mark.getBoundingClientRect();
      return {
        text: (word ?? body).textContent ?? '',
        ja: !!word,
        lines: word ? lineCount(word) : 0,
        fs: word ? parseFloat(getComputedStyle(word.parentElement!).fontSize) : 0,
        fw: word ? getComputedStyle(word.parentElement!).fontWeight : '',
        h: B.height,
        outCol: Math.max(B.right - col.right, col.left - B.left),
        outText: Math.max(T.r - F.right, F.left - T.l),
        // 글 오른쪽 끝이 도장 자리 왼쪽 선(칸 오른쪽 - choice.keySize)을 넘은 정도 · 도장 상자와 겹친 폭
        intoKey: T.r - (F.right - keySize),
        stampOverlap: mark.childElementCount ? Math.max(0, T.r - M.left) : 0,
        stamped: mark.childElementCount > 0,
        // 글 덩이의 가운데가 칸 가운데에서 벗어난 정도 — 글이 들어가면 0
        offCenter: Math.abs((body.getBoundingClientRect().left + body.getBoundingClientRect().right) / 2 - (F.left + F.right) / 2),
      };
    });
  const narrow = [...document.querySelectorAll('[data-smoke-narrow]')].map((box) => {
    const root = box.querySelector('[role="group"]')!;
    const R = root.getBoundingClientRect();
    return {
      want: Number(box.getAttribute('data-smoke-narrow')),
      boxW: box.getBoundingClientRect().width,
      w: R.width,
      outRoot: Math.max(...[...root.querySelectorAll('button')].map((b) => b.getBoundingClientRect().right - R.right)),
      cells: cells(root),
    };
  });
  return { over: document.documentElement.scrollWidth - document.documentElement.clientWidth, first: cells(document.querySelector('main [role="group"]')!), narrow };
}

async function matchPairsNarrowChecks(browser: Browser, label: string) {
  const problems: string[] = [];
  const notes: string[] = [];
  // 칸 높이 한도 — 한 줄 낱말(후리가나 + 일본어 한 줄 + 발음 줄 + 위아래 여백)은 96
  const LIMIT = 96;
  const WIDTHS = [300, 296, 295, 288, 280, 256, 250, 248];
  type Cell = ReturnType<typeof matchPairsMeasure>['first'][number];
  const checkCells = (name: string, cells: Cell[]) => {
    for (const c of cells) {
      const n = `${name} «${c.text}»`;
      if (c.outCol > 0.5) problems.push(`${n} 칸이 줄 밖으로 ${c.outCol.toFixed(1)}px`);
      if (c.outText > 0.5) problems.push(`${n} 글이 칸 밖으로 ${c.outText.toFixed(1)}px`);
      if (c.h > LIMIT) problems.push(`${n} 칸 높이 ${c.h.toFixed(1)} > ${LIMIT}`);
      if (c.ja && c.lines !== 1) problems.push(`${n} 낱말이 ${c.lines}줄로 끊김`);
      if (c.ja && c.fw !== '500') problems.push(`${n} 낱말 굵기 ${c.fw} (jaLine 500 이어야)`);
      if (c.intoKey > 0.5) problems.push(`${n} 글이 도장 자리 안으로 ${c.intoKey.toFixed(1)}px`);
    }
  };
  for (const width of [768, 390, 375]) {
    const { page, errors, close } = await open(browser, width, 900, { theme: 'light', season: 'spring', density: 'app', reducedMotion: true });
    const w = `${width}px`;
    try {
      await go(page, '/learning/match-pairs');
      const r = await page.evaluate(matchPairsMeasure);
      if (r.over > 0) problems.push(`${w} 가로 넘침 ${r.over}px`);
      for (const c of r.first) if (c.offCenter > 0.5) problems.push(`${w} 첫 예제 «${c.text}» 글이 칸 가운데에서 ${c.offCenter.toFixed(1)}px 벗어남`);
      if (width === 768) {
        // 예제 그대로 — 가운데 맞춘 flex 줄 안에서도 MatchPairs 가 담는 폭을 채운다
        if (r.narrow.length !== 3) problems.push(`좁은 칸 예제를 찾지 못함 (${r.narrow.length})`);
        for (const n of r.narrow) {
          if (Math.abs(n.w - n.want) > 0.5 || Math.abs(n.w - n.boxW) > 0.5) problems.push(`${n.want}px 칸의 MatchPairs 폭이 ${n.w.toFixed(1)} (담는 칸 ${n.boxW.toFixed(1)})`);
          if (n.outRoot > 0.5) problems.push(`${n.want}px 칸이 담는 폭 밖으로 ${n.outRoot.toFixed(1)}px`);
          checkCells(`${n.want}px`, n.cells);
        }
        // 첫 칸(初めまして 를 맞혀 둔 칸)의 폭을 바꿔 가며
        const sizes: string[] = [];
        let big = 0;
        for (const cw of WIDTHS) {
          await page.evaluate((x) => ((document.querySelector('[data-smoke-narrow]') as HTMLElement).style.maxWidth = `${x}px`), cw);
          await page.waitForTimeout(50);
          const n = (await page.evaluate(matchPairsMeasure)).narrow[0]!;
          if (Math.abs(n.w - cw) > 0.5) problems.push(`${cw}px 로 바꾼 칸의 MatchPairs 폭이 ${n.w.toFixed(1)}`);
          if (n.outRoot > 0.5) problems.push(`${cw}px 칸이 담는 폭 밖으로 ${n.outRoot.toFixed(1)}px`);
          checkCells(`${cw}px`, n.cells);
          const fs = n.cells.find((c) => c.ja)!.fs;
          if (cw === 300) big = fs;
          // 296(container.matchPairs) 이상은 jaLine 그대로, 그 아래만 작아진다
          if (cw >= 296 ? fs !== big : fs >= big) problems.push(`${cw}px 낱말 크기 ${fs} (300px 에서 ${big})`);
          sizes.push(`${cw}:${fs}/${Math.max(...n.cells.map((c) => c.h)).toFixed(0)}`);
        }
        // 한 줄을 꽉 채운 낱말에 도장 — 296 으로 돌려 둔 뒤 맞힘(初めまして)은 그대로, 오답은 こんにちは · 고마워요 를 눌러 만든다.
        // 폭 바꾸기를 다 끝낸 뒤에 누른다: 오답 칠이 바뀌는 동안 칸이 296 을 넘나들면 WebKit 이 가끔 줄인 글자 전의 칸 높이(129)를 다음 폭 변경까지 남긴다(이슈 #32 조사, 엔진 결함)
        await page.evaluate(() => ((document.querySelector('[data-smoke-narrow]') as HTMLElement).style.maxWidth = '296px'));
        await page.waitForTimeout(150);
        const full = (await page.evaluate(matchPairsMeasure)).narrow[0]!.cells.filter((c) => c.ja && c.intoKey > -1);
        if (!full.length) problems.push('296px 에서 한 줄을 꽉 채운 낱말이 없음 — 도장 겹침을 볼 수 없음');
        const box = page.locator('[data-smoke-narrow]').first();
        await box.getByRole('button', { name: /こんにちは/ }).click();
        await box.getByRole('button', { name: /고마워요/ }).click();
        await page.waitForTimeout(150);
        const g = (await page.evaluate(matchPairsMeasure)).narrow[0]!;
        const stamped = g.cells.filter((c) => c.stamped);
        if (stamped.length < 4) problems.push(`296px 도장이 찍힌 칸 ${stamped.length}개 (맞힘 2 · 오답 2 이어야)`);
        checkCells('296px 도장', stamped);
        notes.push(`도장 상자와 글 겹침 최대 ${Math.max(...stamped.map((c) => c.stampOverlap)).toFixed(1)}px(도장 자리 선 안쪽)`);
        notes.push(`폭:낱말 크기/칸 높이 ${sizes.join(' ')}`);
      }
    } catch (e) {
      problems.push(`${w} 멈춤 — ${(e as Error).message.split('\n')[0]}`);
    }
    if (errors.length) problems.push(`${w} 콘솔 오류 ${errors.join(' | ')}`);
    await close();
  }
  if (problems.length) fail(`${label} MatchPairs 좁은 칸: ${problems.join(', ')}`);
  else ok(`${label} MatchPairs 좁은 칸: 가운데 맞춘 줄 안에서도 담는 폭을 채움 · 칸 · 글이 줄 · 담는 폭 안 · 다섯 글자 낱말 300~248 에서 한 줄 · 굵기 그대로 · 296 아래에서만 작아짐 · 칸 높이 ${LIMIT} 이하 · 도장 자리 침범 없음 · 390 · 375 · 768 첫 예제 글이 칸 가운데 (${notes.join(', ')})`);
}

// MatchPairs 긴 낱말(이슈 #34) — 「긴 낱말」 예제의 낱말 칸마다 글자 수(--match-chars) · 후리가나 여유(상자 좌우 여백) · 글 자리(칸 - 좌우 여백)로 기대 모양을 셈해 견준다.
// jaLine 으로 들어가면 jaLine 한 줄, 아니면 body(296 아래는 늘 body), body 로도 안 들어가면 2줄 이상이고 줄 시작이 모두 같으며 줄 덩이(실제 줄 상자들)가 가운데 ± 반 글자.
// 굵기 500 · 글과 후리가나가 칸 · 도장 자리 밖으로 안 나감 · 후리가나가 제 한자 위 가운데. app · site · admin 세 밀도에서 본다
function matchPairsLongMeasure() {
  const rootFs = parseFloat(getComputedStyle(document.documentElement).fontSize);
  const token = (name: string) => {
    const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    return v.endsWith('rem') ? parseFloat(v) * rootFs : parseFloat(v);
  };
  const lineBoxes = (el: Element) => {
    const lines: { l: number; r: number; b: number }[] = [];
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (n.parentElement?.closest('[data-furi]')) continue;
      const range = document.createRange();
      range.selectNodeContents(n);
      for (const x of range.getClientRects()) {
        if (!x.width) continue;
        const line = lines.find((y) => Math.abs(y.b - x.bottom) < 4);
        if (line) (line.l = Math.min(line.l, x.left)), (line.r = Math.max(line.r, x.right));
        else lines.push({ l: x.left, r: x.right, b: x.bottom });
      }
    }
    return lines.sort((a, b) => a.b - b.b);
  };
  const furiOff = (el: Element) =>
    Math.max(
      0,
      ...[...el.querySelectorAll('.furi-w')].map((w) => {
        const range = document.createRange();
        range.selectNodeContents(w.querySelector('[data-furi]')!);
        const R = range.getBoundingClientRect();
        const base = document.createRange();
        base.setStartAfter(w.querySelector('[data-furi]')!);
        base.setEndAfter(w.lastChild!);
        const B = base.getBoundingClientRect();
        return Math.abs((R.left + R.right) / 2 - (B.left + B.right) / 2);
      }),
    );
  return {
    ja: token('--type-ja-line-size'),
    // 후리가나 글자 하나의 자간(낱말 글자 크기 대비) — match-word 의 묶음 폭 항처럼 넉넉히 type.ruby.tracking 그대로(후리가나가 커지면 CSS 가 이만큼 센다)
    rubyTrack: parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--type-ruby-tracking')),
    body: token('--type-body-size'),
    boundary: token('--container-match-pairs'),
    boxes: [...document.querySelectorAll('[data-smoke-long]')].map((box) => {
      const root = box.querySelector('[role="group"]')!;
      const rootW = root.getBoundingClientRect().width;
      const cells = [...root.querySelector('[role="group"]')!.querySelectorAll('button')].map((b) => {
        const face = b.firstElementChild!;
        const F = face.getBoundingClientRect();
        const cs = getComputedStyle(face);
        const pr = parseFloat(cs.paddingRight);
        const room = F.width - pr - parseFloat(cs.paddingLeft);
        const wordBox = b.querySelector<HTMLElement>('.match-word')!;
        // 바깥 칸(낱말 + 발음 줄)
        const O = wordBox.parentElement!.getBoundingClientRect();
        const lines = lineBoxes(wordBox);
        // 글 덩이 = 실제 줄 상자들의 합, 잉크 = 거기에 후리가나까지
        const L = Math.min(...lines.map((x) => x.l));
        const Rr = Math.max(...lines.map((x) => x.r));
        const furi = [...wordBox.querySelectorAll('[data-furi]')].map((f) => {
          const range = document.createRange();
          range.selectNodeContents(f);
          return range.getBoundingClientRect();
        });
        const inkL = Math.min(L, ...furi.map((x) => x.left));
        const inkR = Math.max(Rr, ...furi.map((x) => x.right));
        // 후리가나를 뺀 글자
        const plain = wordBox.cloneNode(true) as HTMLElement;
        plain.querySelectorAll('[data-furi]').forEach((x) => x.remove());
        // 줄을 안 바꿨을 때의 폭 — 라틴 낱말(이슈 #37)이 실제로 한 줄에 들어가는지 본다
        const probe = wordBox.cloneNode(true) as HTMLElement;
        probe.style.cssText += ';position:absolute;visibility:hidden;white-space:nowrap;max-width:none';
        wordBox.parentElement!.appendChild(probe);
        const natural = probe.getBoundingClientRect().width;
        // 후리가나 여유를 jaLine · body 크기에서 — 후리가나 크기에 바닥(type.ruby.minSize)이 있어 글자 크기에 비례하지 않는다
        const rubyAt = (size: string) => ((probe.style.fontSize = `var(${size})`), parseFloat(getComputedStyle(probe).paddingLeft));
        const rubyJa = rubyAt('--type-ja-line-size');
        const rubyBody = rubyAt('--type-body-size');
        probe.remove();
        return {
          text: plain.textContent ?? '',
          n: Number(wordBox.style.getPropertyValue('--match-chars')),
          square: wordBox.style.getPropertyValue('--match-square') === '1',
          // 후리가나가 붙은 가장 긴 한자 묶음(글자 수) — 줄에서 나뉘지 않는다
          group: Number(wordBox.style.getPropertyValue('--match-group')),
          groupReading: Number(wordBox.style.getPropertyValue('--match-group-reading')),
          natural,
          // 후리가나 여유(한쪽) — 지금 글자 크기 기준
          ruby: parseFloat(getComputedStyle(wordBox).paddingLeft),
          rubyJa,
          rubyBody,
          // 상자 폭 식이 풀렸는지(펼친 식이 엔진 한도를 넘으면 none) · 후리가나가 낱말 칸이 정한 크기(--match-ruby-size → --furi-size)로 그려졌는지
          maxWidth: getComputedStyle(wordBox).maxWidth,
          furiOffSize: furi.length
            ? Math.max(...[...wordBox.querySelectorAll('[data-furi]')].map((f) => Math.abs(parseFloat(getComputedStyle(f).fontSize) - parseFloat(getComputedStyle(wordBox).getPropertyValue('--match-ruby-size')))))
            : 0,
          room,
          fs: parseFloat(getComputedStyle(wordBox).fontSize),
          fw: getComputedStyle(wordBox).fontWeight,
          lines: lines.length,
          startSpread: Math.max(...lines.map((x) => x.l)) - Math.min(...lines.map((x) => x.l)),
          blockOff: Math.abs((L + Rr) / 2 - (O.left + O.right) / 2),
          // 칸(칠한 면) 가운데에서 — 바깥 칸이 글 자리를 다 쓰면 왼쪽 빈 조각이 줄어 칸 왼쪽으로 쏠린다(이슈 #37).
          // 낱말 상자의 왼쪽 틈 - 오른쪽 틈(금칙과 무관한 폭 셈)과 실제 줄 덩이의 칸 가운데 어긋남(금칙 포함)
          boxGap: (() => {
            const B = wordBox.getBoundingClientRect();
            return Math.abs(B.left - F.left - (F.right - B.right));
          })(),
          tileOff: Math.abs((L + Rr) / 2 - (F.left + F.right) / 2),
          // 줄마다 가운데(이슈 #38): 줄 가운데끼리의 차이 · 상자(후리가나 여백 안) 가운데에서 가장 먼 줄 · 상자 가운데의 칸 가운데 어긋남(+ 오른쪽)
          lineSpread: Math.max(...lines.map((x) => (x.l + x.r) / 2)) - Math.min(...lines.map((x) => (x.l + x.r) / 2)),
          lineBoxOff: (() => {
            const B = wordBox.getBoundingClientRect();
            const c = (B.left + B.right) / 2;
            return Math.max(...lines.map((x) => Math.abs((x.l + x.r) / 2 - c)));
          })(),
          boxTileOff: (() => {
            const B = wordBox.getBoundingClientRect();
            return (B.left + B.right) / 2 - (F.left + F.right) / 2;
          })(),
          // 도장 자리(choice.keySize) - 왼쪽 여백(space.1)
          keyGap: pr - parseFloat(cs.paddingLeft),
          // 발음 줄 폭(글 그대로) · 줄 바꾼 낱말 상자의 가장 큰 폭(칸 - 2 × 도장 자리 + 반 글자)
          pronW: (() => {
            const p = wordBox.parentElement!.querySelector('.pron');
            if (!p) return 0;
            const range = document.createRange();
            range.selectNodeContents(p);
            return range.getBoundingClientRect().width;
          })(),
          evenCap: F.width - 2 * pr + parseFloat(getComputedStyle(wordBox).fontSize) / 2,
          outText: Math.max(F.left - inkL, inkR - F.right),
          intoKey: inkR - (F.right - pr),
          furiOff: furiOff(wordBox),
        };
      });
      return { want: Number(box.getAttribute('data-smoke-long')), rootW, cells };
    }),
  };
}

async function matchPairsLongChecks(browser: Browser, label: string) {
  const problems: string[] = [];
  const notes: string[] = [];
  let maxOff = 0;
  let maxTileOff = 0;
  // 칸 가운데 검사를 실제로 받은 칸 수 — 전체 · 후리가나 여유가 있는 칸(max-width 식의 후리가나 여백 갈래)
  let centerChecked = 0;
  let centerCheckedRuby = 0;
  // 줄마다 가운데 검사를 받은 줄 바꾼 비네모 낱말 수(이슈 #38) · 상자 가운데의 칸 가운데 어긋남 가장 큼
  let phraseChecked = 0;
  let maxPhraseOff = 0;
  type M = Awaited<ReturnType<typeof matchPairsLongMeasure>>;
  const check = (m: M, box: M['boxes'][number], name: string) => {
    for (const c of box.cells) {
      const n = `${name} «${c.text}»(${c.n}자)`;
      maxOff = Math.max(maxOff, c.blockOff);
      // 296(container.matchPairs) 아래는 늘 body, 그 위에서는 jaLine 으로(후리가나 여유 포함) 들어가는 낱말만 jaLine. 여유는 그 크기에서 잰 값(후리가나 바닥 type.ruby.minSize 때문에 글자 크기에 비례하지 않는다)
      const need = (size: number) => c.n * size + 2 * (size === m.ja ? c.rubyJa : c.rubyBody);
      const fs = box.rootW >= m.boundary - 0.01 && need(m.ja) <= c.room + 0.01 ? m.ja : m.body;
      if (Math.abs(c.fs - fs) > 0.01) problems.push(`${n} 글자 크기 ${c.fs} (기대 ${fs}, 글 자리 ${c.room.toFixed(1)})`);
      if (c.fw !== '500') problems.push(`${n} 굵기 ${c.fw} (jaLine 500 이어야)`);
      // 라틴 글자가 섞인 낱말은 한 글자 = 1em 이 아니라 실제 폭으로 — 들어가면 한 줄(중간에서 끊지 않음), 안 들어갈 때만 끊는다(이슈 #37)
      // 라틴 낱말의 한 줄 폭은 따로 잰 값이라 글 자리와 0.5px 안쪽으로 붙으면 어느 쪽이든 맞다고 본다
      const one = c.square ? need(fs) <= c.room + 0.01 : c.natural <= c.room - 0.5;
      const two = c.square ? !one : c.natural > c.room + 0.5;
      if (one && c.lines !== 1) problems.push(`${n} 들어가는데 ${c.lines}줄${c.square ? '' : `(한 줄 폭 ${c.natural.toFixed(1)}, 글 자리 ${c.room.toFixed(1)})`}`);
      if (two && c.lines < 2) problems.push(`${n} 안 들어가는데 ${c.lines}줄`);
      // 네모 글자 낱말은 줄 시작을 맞추고, 그 밖의 낱말(띄어 쓴 라틴 구 등)은 줄마다 가운데(이슈 #38)
      if (c.square && c.startSpread > 0.5) problems.push(`${n} 줄 시작이 ${c.startSpread.toFixed(1)}px 어긋남`);
      if (!c.square && c.lines > 1) {
        phraseChecked++;
        maxPhraseOff = Math.max(maxPhraseOff, Math.abs(c.boxTileOff));
        if (c.lineSpread > 1.5) problems.push(`${n} 줄 가운데끼리 ${c.lineSpread.toFixed(1)}px 어긋남(줄마다 가운데여야)`);
        if (c.lineBoxOff > 1.5) problems.push(`${n} 줄이 상자 가운데에서 ${c.lineBoxOff.toFixed(1)}px 벗어남`);
        // 상자가 글 자리를 다 쓰므로 칸 가운데에서 왼쪽으로 (도장 자리 - 왼쪽 여백) ÷ 2 까지 비킨다(styles.css match-word 의 hako-debt)
        if (Math.abs(c.boxTileOff) > c.keyGap / 2 + 0.5) problems.push(`${n} 줄 바꾼 상자가 칸 가운데에서 ${c.boxTileOff.toFixed(1)}px(${(c.keyGap / 2).toFixed(1)} 넘음)`);
      }
      // 금칙으로 첫 줄이 짧아지면 덩이가 반 글자 이내로 치우친다(styles.css match-word 의 hako-debt)
      if (c.blockOff > c.fs / 2 + 0.5) problems.push(`${n} 글 덩이가 가운데에서 ${c.blockOff.toFixed(1)}px 벗어남(반 글자 ${(c.fs / 2).toFixed(1)} 넘음)`);
      // 줄을 바꾼 가나 · 한자 낱말의 상자는 칸 가운데 — 좌우 틈 차이가 반 글자 이내(이슈 #37). 금칙으로 짧아진 첫 줄은 위 blockOff 가 따로 본다.
      // 한 줄 낱말 · 라틴 낱말은 전처럼 도장이 없는 왼쪽 여백을 줄여 쓸 수 있다.
      // 발음 줄이 상자 상한보다 넓은 칸은 뺀다 — 바깥 칸이 발음 줄 폭으로 넓어져 왼쪽으로 쏠리는 것은 알려진 한계(styles.css match-word 의 hako-debt).
      // 후리가나 한자 묶음이 상한보다 넓은 칸도 뺀다 — 상자가 묶음 폭까지 넓어진다(같은 hako-debt). 이런 칸도 도장 자리 침범(intoKey)은 아래에서 본다
      if (c.square && c.lines > 1 && c.pronW <= c.evenCap + 0.5 && (c.group + c.groupReading * m.rubyTrack) * c.fs + 2 * c.ruby <= c.evenCap + 0.5) {
        maxTileOff = Math.max(maxTileOff, c.tileOff);
        centerChecked++;
        if (c.ruby > 0) centerCheckedRuby++;
        if (c.boxGap > c.fs / 2 + 0.5) problems.push(`${n} 줄 바꾼 덩이의 좌우 틈이 ${c.boxGap.toFixed(1)}px 다름(반 글자 ${(c.fs / 2).toFixed(1)} 넘음)`);
        // 실제 줄 덩이: 상자 여유(반 글자 → 가운데에서 1/4) + 금칙으로 짧아진 첫 줄(가운데에서 1/2) = 3/4 글자까지
        if (c.tileOff > c.fs * 0.75 + 0.5) problems.push(`${n} 줄 바꾼 덩이가 칸 가운데에서 ${c.tileOff.toFixed(1)}px 벗어남(3/4 글자 ${(c.fs * 0.75).toFixed(1)} 넘음)`);
      }
      if (c.outText > 0.5) problems.push(`${n} 글 · 후리가나가 칸 밖으로 ${c.outText.toFixed(1)}px`);
      if (c.intoKey > 0.5) problems.push(`${n} 글 · 후리가나가 도장 자리 안으로 ${c.intoKey.toFixed(1)}px`);
      if (c.furiOff > 0.5) problems.push(`${n} 후리가나가 한자 가운데에서 ${c.furiOff.toFixed(1)}px 벗어남`);
      if (c.maxWidth === 'none') problems.push(`${n} 상자 폭(max-width) 식이 풀리지 않음(none)`);
      if (c.furiOffSize > 0.01) problems.push(`${n} 후리가나 크기가 낱말 칸이 정한 크기와 ${c.furiOffSize.toFixed(2)}px 다름`);
    }
  };
  for (const density of ['app', 'site', 'admin']) {
  const { page, errors, close } = await open(browser, 768, 900, { theme: 'light', season: 'spring', density, reducedMotion: true });
  const D = density === 'app' ? '' : `${density} `;
  try {
    await go(page, '/learning/match-pairs');
    const m = await page.evaluate(matchPairsLongMeasure);
    if (m.boxes.length !== 3) problems.push(`긴 낱말 예제를 찾지 못함 (${m.boxes.length})`);
    for (const b of m.boxes) {
      if (Math.abs(b.rootW - b.want) > 0.5) problems.push(`${D}${b.want}px 칸의 MatchPairs 폭이 ${b.rootW.toFixed(1)}`);
      check(m, b, `${D}${b.want}px`);
    }
    // 이슈 재현(앱 밀도): 화면 390 카드 안(칸 153) 의 はじめまして 는 한 줄, 다섯 글자 こんにちは 는 jaLine 그대로
    const card = m.boxes.find((b) => b.want === 318)?.cells ?? [];
    if (density === 'app' && card.find((c) => c.text === 'はじめまして')?.lines !== 1) problems.push('318px(칸 153) はじめまして 가 한 줄이 아님');
    if (density === 'app' && card.find((c) => c.text === 'こんにちは')?.fs !== m.ja) problems.push('318px(칸 153) こんにちは 가 jaLine 크기가 아님');
    // 이슈 #37: 같은 칸의 consonant(라틴 9글자)는 body 한 줄 — 「consona / nt」 로 끊기지 않는다
    if (density === 'app' && card.find((c) => c.text === 'consonant')?.lines !== 1) problems.push('318px(칸 153) consonant 가 한 줄이 아님');
    // 줄 머리 후리가나가 넓은 낱말(承)이 줄을 바꾸는 칸이 적어도 하나 있어야 여유를 본 셈이다
    if (!m.boxes.some((b) => b.cells.some((c) => c.ruby > 1 && c.lines > 1))) problems.push(`${D}후리가나 여유가 있는 낱말이 줄을 바꾸는 칸이 없음`);
    // 첫 칸의 폭을 바꿔 가며 — 296 경계 앞뒤와 더 좁은 폭
    const table: string[] = [];
    for (const w of [360, 340, 318, 300, 296, 295, 292, 270, 252, 240]) {
      await page.evaluate((x) => {
        const el = document.querySelector('[data-smoke-long]') as HTMLElement;
        el.style.maxWidth = `${x}px`;
      }, w);
      await page.waitForTimeout(50);
      const r = await page.evaluate(matchPairsLongMeasure);
      const b = r.boxes[0]!;
      if (Math.abs(b.rootW - w) > 0.5) problems.push(`${D}${w}px 로 바꾼 칸의 MatchPairs 폭이 ${b.rootW.toFixed(1)}`);
      check(r, b, `${D}${w}px`);
      table.push(`${w}:${b.cells.map((c) => `${c.n}자${c.fs}/${c.lines}`).join(',')}`);
    }
    notes.push(`${density}[${table.join(' ')}]`);
  } catch (e) {
    problems.push(`${D}멈춤 — ${(e as Error).message.split('\n')[0]}`);
  }
  if (errors.length) problems.push(`${D}콘솔 오류 ${errors.join(' | ')}`);
  await close();
  }
  // 검사가 헛돌지 않았는지 — 후리가나 여유가 있고 줄을 바꾼 가나 · 한자 칸이 가운데 검사를 받아야 한다(「긴 낱말」 예제의 一生懸命に頑張ります)
  // 띄어 쓴 라틴 구가 줄을 바꾸는 칸이 「긴 낱말」 예제(This is a pen. · nice to meet you.)에 있어야 줄마다 가운데를 본 셈이다
  if (!phraseChecked) problems.push('줄 바꾼 라틴 구가 줄마다 가운데 검사를 받지 않음');
  if (!centerCheckedRuby) problems.push(`후리가나 여유가 있는 줄 바꾼 칸이 가운데 검사를 받지 않음(검사한 칸 ${centerChecked})`);
  if (problems.length) fail(`${label} MatchPairs 긴 낱말: ${problems.join(', ')}`);
  else ok(`${label} MatchPairs 긴 낱말: 들어가는 낱말은 jaLine 그대로 · 칸에 안 들어가는 낱말만 body 한 줄 · body 로도 안 들어가면 네모 글자 낱말은 줄 시작이 같은 덩이로 가운데(± 반 글자, 가장 큼 ${maxOff.toFixed(1)}px · 줄 바꾼 덩이는 칸 가운데에서도 좌우 틈 차이 반 글자 이내 — 금칙 포함 실제 줄 어긋남 3/4 글자 이내, 가장 큼 ${maxTileOff.toFixed(1)}px, 검사한 칸 ${centerChecked} · 그중 후리가나 여유 ${centerCheckedRuby}; 줄 바꾼 라틴 구 줄마다 가운데 ${phraseChecked}칸, 상자의 칸 가운데 어긋남 가장 큼 ${maxPhraseOff.toFixed(1)}px) · 굵기 500 · 글 · 후리가나가 칸 · 도장 자리 안 · 후리가나 한자 위 가운데 · app · site · admin (폭:글자 수 크기/줄 ${notes.join(' ')})`);
}

// MatchPairs 낱말의 언어(이슈 #40) — 「일본어가 아닌 낱말」 예제(wordLang="en")의 칸마다 줄별 글자 · 폭과 첫 줄 끝의 하이픈 폭.
// 하이픈 글자는 DOM 에 없어 첫 줄에 그려진 폭(Chrome 은 따로 된 조각, WebKit 은 줄 끝 글자 상자에 붙음)에서 첫 줄 글자만 한 줄로 잰 폭을 뺀다
function matchPairsWordLangMeasure() {
  return [...document.querySelectorAll('[data-smoke-word-lang] .match-word')].map((w) => {
    const span = w.firstElementChild as HTMLElement;
    const t = span.firstChild as Text;
    const lines: { b: number; s: string; l: number; r: number }[] = [];
    for (let i = 0; i < t.length; i++) {
      const r = document.createRange();
      r.setStart(t, i);
      r.setEnd(t, i + 1);
      // 글자 상자가 둘이면(Chrome — 하이픈 조각이 앞뒤 글자에 함께 잡힘) 그 글자가 놓인 줄은 마지막 상자
      const x = [...r.getClientRects()].filter((y) => y.width > 0).at(-1);
      if (!x) continue;
      const line = lines.find((y) => Math.abs(y.b - x.bottom) < 4);
      if (line) (line.s += t.data[i]), (line.l = Math.min(line.l, x.left)), (line.r = Math.max(line.r, x.right));
      else lines.push({ b: x.bottom, s: t.data[i]!, l: x.left, r: x.right });
    }
    lines.sort((a, b) => a.b - b.b);
    let hyphenW = 0;
    if (lines.length > 1) {
      const first = lines[0]!;
      const drawn = [...span.getClientRects()].filter((x) => x.width > 0 && Math.abs(x.bottom - first.b) < 4);
      const probe = span.cloneNode() as HTMLElement;
      probe.textContent = first.s;
      probe.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap';
      w.appendChild(probe);
      hyphenW = Math.max(...drawn.map((x) => x.right)) - Math.min(...drawn.map((x) => x.left)) - probe.getBoundingClientRect().width;
      probe.remove();
    }
    return {
      word: t.data,
      lang: span.lang,
      hyphens: getComputedStyle(w).hyphens,
      lines: lines.map((x) => x.s.trim()),
      widths: lines.map((x) => x.r - x.l),
      hyphenW,
    };
  });
}

async function matchPairsWordLangChecks(browser: Browser, label: string) {
  const problems: string[] = [];
  const notes: string[] = [];
  // pronunciation 의 사전 음절 자리(pro · nun · ci · a · tion) — 첫 줄이 여기서 끝나야 하이픈 끊기다
  const SYLLABLE = new Set(['pro', 'pronun', 'pronunci', 'pronuncia']);
  for (const width of [390, 768]) {
    const { page, errors, close } = await open(browser, width, 900, { theme: 'light', season: 'spring', density: 'app', reducedMotion: true });
    const w = `${width}px`;
    try {
      await go(page, '/learning/match-pairs');
      await page.locator('[data-smoke-word-lang]').scrollIntoViewIfNeeded();
      const now = await page.evaluate(matchPairsWordLangMeasure);
      // wordLang 없이 그린 모양 — 서버 그림 차이는 lang · 글꼴 클래스 · hyphens-auto 뿐이다(web/ui/test/issue40.test.ts)
      await page.evaluate(() => {
        for (const x of document.querySelectorAll('[data-smoke-word-lang] .match-word')) {
          x.classList.remove('hyphens-auto');
          x.firstElementChild!.setAttribute('lang', 'ja');
          x.firstElementChild!.className = 'jp';
        }
      });
      await page.waitForTimeout(50);
      const before = await page.evaluate(matchPairsWordLangMeasure);
      const get = (list: typeof now, word: string) => list.find((c) => c.word === word);
      const p = get(now, 'pronunciation');
      if (!p) problems.push(`${w} pronunciation 칸을 찾지 못함`);
      else {
        if (p.lang !== 'en' || p.hyphens !== 'auto') problems.push(`${w} pronunciation lang=${p.lang} hyphens=${p.hyphens}`);
        if (p.lines.length !== 2 || !SYLLABLE.has(p.lines[0]!)) problems.push(`${w} pronunciation 이 음절 자리에서 끊기지 않음 «${p.lines.join(' / ')}»`);
        if (p.hyphenW < 2) problems.push(`${w} pronunciation 첫 줄 끝에 하이픈이 없음(조각 - 글자 폭 ${p.hyphenW.toFixed(1)}px)`);
        notes.push(`${w} «${p.lines.join('- / ')}»(하이픈 ${p.hyphenW.toFixed(1)}px, 없을 때 «${get(before, 'pronunciation')?.lines.join(' / ')}»)`);
      }
      for (const word of ['consonant', 'This is a pen.']) {
        const a = get(now, word);
        const o = get(before, word);
        if (!a || !o) {
          problems.push(`${w} «${word}» 칸을 찾지 못함`);
          continue;
        }
        if (a.lines.length !== o.lines.length || a.widths.some((x, i) => Math.abs(x - o.widths[i]!) > 0.5)) problems.push(`${w} «${word}» 가 wordLang 없을 때와 다름 (${a.lines.length}줄 ${a.widths.map((x) => x.toFixed(1))} · 없을 때 ${o.lines.length}줄 ${o.widths.map((x) => x.toFixed(1))})`);
      }
      const n = get(now, 'nice to meet you');
      if (!n) problems.push(`${w} nice to meet you 칸을 찾지 못함`);
      else if (n.hyphens === 'auto' || n.lines.join(' ') !== n.word || n.hyphenW > 1) problems.push(`${w} 띄어 쓴 구에 하이픈 «${n.lines.join(' / ')}» hyphens=${n.hyphens}`);
    } catch (e) {
      problems.push(`${w} 멈춤 — ${(e as Error).message.split('\n')[0]}`);
    }
    if (errors.length) problems.push(`${w} 콘솔 오류 ${errors.join(' | ')}`);
    await close();
  }
  if (problems.length) fail(`${label} MatchPairs 낱말의 언어: ${problems.join(', ')}`);
  else ok(`${label} MatchPairs 낱말의 언어: 칸보다 긴 한 낱말만 음절 자리에서 하이픈 · 들어가는 낱말은 wordLang 없을 때와 줄 수 · 폭이 같음 · 띄어 쓴 구는 하이픈 없음 (${notes.join(', ')})`);
}

if ((targets.includes('/learning/match-pairs')) && section('MatchPairs 좁은 칸 · 긴 낱말 · 낱말의 언어 (Chromium · WebKit)')) {
  const c = await chromium.launch(chromeLaunch);
  await matchPairsNarrowChecks(c, 'Chrome');
  await matchPairsLongChecks(c, 'Chrome');
  await matchPairsWordLangChecks(c, 'Chrome');
  await c.close();
  try {
    const wk = await webkit.launch();
    await matchPairsNarrowChecks(wk, 'WebKit');
    await matchPairsLongChecks(wk, 'WebKit');
    await matchPairsWordLangChecks(wk, 'WebKit');
    await wk.close();
  } catch (e) {
    fail(`WebKit 을 띄우지 못함 — npx playwright-core install webkit (${(e as Error).message.split('\n')[0]})`);
  }
}

// 글 그대로인 줄 안의 후리가나(이슈 #24, plainRuby) — 한국어 글에는 lang="ja" 가 없고 후리가나 조각에만 있으며 읽기가 붙고, 줄바꿈이 그대로,
// 읽기가 글 칸 위로 삐져나가지 않고, 320 · 390 에서 넘침이 없다. 대화 예제는 plain: false 인 일본어 대사 줄도 후리가나로 그리는지 본다
const PLAIN_RUBY = [
  { path: '/learning/chat-thread', sel: '[data-smoke-mixed]', name: 'ChatThread 섞은 대화', jaLine: true },
  { path: '/learning/speaker-bubble', sel: '[data-smoke-plain-ruby]', name: 'SpeakerBubble plainRuby', jaLine: false },
];
async function plainRubyChecks(browser: Browser, label: string) {
  for (const t of PLAIN_RUBY.filter((x) => targets.includes(x.path))) {
    const problems: string[] = [];
    for (const width of [320, 390]) {
      const { page, errors, close } = await open(browser, width, 900, { theme: 'light', season: 'spring', density: 'app', reducedMotion: true });
      try {
        await go(page, t.path);
        const root = page.locator(t.sel);
        await root.scrollIntoViewIfNeeded();
        const r = await root.evaluate((el) => {
          const span = el.querySelector<HTMLElement>('.text-body.whitespace-pre-wrap');
          if (!span) return null;
          const rubies = [...span.querySelectorAll<HTMLElement>('[lang]')];
          const texts: Text[] = [];
          const walk = document.createTreeWalker(span, NodeFilter.SHOW_TEXT);
          for (let n = walk.nextNode(); n; n = walk.nextNode()) texts.push(n as Text);
          // 후리가나 조각(.furi-w) 밖인데 lang="ja" 안에 든 글 — 한국어 글이 일본어로 읽히는 것
          const jaOutside = texts.filter((n) => n.parentElement!.closest('[lang]')?.getAttribute('lang') === 'ja' && !n.parentElement!.closest('.furi-w')).map((n) => n.textContent);
          const box = span.getBoundingClientRect();
          const readings = rubies.map((r) => r.querySelector<HTMLElement>('[data-furi]'));
          const rect = el.getBoundingClientRect();
          const out = [...el.querySelectorAll('*')].filter((e) => {
            const b = e.getBoundingClientRect();
            return b.width > 0 && (b.right > rect.right + 1 || b.left < rect.left - 1);
          }).length;
          const jaGroup = [...el.querySelectorAll<HTMLElement>('[role=group]')].find((g) => g.querySelector('.text-ja-line'));
          return {
            outerLang: span.closest('[lang]')?.getAttribute('lang') ?? '',
            selfLang: span.getAttribute('lang'),
            langs: rubies.map((r) => r.getAttribute('lang')),
            readings: readings.map((f) => ({ text: f?.textContent ?? '', hidden: f?.getAttribute('aria-hidden') === 'true', top: f ? f.getBoundingClientRect().top - box.top : -1 })),
            jaOutside,
            newline: texts.filter((n) => !n.parentElement!.closest('[data-furi]')).some((n) => n.textContent!.includes('\n')),
            literal: /\{[^}]*\|/.test(span.textContent ?? ''),
            out,
            docOver: document.documentElement.scrollWidth - document.documentElement.clientWidth,
            jaLine: jaGroup ? { furi: jaGroup.querySelectorAll('.text-ja-line [lang="ja"] [data-furi]').length } : null,
          };
        });
        const w = `${width}px`;
        if (!r) problems.push(`${w} 글 그대로인 대사 칸을 찾지 못함`);
        else {
          if (r.selfLang || r.outerLang.startsWith('ja')) problems.push(`${w} 바깥 글 칸이 일본어로 읽힘 (lang=${r.selfLang ?? r.outerLang})`);
          if (!r.langs.length) problems.push(`${w} 후리가나 조각이 없음`);
          if (r.langs.some((l) => l !== 'ja')) problems.push(`${w} 글 칸 안 lang 이 ja 가 아닌 요소 (${r.langs.join(',')})`);
          if (r.jaOutside.length) problems.push(`${w} 후리가나 조각 밖 글이 lang="ja" 안에 있음 «${r.jaOutside.join('')}»`);
          for (const f of r.readings) {
            if (!f.text) problems.push(`${w} 후리가나 조각에 읽기가 없음`);
            else if (!f.hidden) problems.push(`${w} 읽기 «${f.text}» 가 화면 읽기에 노출됨`);
            else if (f.top < -0.5) problems.push(`${w} 읽기 «${f.text}» 가 글 칸 위로 ${(-f.top).toFixed(1)}px 삐져나감(윗줄과 겹침)`);
          }
          if (!r.newline) problems.push(`${w} 줄바꿈이 사라짐`);
          if (r.literal) problems.push(`${w} {漢字|かんじ} 표기가 글 그대로 남음`);
          if (r.out) problems.push(`${w} 예제 칸 밖으로 나간 요소 ${r.out}개`);
          if (r.docOver > 0) problems.push(`${w} 문서 가로 넘침 ${r.docOver}px`);
          if (t.jaLine && !r.jaLine?.furi) problems.push(`${w} plain: false 인 일본어 대사 줄에 후리가나가 없음`);
        }
      } catch (e) {
        problems.push(`${width}px 멈춤 — ${(e as Error).message.split('\n')[0]}`);
      }
      if (errors.length) problems.push(`${width}px 콘솔 오류 ${errors.join(' | ')}`);
      await close();
    }
    if (problems.length) fail(`${label} ${t.name}: ${problems.join(', ')}`);
    else ok(`${label} ${t.name}: 한국어 글에는 lang 이 없고 후리가나 조각에만 lang="ja" · 읽기(화면 읽기에서 숨김) · 줄바꿈 그대로 · 읽기가 윗줄로 삐져나가지 않음 · 320 · 390 넘침 없음${t.jaLine ? ' · 일본어 대사 줄(plain: false)은 후리가나' : ''}`);
  }
}

if ((PLAIN_RUBY.some((x) => targets.includes(x.path))) && section('글 그대로인 줄 안의 후리가나 (Chromium · WebKit)')) {
  const c = await chromium.launch(chromeLaunch);
  await plainRubyChecks(c, 'Chrome');
  await c.close();
  try {
    const wk = await webkit.launch();
    await plainRubyChecks(wk, 'WebKit');
    await wk.close();
  } catch (e) {
    fail(`WebKit 을 띄우지 못함 — npx playwright-core install webkit (${(e as Error).message.split('\n')[0]})`);
  }
}

if (section('제자리 편집 (Chromium · WebKit)')) {
  const c = await chromium.launch(chromeLaunch);
  await inlineEditChecks(c, 'Chrome');
  await c.close();
  try {
    const wk = await webkit.launch();
    await inlineEditChecks(wk, 'WebKit');
    await wk.close();
  } catch (e) {
    fail(`WebKit 을 띄우지 못함 — npx playwright-core install webkit (${(e as Error).message.split('\n')[0]})`);
  }
}

async function micButtonSizeChecks(browser: Browser, label: string) {
  const problems: string[] = [];
  const { page, errors, close } = await open(browser, 390, 900, { theme: 'light', season: 'spring', density: 'app', reducedMotion: false });
  try {
    await go(page, '/learning/mic-button');
    await page.locator('[data-smoke-mic="sm"]').scrollIntoViewIfNeeded();
    // 고리가 level 1 로 커지는 snappy 스프링이 끝날 때까지
    await page.waitForTimeout(600);
    const want = { sm: { d: 40, icon: 16 }, md: { d: 56, icon: 20 }, lg: { d: 72, icon: 24 } } as const;
    for (const size of ['sm', 'md', 'lg'] as const) {
      const mic = page.locator(`[data-smoke-mic="${size}"]`);
      // 390 에서는 칸이 세로로 쌓인다 — elementFromPoint 는 화면 안 점만 보므로 재기 전에 화면 안으로
      await mic.scrollIntoViewIfNeeded();
      const m = await mic.evaluate((b) => {
        const B = b.getBoundingClientRect();
        const room = b.parentElement!.getBoundingClientRect();
        const ring = b.querySelector('span')!.getBoundingClientRect();
        const hint = b.parentElement!.nextElementSibling!.getBoundingClientRect();
        const icon = b.querySelector('svg')!.getBoundingClientRect();
        const cx = B.left + B.width / 2;
        const cy = B.top + B.height / 2;
        // 지름 44 의 가장자리 바로 안쪽(중심에서 21) 네 점이 버튼을 누르는지
        const touch = [[21, 0], [-21, 0], [0, 21], [0, -21]].every(([dx, dy]) => b.contains(document.elementFromPoint(cx + dx!, cy + dy!)));
        return { w: B.width, h: B.height, ringOut: Math.max(room.top - ring.top, ring.bottom - room.bottom, room.left - ring.left, ring.right - room.right), ringBottom: ring.bottom, hintTop: hint.top, icon: icon.width, touch };
      });
      const name = `${size}`;
      if (Math.abs(m.w - want[size].d) > 0.5 || Math.abs(m.h - want[size].d) > 0.5) problems.push(`${name} 지름 ${m.w}×${m.h} (기대 ${want[size].d})`);
      if (Math.abs(m.icon - want[size].icon) > 0.5) problems.push(`${name} 아이콘 ${m.icon} (기대 ${want[size].icon})`);
      // 고리는 원 밖 4(-inset-1)에서 시작하고 ringRoom 은 그 바깥으로 커지는 몫이라, 비워 둔 자리 밖으로는 4 까지만 나간다 (lg 도 같다)
      if (m.ringOut > 4.5) problems.push(`${name} 가장 큰 고리가 비워 둔 자리 밖으로 ${m.ringOut.toFixed(1)}px 나감`);
      if (m.ringBottom > m.hintTop + 0.5) problems.push(`${name} 고리가 안내 글자를 덮음`);
      if (!m.touch) problems.push(`${name} 누를 수 있는 영역이 44 보다 작음`);
    }
  } catch (e) {
    problems.push(`멈춤 — ${(e as Error).message.split('\n')[0]}`);
  }
  if (errors.length) problems.push(`콘솔 오류 ${errors.join(' | ')}`);
  await close();
  if (problems.length) fail(`${label} MicButton 크기: ${problems.join(', ')}`);
  else ok(`${label} MicButton 크기: sm 40 · md 56 · lg 72 지름과 아이콘 16 · 20 · 24, 가장 큰 고리가 안내 글자를 덮지 않음, 누를 수 있는 영역 44 이상`);
}

if ((targets.includes('/learning/mic-button')) && section('MicButton 크기 (Chromium · WebKit)')) {
  const c = await chromium.launch(chromeLaunch);
  await micButtonSizeChecks(c, 'Chrome');
  await c.close();
  try {
    const wk = await webkit.launch();
    await micButtonSizeChecks(wk, 'WebKit');
    await wk.close();
  } catch (e) {
    fail(`WebKit 을 띄우지 못함 — npx playwright-core install webkit (${(e as Error).message.split('\n')[0]})`);
  }
}

// AnswerLine 작은 조각(이슈 #31) — 「크기」 예제의 md · sm(영어 10개) · sm-ruby(후리가나 섞임)
async function answerLineSizeChecks(browser: Browser, label: string) {
  const problems: string[] = [];
  const notes: string[] = [];
  // site 밀도는 본문이 18/28 로 커진다 — 후리가나 섞인 sm 조각이 44 를 넘어 첫 조각을 놓을 때 답 줄이 자라지 않는지 본다
  for (const [width, density] of [[390, 'app'], [320, 'app'], [390, 'site']] as const) {
    const w = density === 'app' ? `${width}px` : `${width}px ${density}`;
    const { page, errors, close } = await open(browser, width, 900, { theme: 'light', season: 'spring', density, reducedMotion: false });
    try {
      await go(page, '/learning/answer-line');
      // 조각 줄 수 · 높이(답 줄 + 보관함 + 빈 칸) · 줄 밖으로 나간 조각. scale 이 1 이 아니면 글자 크기 배율(루트 font-size)
      const measure = (scale: number) =>
        page.evaluate((scale) => {
          document.documentElement.style.fontSize = scale === 1 ? '' : `${scale * 100}%`;
          return [...document.querySelectorAll<HTMLElement>('[data-smoke-tiles]')].map((ex) => {
            const [line, bank] = [...ex.querySelectorAll<HTMLElement>('[role=group]')];
            const tiles = (g: HTMLElement) => [...g.children].filter((c) => c.classList.contains('inline-flex')) as HTMLElement[];
            // 줄마다 늘여 맞추는 것(flex stretch)을 빼고 조각 제 높이를 잰다 — 다른 줄의 조각끼리도 같아야 한다
            for (const g of [line!, bank!]) g.style.alignItems = 'flex-start';
            const all = [...tiles(line!), ...tiles(bank!)];
            const hs = all.map((t) => t.getBoundingClientRect().height);
            for (const g of [line!, bank!]) g.style.alignItems = '';
            const box = ex.getBoundingClientRect();
            const out = all.filter((t) => t.getBoundingClientRect().right > box.right + 0.5 || t.getBoundingClientRect().left < box.left - 0.5).length;
            const rows = new Set(tiles(bank!).map((t) => Math.round(t.getBoundingClientRect().top))).size;
            // 진짜 읽기(보이지 않는 읽기 칸 빼고)가 조각 안 · 한자와 1px 이상 떨어져 있는지 (잉크 기준)
            const furi = { count: 0, minGap: Infinity, outside: 0 };
            for (const r of ex.querySelectorAll<HTMLElement>('[data-furi]')) {
              const text = r.textContent ?? '';
              if (!text.trim() || r.closest('.invisible')) continue;
              const word = r.parentElement!;
              const tile = word.closest('button')!.getBoundingClientRect();
              const rr = document.createRange();
              rr.selectNodeContents(r);
              const rb = rr.getBoundingClientRect();
              const base = document.createRange();
              base.setStartAfter(r);
              base.setEnd(word, word.childNodes.length);
              const bb = base.getBoundingClientRect();
              const ink = (el: Element, text: string, rect: DOMRect) => {
                const ctx = document.createElement('canvas').getContext('2d')!;
                const cs = getComputedStyle(el);
                ctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
                const m = ctx.measureText(text);
                const baseline = rect.bottom - m.fontBoundingBoxDescent;
                return { top: baseline - m.actualBoundingBoxAscent, bottom: baseline + m.actualBoundingBoxDescent };
              };
              const baseText = [...word.childNodes].filter((n) => n !== r).map((n) => n.textContent).join('');
              furi.count++;
              const reading = ink(r, text, rb);
              furi.minGap = Math.min(furi.minGap, ink(word, baseText, bb).top - reading.bottom);
              const top = reading.top;
              if (top < tile.top - 0.5 || rb.left < tile.left - 0.5 || rb.right > tile.right + 0.5) furi.outside++;
            }
            return { name: ex.dataset.smokeTiles!, rows, min: Math.min(...hs), max: Math.max(...hs), out, furi };
          });
        }, scale);
      for (const scale of [1, 1.5]) {
        const at = scale === 1 ? w : `${w} 글자 1.5배`;
        const r = await measure(scale);
        if (r.length !== 3) problems.push(`${at} 「크기」 예제를 ${r.length}개 찾음 (기대 3)`);
        for (const x of r) {
          if (x.max - x.min > 0.5) problems.push(`${at} ${x.name} 조각 높이가 다름 ${x.min.toFixed(2)}–${x.max.toFixed(2)}`);
          if (x.out) problems.push(`${at} ${x.name} 예제 밖으로 나간 조각 ${x.out}개`);
          if (x.name !== 'md' && x.min < 44 - 0.5) problems.push(`${at} ${x.name} 조각 높이 ${x.min.toFixed(2)} < 44`);
          if (x.name === 'sm-ruby' && (x.furi.count < 7 || x.furi.minGap < 1 || x.furi.outside)) problems.push(`${at} sm-ruby 후리가나 ${x.furi.count}개 · 최소 틈 ${x.furi.minGap.toFixed(2)}px · 조각 밖 ${x.furi.outside}`);
        }
        if (scale === 1) {
          const by = Object.fromEntries(r.map((x) => [x.name, x]));
          if (width === 390 && density === 'app' && (by.sm?.rows ?? 99) > 3) problems.push(`${w} sm 보관함이 ${by.sm?.rows}줄 (기대 3줄 이하)`);
          if ((by.sm?.rows ?? 99) >= (by.md?.rows ?? 0)) problems.push(`${w} sm 보관함 ${by.sm?.rows}줄이 기본 ${by.md?.rows}줄보다 적지 않음`);
          notes.push(`${w} 보관함 md ${by.md?.rows}줄 · sm ${by.sm?.rows}줄, 높이 md ${by.md?.min.toFixed(0)} · sm ${by.sm?.min.toFixed(0)} · sm-ruby ${by['sm-ruby']?.min.toFixed(0)}`);
        } else notes.push(`${w} 글자 1.5배 높이 sm ${r[1]?.min.toFixed(1)} · sm-ruby ${r[2]?.min.toFixed(1)}`);
      }
      await measure(1);

      // 누르기로 옮기기 — sm · sm-ruby 예제에서 보관함 첫 조각을 답 줄로. 떠난 자리는 같은 크기의 빈 칸이라 보관함은 그대로,
      // 답 줄은 빈 줄 최소 높이(64)에서 자라지 않고, 다시 누르면 원래 자리로
      if (width === 390) {
        for (const name of ['sm', 'sm-ruby']) {
          const ex = page.locator(`[data-smoke-tiles="${name}"]`);
          await ex.scrollIntoViewIfNeeded();
          const line = ex.locator('[role=group]').first();
          const bank = ex.locator('[role=group]').nth(1);
          const total = await bank.locator('button').count();
          const rects = () => bank.evaluate((g) => [...g.children].map((c) => { const b = c.getBoundingClientRect(); return [b.left, b.top, b.width, b.height]; }));
          const lineH = () => line.evaluate((g) => g.getBoundingClientRect().height);
          const before = await rects();
          const h0 = await lineH();
          await bank.locator('button').first().click();
          await page.waitForTimeout(700);
          const inLine = await line.locator('button').count();
          const after = await rects();
          const h1 = await lineH();
          const moved = before.filter((b, i) => b.some((v, k) => Math.abs(v - after[i]![k]!) > 0.5)).length;
          if (inLine !== 1) problems.push(`${w} ${name} 조각을 눌렀는데 답 줄 조각 ${inLine}개 (기대 1)`);
          if (moved) problems.push(`${w} ${name} 조각을 옮긴 뒤 보관함 자리 ${moved}개가 움직임`);
          if (Math.abs(h1 - h0) > 0.5) problems.push(`${w} ${name} 첫 조각을 놓자 답 줄 높이가 ${h0.toFixed(1)} → ${h1.toFixed(1)}`);
          notes.push(`${w} ${name} 답 줄 ${h0.toFixed(1)}→${h1.toFixed(1)} · 조각 ${after[0]![3]!.toFixed(1)}`);
          await line.locator('button').first().click();
          await page.waitForTimeout(700);
          const back = await line.locator('button').count();
          const bankButtons = await bank.locator('button').count();
          if (back !== 0 || bankButtons !== total) problems.push(`${w} ${name} 답 줄 조각을 다시 눌러도 돌아가지 않음 (답 줄 ${back} · 보관함 ${bankButtons}/${total})`);
        }
      }
    } catch (e) {
      problems.push(`${w} 멈춤 — ${(e as Error).message.split('\n')[0]}`);
    }
    if (errors.length) problems.push(`${w} 콘솔 오류 ${errors.join(' | ')}`);
    await close();
  }
  if (problems.length) fail(`${label} AnswerLine 작은 조각: ${problems.join(', ')}`);
  else ok(`${label} AnswerLine 작은 조각: 390 에서 sm 보관함 3줄 이하 · 기본보다 줄 수가 적음 · 조각 높이 44 이상 · 한 문제 안 조각 높이가 같음(글자 1.5배 포함) · 후리가나 틈 1px 이상 · 조각 밖 없음 · 누르기로 옮겨도 보관함 · 답 줄 높이 그대로이고 되돌림(sm · sm-ruby, app · site 밀도) · 320 · 390 예제 밖 없음 (${notes.join(', ')})`);
}

if ((targets.includes('/learning/answer-line')) && section('AnswerLine 작은 조각 (Chromium · WebKit)')) {
  const c = await chromium.launch(chromeLaunch);
  await answerLineSizeChecks(c, 'Chrome');
  await c.close();
  try {
    const wk = await webkit.launch();
    await answerLineSizeChecks(wk, 'WebKit');
    await wk.close();
  } catch (e) {
    fail(`WebKit 을 띄우지 못함 — npx playwright-core install webkit (${(e as Error).message.split('\n')[0]})`);
  }
}

async function tabsPanelHeightChecks(browser: Browser, label: string, reducedMotion: boolean) {
  const { page, errors, close } = await open(browser, 1280, 800, { theme: 'light', season: 'spring', density: 'app', reducedMotion });
  page.setDefaultTimeout(8000);
  const problems: string[] = [];
  const mode = reducedMotion ? '동작 줄이기' : '보통';
  let measured = '';
  try {
    await go(page, '/navigation/tabs');
    // 패널 자리 = 탭 줄 바로 다음 칸
    const area = (name: string) =>
      page.getByRole('tablist', { name, exact: true }).evaluate((l) => {
        const a = l.nextElementSibling as HTMLElement;
        // style 속성 통째로 — overflow 축약은 X · Y 가 둘 다 있어야 값이 나와 overflow-y 하나만 남은 것을 놓친다
        return { h: a.getBoundingClientRect().height, style: a.getAttribute('style') ?? '', panels: a.querySelectorAll('[role="tabpanel"]').length };
      });
    // 기본(tallest) — 탭을 바꿔도 패널 자리 높이가 그대로
    const base = page.getByRole('tablist', { name: '장면 보기', exact: true });
    await base.scrollIntoViewIfNeeded();
    const b0 = (await area('장면 보기')).h;
    await base.getByRole('tab', { name: /듣기/ }).click();
    await page.waitForTimeout(700);
    const b1 = (await area('장면 보기')).h;
    if (Math.abs(b1 - b0) > 0.5) problems.push(`기본 탭의 패널 자리 높이가 바뀜 (${b0.toFixed(1)} → ${b1.toFixed(1)})`);

    // selected — 짧은 탭으로 바꾸면 자리가 줄고, 탭 줄은 화면에서 제자리
    const rec = page.getByRole('tablist', { name: '학습 기록', exact: true });
    await rec.evaluate((l) => window.scrollTo(0, window.scrollY + l.getBoundingClientRect().top - 120));
    await page.waitForTimeout(150);
    const tall = await area('학습 기록');
    const top0 = await rec.evaluate((l) => l.getBoundingClientRect().top);
    // 누른 뒤 두 프레임 — 높이는 아직 움직이는 중(동작 줄이기면 이미 끝), 새 패널은 아직 옅다
    const first = await rec.getByRole('tab', { name: /목록/ }).evaluate(async (t) => {
      (t as HTMLElement).click();
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const a = t.closest('[role="tablist"]')!.nextElementSibling as HTMLElement;
      const shown = document.getElementById(t.getAttribute('aria-controls')!)!;
      // 고르지 않은 패널은 높이 0 으로 접혀 있어야 한다
      const open = [...a.querySelectorAll<HTMLElement>('[role="tabpanel"]')].filter((x) => x.offsetHeight > 0).map((x) => x.id);
      const cs = getComputedStyle(a);
      return { h: a.getBoundingClientRect().height, opacity: Number(getComputedStyle(shown).opacity), open, id: shown.id, ox: cs.overflowX, oy: cs.overflowY };
    });
    await page.waitForTimeout(900);
    const short = await area('학습 기록');
    const top1 = await rec.evaluate((l) => l.getBoundingClientRect().top);
    if (first.open.length !== 1 || first.open[0] !== first.id) problems.push(`높이를 차지한 패널이 고른 패널 하나가 아님 (${first.open.join(' ')})`);
    if (short.h > tall.h - 40) problems.push(`짧은 탭으로 바꿔도 패널 자리가 줄지 않음 (${tall.h.toFixed(1)} → ${short.h.toFixed(1)})`);
    if (Math.abs(top1 - top0) > 0.5) problems.push(`자리가 줄며 탭 줄이 화면에서 ${(top1 - top0).toFixed(1)}px 움직임`);
    if (short.panels !== 3) problems.push(`고르지 않은 패널이 DOM 에서 빠짐 (패널 ${short.panels}개)`);
    if (short.style) problems.push(`움직임이 끝난 뒤 인라인 높이가 남음 (${short.style})`);
    if (reducedMotion ? Math.abs(first.h - short.h) > 0.5 : !(first.h > short.h + 1 && first.h <= tall.h + 0.5))
      problems.push(`${reducedMotion ? '높이가 바로 바뀌지 않음' : '높이가 직전 높이에서 이어 줄지 않음'} (첫 프레임 ${first.h.toFixed(1)}, 직전 ${tall.h.toFixed(1)}, 끝 ${short.h.toFixed(1)})`);
    // 움직이는 동안 세로만 자른다 — 좌우를 자르면 패널 가장자리 그림자 · 포커스 테두리가 잘린다
    if (!reducedMotion && (first.ox !== 'visible' || first.oy !== 'clip')) problems.push(`움직이는 동안 자르기가 세로만이 아님 (x ${first.ox}, y ${first.oy})`);
    if (!(first.opacity < 0.95)) problems.push(`새 패널이 투명도로 나타나지 않음 (첫 프레임 opacity ${first.opacity})`);
    // 다시 긴 탭 — 원래 높이로 돌아온다
    await rec.getByRole('tab', { name: /요약/ }).click();
    await page.waitForTimeout(900);
    const back = await area('학습 기록');
    measured = `${tall.h.toFixed(0)} → ${short.h.toFixed(0)}px, 첫 프레임 높이 ${first.h.toFixed(0)} · opacity ${first.opacity.toFixed(2)}`;
    if (Math.abs(back.h - tall.h) > 0.5) problems.push(`긴 탭으로 돌아와도 높이가 다름 (${tall.h.toFixed(1)} → ${back.h.toFixed(1)})`);
    if (back.style) problems.push(`긴 탭으로 돌아온 뒤 인라인 높이가 남음 (${back.style})`);
    // 움직이는 도중에 되돌리기 — 끝나면 인라인 값 없이 원래 높이
    await rec.getByRole('tab', { name: /목록/ }).evaluate(async (t) => {
      (t as HTMLElement).click();
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      t.closest('[role="tablist"]')!.querySelector<HTMLElement>('[aria-controls$="-panel-summary"]')!.click();
    });
    await page.waitForTimeout(900);
    const mid = await area('학습 기록');
    if (mid.style) problems.push(`도중에 되돌린 뒤 인라인 높이가 남음 (${mid.style})`);
    if (Math.abs(mid.h - tall.h) > 0.5) problems.push(`도중에 되돌린 뒤 높이가 다름 (${tall.h.toFixed(1)} → ${mid.h.toFixed(1)})`);
    // 고르지 않은 패널 안의 부품도 크기 재기 · scrollTo 가 돈다 — 세 번째 장(defaultIndex 2)에서 시작한 Carousel 은 탭을 열어도 그 장.
    // Chrome 은 처음 로드 그대로 본다. WebKit 만 다른 페이지에서 옮겨 와 연다 — 첫 로드 때 레이아웃이 잡히기 전에 Carousel 이 굴려
    // 0번으로 돌아가는 Carousel 자체의 한계(useSnapPager 의 hako-debt, Tabs 와 무관 — Carousel 단독 · tallest 에서도 같다)
    if (label === 'WebKit') {
      await go(page, '/navigation/breadcrumb');
      await page.locator('a[href="/navigation/tabs"]').first().click();
      await rec.waitFor();
      await page.waitForTimeout(400);
    }
    await rec.scrollIntoViewIfNeeded();
    await rec.getByRole('tab', { name: /카드/ }).click();
    await page.waitForTimeout(900);
    const card = await page.locator('section[aria-label="복습할 단어"]').evaluate((sec) => {
      const scroller = sec.querySelector<HTMLElement>('[data-index]')!.parentElement!;
      const slide = scroller.querySelector<HTMLElement>('[data-index="2"]')!;
      const dots = [...sec.querySelectorAll('span[aria-hidden="true"] > span')];
      return { dot: dots.findIndex((d) => d.classList.contains('bg-text')), off: slide.offsetLeft - scroller.scrollLeft };
    });
    if (card.dot !== 2 || Math.abs(card.off) > 2) problems.push(`숨어 있던 패널의 Carousel 이 세 번째 장이 아님 (점 ${card.dot}, 장 자리 어긋남 ${card.off}px)`);
  } catch (e) {
    problems.push(`멈춤 — ${(e as Error).message.split('\n')[0]}`);
  }
  if (errors.length) problems.push(`콘솔 오류 ${errors.join(' | ')}`);
  if (problems.length) fail(`${label} ${mode} Tabs panelHeight: ${problems.join(', ')}`);
  else ok(`${label} ${mode} Tabs panelHeight: 기본은 높이 그대로 · selected 는 짧은 탭에서 자리가 줄고 탭 줄 제자리 · ${reducedMotion ? '높이 즉시' : '높이 이어서'} · 투명도로 나타남 · 패널 DOM 유지 · 도중에 되돌려도 원래 높이 · 숨어 있던 Carousel 장 유지 (${measured})`);
  await close();
}

if ((targets.includes('/navigation/tabs')) && section('Tabs 패널 높이 (Chromium · WebKit)')) {
  const c = await chromium.launch(chromeLaunch);
  for (const r of [false, true]) await tabsPanelHeightChecks(c, 'Chrome', r);
  await c.close();
  try {
    const wk = await webkit.launch();
    for (const r of [false, true]) await tabsPanelHeightChecks(wk, 'WebKit', r);
    await wk.close();
  } catch (e) {
    fail(`WebKit 을 띄우지 못함 — npx playwright-core install webkit (${(e as Error).message.split('\n')[0]})`);
  }
}

/** 화면에 실제로 그려진 한 점의 색 [r, g, b] — 겹(::before)과 반투명 바탕까지 합친 결과라 계산된 스타일로는 볼 수 없다 */
async function pixelAt(page: Page, x: number, y: number) {
  const png = await page.screenshot({ clip: { x: Math.round(x), y: Math.round(y), width: 1, height: 1 } });
  // 1×1 PNG: IHDR 의 색 형식(2=RGB · 6=RGBA) + IDAT 를 풀면 [거르기 1바이트, 첫 점]. 이웃이 없어 어느 거르기든 첫 점은 날것 그대로다
  const colorType = png[25]!;
  const chunks: Buffer[] = [];
  for (let i = 8; i < png.length; ) {
    const len = png.readUInt32BE(i);
    if (png.toString('ascii', i + 4, i + 8) === 'IDAT') chunks.push(png.subarray(i + 8, i + 8 + len));
    i += 12 + len;
  }
  const raw = inflateSync(Buffer.concat(chunks));
  if (colorType !== 2 && colorType !== 6) throw new Error(`PNG 색 형식 ${colorType}`);
  return [raw[1]!, raw[2]!, raw[3]!] as const;
}
const sameColor = (a: readonly number[], b: readonly number[]) => a.every((v, i) => Math.abs(v - b[i]!) <= 2);

async function swipeSelectedChecks(browser: Browser, label: string) {
  const problems: string[] = [];
  for (const theme of ['light', 'dark'] as const) {
    const { page, errors, close } = await open(browser, 1280, 900, { theme, season: 'spring', density: 'app', reducedMotion: false });
    page.setDefaultTimeout(8000);
    try {
      await go(page, '/data-display/swipe-actions');
      const fig = page.locator('main figure').filter({ hasText: '고른 줄' }).first();
      await fig.scrollIntoViewIfNeeded();
      const rows = fig.locator('li');
      // 줄 가운데 높이에서 ListItem 칸의 빈 곳(글자 오른쪽)과 「더 보기」 단추 오른쪽 여백 — 둘 다 글자 · 아이콘 · 둥근 모서리가 없는 바탕만
      const sample = async (i: number) => {
        const row = (await rows.nth(i).boundingBox())!;
        const more = (await rows.nth(i).getByRole('button', { name: /더 보기$/ }).boundingBox())!;
        const y = row.y + row.height / 2;
        return { item: await pixelAt(page, row.x + (more.x - row.x) * 0.75, y), more: await pixelAt(page, row.x + row.width - 3, y) };
      };
      const fmt = (c: readonly number[]) => `rgb(${c.join(',')})`;
      const check = (what: string, s: { item: readonly number[]; more: readonly number[] }) => {
        if (!sameColor(s.item, s.more)) problems.push(`${theme} ${what}: ListItem 칸 ${fmt(s.item)} · 더 보기 칸 ${fmt(s.more)} 이 다름`);
      };
      if ((await rows.nth(0).locator('[aria-current]').count()) !== 1) problems.push(`${theme} 고른 줄의 ListItem 에 aria-current 가 없음`);
      await page.mouse.move(0, 0);
      await page.waitForTimeout(200);
      const selected = await sample(0);
      const rest = await sample(1);
      check('고른 줄', selected);
      check('보통 줄', rest);
      if (sameColor(selected.item, rest.item)) problems.push(`${theme} 고른 줄 바탕이 보통 줄과 같음 (${fmt(selected.item)})`);
      // 올림 · 누름 — 보통 줄 · 고른 줄 모두 한 줄 전체가 한 색이고, 쉴 때와 다르다
      // 보통 줄을 누르면 그 줄이 골라지므로 고른 줄부터 본다
      for (const [i, name, restColor] of [[0, '고른 줄', selected.item], [1, '보통 줄', rest.item]] as const) {
        const box = (await rows.nth(i).boundingBox())!;
        await page.mouse.move(box.x + 24, box.y + box.height / 2);
        await page.waitForTimeout(200);
        const hover = await sample(i);
        check(`${name} 올림`, hover);
        if (sameColor(hover.item, restColor)) problems.push(`${theme} ${name} 올림 바탕이 쉴 때와 같음`);
        await page.mouse.down();
        await page.waitForTimeout(200);
        const pressed = await sample(i);
        check(`${name} 누름`, pressed);
        if (sameColor(pressed.item, hover.item)) problems.push(`${theme} ${name} 누름 바탕이 올림과 같음`);
        await page.mouse.up();
        await page.mouse.move(0, 0);
        await page.waitForTimeout(200);
      }
      if ((await rows.nth(1).locator('[aria-current]').count()) !== 1 || (await rows.nth(0).locator('[aria-current]').count()) !== 0) problems.push(`${theme} 보통 줄을 눌렀는데 고른 줄이 옮겨 가지 않음`);
    } catch (e) {
      problems.push(`${theme} 멈춤 — ${(e as Error).message.split('\n')[0]}`);
    }
    if (errors.length) problems.push(`${theme} 콘솔 오류 ${errors.join(' | ')}`);
    await close();
  }
  if (problems.length) fail(`${label} SwipeActions 고른 줄: ${problems.join(', ')}`);
  else ok(`${label} SwipeActions 고른 줄: 고른 바탕 · 올림 · 누름이 ListItem 칸과 「더 보기」 칸에서 같은 색 (밝게 · 어둡게), aria-current`);
}

if ((targets.some((p) => p.includes('/data-display/swipe-actions'))) && section('SwipeActions 고른 줄 (Chromium · WebKit)')) {
  const c = await chromium.launch(chromeLaunch);
  await swipeSelectedChecks(c, 'Chrome');
  await c.close();
  try {
    const wk = await webkit.launch();
    await swipeSelectedChecks(wk, 'WebKit');
    await wk.close();
  } catch (e) {
    fail(`WebKit 을 띄우지 못함 — npx playwright-core install webkit (${(e as Error).message.split('\n')[0]})`);
  }
}

async function speechResultCompactChecks(browser: Browser, label: string) {
  const problems: string[] = [];
  for (const width of [320, 390]) {
    const { page, errors, close } = await open(browser, width, 900, { theme: 'light', season: 'spring', density: 'admin', reducedMotion: true });
    try {
      await go(page, '/learning/speech-result');
      const fig = page.locator('main figure').filter({ hasText: '표 칸 안에' }).first();
      await fig.scrollIntoViewIfNeeded();
      const cells = await fig.locator('[data-smoke-speech-cell]').evaluateAll((tds) =>
        tds.map((td) => {
          const T = td.getBoundingClientRect();
          const group = td.querySelector<HTMLElement>('[role="group"]')!;
          const G = group.getBoundingClientRect();
          const parts = [...group.children] as HTMLElement[];
          const shown = [...group.querySelectorAll<HTMLElement>('*')].filter((e) => !e.closest('.sr-only'));
          const out = shown.filter((e) => {
            const r = e.getBoundingClientRect();
            return r.width > 0 && (r.right > T.right + 1 || r.left < T.left - 1);
          }).length;
          const box = td.closest('table')!.parentElement!;
          // 한 줄로 놓았을 때의 폭 — 칸 안쪽 폭보다 좁으면 한 줄, 넓으면 줄을 바꿔야 한다 (재고 바로 되돌린다)
          const was = group.style.width;
          group.style.width = 'max-content';
          const natural = group.getBoundingClientRect().width;
          group.style.width = was;
          const cs = getComputedStyle(td);
          const room = td.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
          return {
            fits: natural <= room + 0.5,
            text: (group.textContent ?? '').slice(0, 12),
            words: parts.filter((p) => p.querySelector('[lang="ja"]')).length,
            notInline: parts.filter((p) => getComputedStyle(p).display !== 'inline').length,
            groupDisplay: getComputedStyle(group).display,
            lines: Math.round(G.height / parseFloat(getComputedStyle(group).lineHeight)),
            groupOverflow: group.scrollWidth - group.clientWidth,
            boxOverflow: box.scrollWidth - box.clientWidth,
            out,
            said: [...group.querySelectorAll('.sr-only')].map((s) => s.textContent ?? ''),
            empty: group.textContent === '인식된 말 없음',
          };
        }),
      );
      if (cells.length !== 3) problems.push(`${width}px 인식 결과 칸을 찾지 못함 (${cells.length})`);
      for (const c of cells) {
        const name = `${width}px «${c.text}»`;
        if (c.groupDisplay !== 'block' || c.notInline) problems.push(`${name} 글 한 줄로 흐르지 않음 (묶음 ${c.groupDisplay}, inline 이 아닌 조각 ${c.notInline})`);
        if (c.out) problems.push(`${name} 칸 밖으로 나간 요소 ${c.out}개`);
        if (c.groupOverflow > 1) problems.push(`${name} 묶음 안에서 가로 넘침 ${c.groupOverflow}px`);
        if (c.boxOverflow > 1) problems.push(`${name} 표 상자가 가로로 넘침 ${c.boxOverflow}px`);
        if (!c.empty && c.said.length !== c.words) problems.push(`${name} 읽어 주는 판정 ${c.said.length}개 (낱말 ${c.words}개)`);
        if (c.said.some((s) => !/^, (정답|부분 정답|오답|누락)$/.test(s))) problems.push(`${name} 판정 글이 다름: ${c.said.join(' / ')}`);
        if (c.fits && c.lines !== 1) problems.push(`${name} 칸에 들어가는데 ${c.lines}줄 (한 줄이어야 함)`);
        if (!c.fits && c.lines < 2) problems.push(`${name} 칸보다 긴데 줄을 바꾸지 않음`);
      }
      const [, long, empty] = cells;
      if (long && long.lines < 2) problems.push(`${width}px 긴 문장이 칸 폭에서 줄을 바꾸지 않음 (${long.lines}줄)`);
      if (long && !long.said.includes(', 누락')) problems.push(`${width}px 누락 판정 글이 없음`);
      if (empty && !empty.empty) problems.push(`${width}px 빈 칸에 「인식된 말 없음」이 없음 («${empty.text}»)`);
      // #23 영어 문장(wordLang="en") — 낱말은 en 으로, 판정 글자는 화면 언어로 읽는다 (기본 · 글자만 모양 둘 다)
      const en = await page.locator('[data-smoke-word-lang]').evaluate((box) =>
        [...box.querySelectorAll<HTMLElement>('[role="group"]')].map((g) => ({
          words: [...g.querySelectorAll('[lang="en"]')].map((e) => e.textContent ?? ''),
          ja: g.querySelectorAll('[lang="ja"], .jp, .furi-r').length,
          said: [...g.querySelectorAll('.sr-only')].filter((s) => s.textContent?.startsWith(', ')).map((s) => (s.closest('[lang]')?.getAttribute('lang') ?? '') + ':' + s.textContent),
        })),
      );
      if (en.length !== 2) problems.push(`${width}px 영어 문장 예제를 찾지 못함 (${en.length})`);
      for (const [i, g] of en.entries()) {
        const name = `${width}px 영어 문장 ${i ? 'compact' : 'default'}`;
        if (g.words.join(' ') !== 'How are you today?') problems.push(`${name} 낱말에 lang="en" 이 없음 (${g.words.join(' / ')})`);
        if (g.ja) problems.push(`${name} 일본어 lang · 글꼴 · 후리가나가 ${g.ja}곳`);
        if (g.said.length !== 4 || g.said.some((s) => s.startsWith('en:'))) problems.push(`${name} 판정 글자가 en 으로 읽힘 · 수가 다름 (${g.said.join(' / ')})`);
      }
    } catch (e) {
      problems.push(`${width}px 멈춤 — ${(e as Error).message.split('\n')[0]}`);
    }
    if (errors.length) problems.push(`${width}px 콘솔 오류 ${errors.join(' | ')}`);
    await close();
  }
  if (problems.length) fail(`${label} SpeechResult 글자만 모양: ${problems.join(', ')}`);
  else ok(`${label} SpeechResult 글자만 모양: 320 · 390 표 칸에서 글 한 줄로 흐르며(칸에 들어가면 한 줄, 넘으면 줄바꿈 · 긴 문장 2줄 이상) 칸 · 표 밖으로 넘치지 않음, 낱말마다 판정 글(누락 포함), 빈 칸은 「인식된 말 없음」 · 영어 문장(wordLang="en")은 낱말만 lang="en", 판정 글자는 화면 언어(두 모양)`);
}

if ((targets.includes('/learning/speech-result')) && section('SpeechResult 글자만 모양 (Chromium · WebKit)')) {
  const c = await chromium.launch(chromeLaunch);
  await speechResultCompactChecks(c, 'Chrome');
  await c.close();
  try {
    const wk = await webkit.launch();
    await speechResultCompactChecks(wk, 'WebKit');
    await wk.close();
  } catch (e) {
    fail(`WebKit 을 띄우지 못함 — npx playwright-core install webkit (${(e as Error).message.split('\n')[0]})`);
  }
}

// ContentDiff 여러 줄 글(이슈 #20) — 인물 · 일본어 칸 없이 글만, 390 에서 긴 줄이 칸 안에서 접히고 표 밖으로 나가는 것이 없으며, 빈 줄도 한 줄 높이를 갖는다
async function contentDiffTextChecks(browser: Browser, label: string) {
  const problems: string[] = [];
  const { page, errors, close } = await open(browser, 390, 900, { theme: 'light', season: 'spring', density: 'admin', reducedMotion: true });
  try {
    await go(page, '/backoffice/content-diff');
    const fig = page.locator('main figure').filter({ hasText: '여러 줄 글' }).first();
    await fig.scrollIntoViewIfNeeded();
    const r = await fig.locator('[role="table"]').evaluate((table) => {
      const T = table.getBoundingClientRect();
      const texts = [...table.querySelectorAll<HTMLElement>('[role="cell"] p')];
      const lh = (p: HTMLElement) => parseFloat(getComputedStyle(p).lineHeight);
      return {
        cells: table.querySelectorAll('[role="cell"]').length,
        ja: table.querySelectorAll('[lang="ja"]').length,
        speaker: table.querySelectorAll('[role="cell"] .font-semibold').length,
        texts: texts.length,
        out: [...table.querySelectorAll('*')].filter((e) => {
          const b = e.getBoundingClientRect();
          return b.width > 0 && (b.right > T.right + 1 || b.left < T.left - 1);
        }).length,
        scroll: [...texts, table as HTMLElement].filter((e) => e.scrollWidth > e.clientWidth + 1).length,
        maxLines: Math.max(...texts.map((p) => Math.round(p.getBoundingClientRect().height / lh(p)))),
        flat: texts.filter((p) => p.getBoundingClientRect().height < lh(p) - 0.5).map((p) => JSON.stringify(p.textContent)),
        empty: texts.filter((p) => p.textContent === '​').length,
      };
    });
    const pageWide = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    if (r.cells < 2) problems.push(`표 칸을 찾지 못함 (${r.cells})`);
    if (r.ja) problems.push(`일본어 칸 ${r.ja}개`);
    if (r.speaker) problems.push(`인물 칸 ${r.speaker}개`);
    if (r.texts < 2) problems.push(`글 줄을 찾지 못함 (${r.texts})`);
    if (r.out) problems.push(`표 밖으로 나간 요소 ${r.out}개`);
    if (r.scroll) problems.push(`가로로 넘치는 칸 ${r.scroll}개`);
    if (pageWide) problems.push('페이지가 가로로 밀림');
    if (r.maxLines < 2) problems.push(`긴 줄이 접히지 않음 (${r.maxLines}줄)`);
    if (r.empty < 2) problems.push(`빈 줄을 찾지 못함 (${r.empty})`);
    if (r.flat.length) problems.push(`높이가 한 줄보다 낮은 줄 ${r.flat.join(' ')}`);
  } catch (e) {
    problems.push(`멈춤 — ${(e as Error).message.split('\n')[0]}`);
  }
  if (errors.length) problems.push(`콘솔 오류 ${errors.join(' | ')}`);
  await close();
  if (problems.length) fail(`${label} ContentDiff 여러 줄 글: ${problems.join(', ')}`);
  else ok(`${label} ContentDiff 여러 줄 글: 390 에서 인물 · 일본어 칸 없음 · 긴 줄 접힘 · 표 밖으로 나간 것 없음 · 빈 줄도 한 줄 높이`);
}

if ((targets.includes('/backoffice/content-diff')) && section('ContentDiff 여러 줄 글 (Chromium · WebKit)')) {
  const c = await chromium.launch(chromeLaunch);
  await contentDiffTextChecks(c, 'Chrome');
  await c.close();
  try {
    const wk = await webkit.launch();
    await contentDiffTextChecks(wk, 'WebKit');
    await wk.close();
  } catch (e) {
    fail(`WebKit 을 띄우지 못함 — npx playwright-core install webkit (${(e as Error).message.split('\n')[0]})`);
  }
}

// SaveBar 저장만 막기(이슈 #21) — 「아직 저장할 수 없는 변경」 예제에서 제목을 지워 저장을 막고, 어떤 길로도 onSave 가 불리지 않는지(예제가 data-smoke-saves 로 센다) 본다
async function saveBarBlockedChecks(browser: Browser, label: string) {
  const problems: string[] = [];
  const { page, errors, close } = await open(browser, 1280, 900, { theme: 'light', season: 'spring', density: 'admin', reducedMotion: true });
  page.setDefaultTimeout(8000);
  try {
    await go(page, '/backoffice/save-bar');
    const fig = page.locator('main figure').filter({ hasText: '아직 저장할 수 없는 변경' }).first();
    await fig.scrollIntoViewIfNeeded();
    const saves = () => fig.locator('[data-smoke-saves]').getAttribute('data-smoke-saves');
    const field = fig.getByRole('textbox', { name: '장면 제목' });
    const bar = fig.getByRole('region', { name: '저장하지 않은 변경' });
    const save = bar.getByRole('button', { name: '저장', exact: true });
    const unloadAsks = () =>
      page.evaluate(() => {
        const e = new Event('beforeunload', { cancelable: true });
        window.dispatchEvent(e);
        return e.defaultPrevented;
      });
    if (await unloadAsks()) problems.push('변경이 없는데 beforeunload 를 막음');

    await field.fill('');
    await bar.waitFor();
    if (!(await save.isDisabled())) problems.push('제목을 지웠는데 저장 버튼이 켜져 있음');
    const described = await save.evaluate((b) => document.getElementById(b.getAttribute('aria-describedby') ?? '')?.textContent ?? '');
    if (!described.includes('제목이 비어 있어요')) problems.push(`꺼진 저장 버튼의 설명이 막대 글이 아님 (${described || '없음'})`);
    // 누르기 — 강제로 누르기 · 화면 점 누르기 · 스크립트 click()
    await save.click({ force: true });
    const box = (await save.boundingBox())!;
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await save.evaluate((b: HTMLButtonElement) => b.click());
    // 키보드 — 칸에서 Enter, Tab 으로 지나가며 저장 버튼에 포커스가 가지 않음, 포커스를 줘도 받지 않음
    await field.focus();
    await page.keyboard.press('Enter');
    for (let i = 0; i < 3; i++) {
      await page.keyboard.press('Tab');
      if (await save.evaluate((b) => b === document.activeElement)) problems.push(`Tab ${i + 1}번째에 꺼진 저장 버튼이 포커스를 받음`);
    }
    await save.evaluate((b: HTMLButtonElement) => b.focus());
    if (await save.evaluate((b) => b === document.activeElement)) problems.push('꺼진 저장 버튼이 focus() 로 포커스를 받음');
    await page.waitForTimeout(150);
    if ((await saves()) !== '0') problems.push(`꺼진 저장으로 onSave 가 ${await saves()}번 불림`);
    if (!(await bar.isVisible())) problems.push('저장을 막았는데 막대가 사라짐');
    if (!(await unloadAsks())) problems.push('저장을 막은 동안 guardUnload 가 묻지 않음');

    // 「취소」로 되돌리면 막대가 사라지고 저장은 여전히 0번
    await bar.getByRole('button', { name: '취소', exact: true }).click();
    await bar.waitFor({ state: 'detached' });
    if ((await field.inputValue()) !== '첫 등교') problems.push(`취소했는데 제목이 「${await field.inputValue()}」`);
    if ((await saves()) !== '0') problems.push('취소했는데 onSave 가 불림');

    // 대조 — 올바른 값이면 같은 버튼이 저장한다(세는 장치가 살아 있는지)
    await field.fill('두 번째 등교');
    await bar.waitFor();
    if (await save.isDisabled()) problems.push('올바른 제목인데 저장 버튼이 꺼져 있음');
    if (await save.getAttribute('aria-describedby')) problems.push('켜진 저장 버튼에 설명이 남음');
    await save.click();
    await page.waitForTimeout(150);
    if ((await saves()) !== '1') problems.push(`올바른 제목으로 저장했는데 onSave 횟수 ${await saves()}`);
  } catch (e) {
    problems.push(`멈춤 — ${(e as Error).message.split('\n')[0]}`);
  }
  if (errors.length) problems.push(`콘솔 오류 ${errors.join(' | ')}`);
  await close();
  if (problems.length) fail(`${label} SaveBar saveDisabled: ${problems.join(', ')}`);
  else ok(`${label} SaveBar saveDisabled: 꺼진 저장은 누르기 · Tab · focus() · 칸에서 Enter 로 저장되지 않고 막대 글을 설명으로 읽음, 막대 · guardUnload 그대로, 「취소」로 되돌림`);
}

if ((targets.some((p) => p.includes('/backoffice/save-bar'))) && section('SaveBar saveDisabled (Chromium · WebKit)')) {
  const c = await chromium.launch(chromeLaunch);
  await saveBarBlockedChecks(c, 'Chrome');
  await c.close();
  try {
    const wk = await webkit.launch();
    await saveBarBlockedChecks(wk, 'WebKit');
    await wk.close();
  } catch (e) {
    fail(`WebKit 을 띄우지 못함 — npx playwright-core install webkit (${(e as Error).message.split('\n')[0]})`);
  }
}

async function resizableStackChecks(browser: Browser, label: string) {
  const problems: string[] = [];
  const { page, errors, close } = await open(browser, 1280, 900, { theme: 'light', season: 'spring', density: 'admin', reducedMotion: false });
  page.setDefaultTimeout(8000);
  const KEY = 'design-resizable-stack-demo';
  let measured = '';
  const measure = () =>
    page.evaluate(() => {
      const list = document.querySelector<HTMLElement>('section[aria-label="검수 대기"]')!;
      const detail = document.querySelector<HTMLElement>('section[aria-label="검수 상세"]')!;
      const root = list.parentElement!;
      const sep = root.querySelector<HTMLElement>(':scope > [role="separator"]')!;
      const box = (el: HTMLElement) => el.getBoundingClientRect();
      sep.focus();
      const focusable = document.activeElement === sep;
      sep.blur();
      return {
        root: box(root).toJSON() as DOMRect,
        list: box(list).toJSON() as DOMRect,
        detail: box(detail).toJSON() as DOMRect,
        sepDisplay: getComputedStyle(sep).display,
        focusable,
        valuenow: sep.getAttribute('aria-valuenow'),
        listTab: list.getAttribute('tabindex'),
        detailTab: detail.getAttribute('tabindex'),
        listScroll: { sh: list.scrollHeight, ch: list.clientHeight },
        detailScroll: { sh: detail.scrollHeight, ch: detail.clientHeight },
        overflow: document.documentElement.scrollWidth - window.innerWidth,
        vh: window.innerHeight,
      };
    });
  // #23 예제 바로 앞(감싼 칸)에서 Tab 을 눌러 멈추는 곳을 차례로 — 손잡이 · 예제 밖에 닿거나 max 번까지
  const tabFromBefore = async (max: number) => {
    await page.evaluate(() => {
      const wrap = document.querySelector<HTMLElement>('section[aria-label="검수 대기"]')!.parentElement!.parentElement!;
      wrap.tabIndex = -1;
      wrap.focus();
    });
    const stops: string[] = [];
    for (let i = 0; i < max; i++) {
      await page.keyboard.press('Tab');
      const at = await page.evaluate(() => {
        const a = document.activeElement;
        const list = document.querySelector('section[aria-label="검수 대기"]')!;
        if (a === list) return 'list';
        if (a === list.nextElementSibling) return 'handle';
        if (list.contains(a)) return 'item';
        return list.parentElement!.contains(a) ? 'detail' : 'outside';
      });
      stops.push(at);
      if (at === 'handle' || at === 'outside') break;
    }
    await page.evaluate(() => document.querySelector('section[aria-label="검수 대기"]')!.parentElement!.parentElement!.removeAttribute('tabindex'));
    return stops;
  };
  try {
    await go(page, '/backoffice/resizable');
    const fig = page.locator('main figure').filter({ hasText: '640 보다 좁으면 쌓기' }).first();
    await fig.scrollIntoViewIfNeeded();
    // 넓을 때: 목록 패널은 Tab 멈춤이 아니다 — 앞에서 Tab 하면 (목록 안 단추를 지나) 손잡이로 간다
    const queue = await fig.locator('section[aria-label="검수 대기"] button').count();
    const wideStops = await tabFromBefore(queue + 2);
    if (wideStops.includes('list') || wideStops.at(-1) !== 'handle') problems.push(`1280 에서 Tab 이 목록 패널에 멈추거나 손잡이로 가지 않음 (${wideStops.join(' → ')})`);
    // 넓을 때: 나란히, 손잡이로 앞 패널을 41% 로
    const sep = fig.getByRole('separator');
    await sep.focus();
    for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowRight');
    const wide = await measure();
    const saved = await page.evaluate((k) => localStorage.getItem(k), KEY);
    if (wide.sepDisplay === 'none' || !wide.focusable) problems.push(`1280 에서 손잡이가 안 보이거나 포커스가 안 감 (${wide.sepDisplay})`);
    if (Math.abs(wide.list.top - wide.detail.top) > 1 || wide.detail.left < wide.list.right) problems.push('1280 에서 나란히가 아님');
    if (wide.valuenow !== '41' || saved !== '[41,59]') problems.push(`1280 에서 크기 조절 · 저장이 안 됨 (값 ${wide.valuenow}, 저장 ${saved})`);
    if (wide.listTab !== '-1' || wide.detailTab !== null) problems.push(`1280 에서 패널 tabindex 가 다름 — 목록은 Tab 순서 밖(-1), 상세는 없음 (목록 ${wide.listTab}, 상세 ${wide.detailTab})`);

    // 좁을 때: 위아래, 손잡이 없음, 첫 패널만 안에서 스크롤, 상세는 내용 길이, 가로 넘침 없음
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(200);
    await fig.scrollIntoViewIfNeeded();
    const narrow = await measure();
    if (narrow.sepDisplay !== 'none' || narrow.focusable) problems.push(`390 에서 손잡이가 남음 (display ${narrow.sepDisplay}, 포커스 ${narrow.focusable})`);
    if (narrow.detail.top < narrow.list.bottom - 1 || Math.abs(narrow.list.width - narrow.detail.width) > 1) problems.push('390 에서 위아래로 쌓이지 않음');
    if (narrow.listScroll.sh <= narrow.listScroll.ch + 1 || narrow.list.height > narrow.vh * 0.4 + 1) problems.push(`390 에서 첫 패널이 높이를 묶고 안에서 스크롤하지 않음 (높이 ${narrow.list.height}, 내용 ${narrow.listScroll.sh})`);
    if (narrow.detailScroll.sh > narrow.detailScroll.ch + 1) problems.push(`390 에서 상세가 내용 길이가 아님 (내용 ${narrow.detailScroll.sh} > 칸 ${narrow.detailScroll.ch})`);
    if (narrow.root.height < narrow.list.height + narrow.detail.height - 1) problems.push(`390 에서 틀 높이가 패널을 다 담지 못함 (틀 ${narrow.root.height})`);
    if (narrow.overflow > 0) problems.push(`390 에서 가로 넘침 ${narrow.overflow}px`);
    // 쌓였을 때: 높이를 묶은 첫 패널은 Tab 으로 간다(키보드 스크롤), 내용 길이대로인 상세는 아니다
    if (narrow.listTab !== '0' || narrow.detailTab !== null) problems.push(`390 에서 패널 tabindex 가 다름 (목록 ${narrow.listTab}, 상세 ${narrow.detailTab})`);
    const narrowStops = await tabFromBefore(1);
    if (narrowStops[0] !== 'list') problems.push(`390 에서 앞에서 Tab 해도 첫 패널로 가지 않음 (${narrowStops.join(' → ')})`);
    const listScrolls = await fig.locator('section[aria-label="검수 대기"]').evaluate((el) => {
      el.scrollTop = 80;
      return el.scrollTop > 0;
    });
    if (!listScrolls) problems.push('390 에서 첫 패널이 스크롤되지 않음');
    // Tab 으로 목록 끝에서 다음으로 가도 이 예제의 숨은 손잡이에 머물지 않고, 키를 눌러도 저장한 크기가 그대로
    // (WebKit 은 Tab 이 단추를 건너뛰어 아래 예제의 손잡이로 가므로, 이 예제의 손잡이인지만 본다)
    await fig.locator('section[aria-label="검수 대기"] button').last().focus();
    for (let i = 0; i < 3; i++) {
      await page.keyboard.press('Tab');
      if (await page.evaluate(() => document.activeElement === document.querySelector('section[aria-label="검수 대기"]')!.nextElementSibling)) problems.push('390 에서 Tab 이 숨은 손잡이로 감');
      await page.keyboard.press('ArrowLeft');
    }
    const savedNarrow = await page.evaluate((k) => localStorage.getItem(k), KEY);
    if (savedNarrow !== saved) problems.push(`쌓인 동안 저장한 크기가 바뀜 (${saved} → ${savedNarrow})`);

    // 다시 넓게: 나란히, 크기 그대로. 포커스가 첫 패널에 있던 채로 넓어져도 Tab 멈춤이 풀리고 Tab 이 갇히지 않는다
    await fig.locator('section[aria-label="검수 대기"]').focus();
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.waitForTimeout(200);
    // 넓어지는 순간 포커스가 그 칸에 남아야 한다 — 속성을 빼면 WebKit 은 body 로 떨군다 (measure 는 손잡이에 포커스를 옮기므로 그 전에 본다)
    const kept = await page.evaluate(() => document.activeElement === document.querySelector('section[aria-label="검수 대기"]'));
    if (!kept) problems.push(`다시 1280 에서 목록 패널의 포커스를 잃음 (${await page.evaluate(() => document.activeElement?.tagName)})`);
    const back = await measure();
    await fig.locator('section[aria-label="검수 대기"]').focus();
    if (back.listTab !== '-1') problems.push(`다시 1280 에서 목록 패널 tabindex 가 -1 이 아님 (${back.listTab})`);
    await page.keyboard.press('Tab');
    const stuck = await page.evaluate(() => document.activeElement === document.querySelector('section[aria-label="검수 대기"]'));
    if (stuck) problems.push('다시 1280 에서 Tab 이 목록 패널에 머묾');
    if (back.sepDisplay === 'none' || Math.abs(back.list.top - back.detail.top) > 1) problems.push('다시 1280 에서 나란히가 아님');
    if (back.valuenow !== '41' || Math.abs(back.list.width - wide.list.width) > 1) problems.push(`다시 1280 에서 크기가 달라짐 (값 ${back.valuenow}, 폭 ${wide.list.width} → ${back.list.width})`);
    measured = `넓을 때 목록 ${Math.round(wide.list.width)}px · 좁을 때 목록 ${Math.round(narrow.list.height)}/${narrow.listScroll.sh}px · 틀 ${Math.round(narrow.root.height)}px`;
  } catch (e) {
    problems.push(`멈춤 — ${(e as Error).message.split('\n')[0]}`);
  }
  if (errors.length) problems.push(`콘솔 오류 ${errors.join(' | ')}`);
  if (problems.length) fail(`${label} Resizable stackBelow: ${problems.join(', ')}`);
  else ok(`${label} Resizable stackBelow: 1280 나란히(목록 패널에 Tab 멈춤 없음) · 390 위아래(손잡이 없음 · Tab 제외 · 첫 패널만 스크롤 · 첫 패널로 Tab · 가로 넘침 없음 · 저장 크기 그대로) · 다시 넓으면 크기 그대로 · Tab 멈춤 풀림 (${measured})`);
  await close();
}

if ((targets.some((p) => p.includes('/backoffice/resizable'))) && section('Resizable 좁은 칸에서 쌓기 (Chromium · WebKit)')) {
  const c = await chromium.launch(chromeLaunch);
  await resizableStackChecks(c, 'Chrome');
  await c.close();
  try {
    const wk = await webkit.launch();
    await resizableStackChecks(wk, 'WebKit');
    await wk.close();
  } catch (e) {
    fail(`WebKit 을 띄우지 못함 — npx playwright-core install webkit (${(e as Error).message.split('\n')[0]})`);
  }
}

// 요소 스크린숏에서 문서 사이트의 붙는 위 막대가 틀 위쪽을 덮지 않게
const hideTopBar = 'body header.sticky { visibility: hidden; }';

// DeviceFrame 실물 모양 — 「실물 모양」 예제의 md · sm 틀을 잰다. 화면 칸 = 굴림 칸의 부모, 그 자식은 [굴림 칸, 상태 줄, 카메라 자리, 홈 표시]
async function deviceFrameRealisticChecks(browser: Browser, label: string) {
  const problems: string[] = [];
  const notes: string[] = [];
  for (const width of [1440, 390, 320]) {
    const { page, errors, close } = await open(browser, width, 900, { theme: 'light', season: 'spring', density: 'app', reducedMotion: false });
    page.setDefaultTimeout(8000);
    try {
      await go(page, '/data-display/device-frame');
      const fig = page.locator('main figure').filter({ has: page.locator('figcaption', { hasText: '실물 모양' }) }).first();
      await fig.scrollIntoViewIfNeeded();
      const measure = () =>
        fig.getByRole('group', { name: '휴대폰 미리보기' }).evaluateAll((groups) =>
          groups.map((g) => {
            const scroll = g.querySelector<HTMLElement>('[data-scroll-region="y"]')!;
            const screen = scroll.parentElement!;
            const [, bar, island] = [...screen.children] as HTMLElement[];
            const r = (e: Element) => e.getBoundingClientRect();
            const s = r(screen);
            const content = scroll.firstElementChild!;
            return {
              group: r(g).toJSON() as DOMRect,
              parentWidth: r(g.parentElement!).width,
              screenW: s.width,
              ratio: s.height / s.width,
              islandOff: r(island!).left + r(island!).width / 2 - (s.left + s.width / 2),
              barBottom: r(bar!).bottom,
              contentTop: r(content).top,
              barColor: getComputedStyle(bar!).color,
              metal: getComputedStyle(screen.parentElement!.parentElement!).backgroundImage,
            };
          }),
        );
      const first = await measure();
      if (first.length !== 2) throw new Error(`실물 모양 틀이 ${first.length}개`);
      for (const [i, m] of first.entries()) {
        const name = i === 0 ? 'md' : 'sm';
        if (Math.abs(m.ratio / (874 / 402) - 1) > 0.01) problems.push(`${width} ${name}: 화면 비율 ${m.ratio.toFixed(4)} (402:874 = ${(874 / 402).toFixed(4)})`);
        if (Math.abs(m.islandOff) > 0.5) problems.push(`${width} ${name}: 카메라 자리가 가운데에서 ${m.islandOff.toFixed(2)}px`);
        if (m.contentTop < m.barBottom - 0.5) problems.push(`${width} ${name}: 내용(${m.contentTop.toFixed(1)})이 상태 줄(${m.barBottom.toFixed(1)}) 밑으로 들어감`);
        if (m.group.width > m.parentWidth + 0.5) problems.push(`${width} ${name}: 틀 ${m.group.width.toFixed(1)} 이 칸 ${m.parentWidth.toFixed(1)} 보다 넓음`);
        if (width === 1440 && Math.abs(m.screenW - (i === 0 ? 390 : 320)) > 0.5) problems.push(`${width} ${name}: 화면 폭 ${m.screenW.toFixed(1)}`);
      }
      notes.push(`${width}: 화면 ${first.map((m) => m.screenW.toFixed(1)).join(' · ')}`);
      const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      if (over > 0) problems.push(`${width}: 가로 넘침 ${over}px`);
      // 뜬 뒤 들썩임 — 잠시 뒤 틀 상자가 그대로인지
      await page.waitForTimeout(600);
      const later = await measure();
      for (const [i, m] of later.entries()) {
        const a = first[i]!.group;
        const moved = Math.max(Math.abs(m.group.x - a.x), Math.abs(m.group.y - a.y), Math.abs(m.group.width - a.width), Math.abs(m.group.height - a.height));
        if (moved > 0.5) problems.push(`${width}: 뜬 뒤 틀이 ${moved.toFixed(1)}px 움직임`);
      }
      if (width === 1440) {
        if (SHOTS) await fig.screenshot({ path: join(SHOTS, `site-device-frame-realistic-light-${label.toLowerCase()}.png`), style: hideTopBar });
        await fig.getByRole('radio', { name: '어둡게' }).click();
        await page.waitForTimeout(800);
        const dark = await measure();
        if (dark[0]!.barColor === first[0]!.barColor) problems.push(`어둡게: 상태 줄 글자색이 그대로 (${dark[0]!.barColor})`);
        if (dark[0]!.metal !== first[0]!.metal) problems.push('어둡게: 금속 테 색이 모드를 따라 바뀜');
        if (SHOTS) await fig.screenshot({ path: join(SHOTS, `site-device-frame-realistic-dark-${label.toLowerCase()}.png`), style: hideTopBar });
      }
    } catch (e) {
      problems.push(`${width}: 멈춤 — ${(e as Error).message.split('\n')[0]}`);
    }
    if (errors.length) problems.push(`${width}: 콘솔 오류 ${errors.join(' | ')}`);
    await close();
  }
  if (problems.length) fail(`${label} DeviceFrame realistic: ${problems.join(', ')}`);
  else ok(`${label} DeviceFrame realistic: 화면 402:874 ±1% · 카메라 자리 가운데 · 상태 줄과 내용 안 겹침 · 1440/390/320 가로 넘침 없음 · 뜬 뒤 들썩임 없음 · 어둡게에서 상태 줄만 바뀜 (${notes.join(', ')})`);
}

if ((targets.some((p) => p.includes('/data-display/device-frame'))) && section('DeviceFrame 실물 모양 (Chromium · WebKit)')) {
  const c = await chromium.launch(chromeLaunch);
  await deviceFrameRealisticChecks(c, 'Chrome');
  await c.close();
  try {
    const wk = await webkit.launch();
    await deviceFrameRealisticChecks(wk, 'WebKit');
    await wk.close();
  } catch (e) {
    fail(`WebKit 을 띄우지 못함 — npx playwright-core install webkit (${(e as Error).message.split('\n')[0]})`);
  }
}

// 재생만 하는 AudioClipPlayer(이슈 #25, review={false}) — 문서 예제의 세 플레이어에 유사도 배지 · 「들린 말」이 없고, 보통 모양은 재생 버튼 · 시간이 있으며,
// 목소리도 다시 생성도 없는 플레이어는 아래 줄이 없고, 320 · 390 에서 예제 칸 밖으로 나간 것이 없으며, 재생 · 속도 버튼을 눌러도 요소가 0.5px 넘게 움직이지 않는다 (Chromium · WebKit)
async function plainClipChecks(browser: Browser, label: string) {
  const problems: string[] = [];
  let played = 0;
  for (const width of [320, 390]) {
    const { page, errors, close } = await open(browser, width, 900, { theme: 'light', season: 'spring', density: 'admin', reducedMotion: true });
    page.setDefaultTimeout(8000);
    const w = `${width}px`;
    try {
      await go(page, '/backoffice/audio-clip-player');
      const root = page.locator('[data-smoke-plain-player]');
      await root.scrollIntoViewIfNeeded();
      // 파일 길이를 읽어 재생 버튼이 켜질 때까지
      await root.locator('[role=group] button[aria-label$=" 재생"]:not([disabled])').first().waitFor();
      const r = await root.evaluate((el) => {
        const players = [...el.querySelectorAll<HTMLElement>(':scope > [role=group]')];
        const rect = el.getBoundingClientRect();
        return {
          players: players.map((g) => ({
            label: g.getAttribute('aria-label'),
            review: /일치|점수 없음|들린 말|인식 통과|인식 미달|유사도/.test(g.textContent ?? '') || !!g.querySelector('mark, [title*="유사도"], .w-23'),
            play: !!g.querySelector('button[aria-label$=" 재생"]'),
            time: /\d:\d\d\.\d \/ \d:\d\d\.\d/.test(g.textContent ?? ''),
            rows: g.querySelectorAll(':scope > div').length,
            voice: g.querySelector<HTMLElement>('[title="ElevenLabs · 미오"]')?.getBoundingClientRect().width ?? 0,
            wave: g.querySelector<HTMLElement>('[role=slider]')?.getBoundingClientRect().width ?? 0,
            playTop: g.querySelector('button[aria-label$=" 재생"]')?.getBoundingClientRect().top ?? 0,
            rateTop: [...g.querySelectorAll('button')].find((b) => b.textContent?.includes('재생 속도'))?.getBoundingClientRect().top ?? -1,
            compact: !g.querySelector('[role=slider].h-10'),
          })),
          out: [...el.querySelectorAll('*')].filter((e) => {
            const b = e.getBoundingClientRect();
            return b.width > 0 && (b.right > rect.right + 1 || b.left < rect.left - 1);
          }).length,
          rootOut: rect.right - document.documentElement.clientWidth,
        };
      });
      const [first, voiced, compact] = r.players;
      if (r.players.length !== 3 || !first || !voiced || !compact) problems.push(`${w} 플레이어가 3개가 아님 (${r.players.length})`);
      else {
        for (const p of r.players) if (p.review) problems.push(`${w} ${p.label} 에 유사도 배지나 「들린 말」이 남음`);
        for (const p of [first, voiced]) if (!p.play || !p.time) problems.push(`${w} ${p.label} 에 재생 버튼(${p.play}) · 시간(${p.time})이 없음`);
        if (!compact.play) problems.push(`${w} ${compact.label} 에 재생 버튼이 없음`);
        // 파형이 좁아지기 전에 속도 버튼이 다음 줄로 — 파형은 최소 폭(96px)을 지킨다
        for (const p of [first, voiced]) if (p.wave < 95) problems.push(`${w} ${p.label} 파형이 ${p.wave.toFixed(0)}px 로 줄어듦`);
        if (first.rateTop < 0) problems.push(`${w} ${first.label} 에 속도 버튼이 없음`);
        else if (width === 320 && first.rateTop <= first.playTop + 1) problems.push(`${w} 속도 버튼이 다음 줄로 내려가지 않음`);
        if (first.rows !== 1) problems.push(`${w} 목소리 · 다시 생성이 없는데 아래 줄이 있음 (줄 ${first.rows}개)`);
        if (voiced.rows !== 2 || voiced.voice <= 0) problems.push(`${w} 목소리 이름 줄이 안 보임 (줄 ${voiced.rows}개, 폭 ${voiced.voice})`);
      }
      if (r.out) problems.push(`${w} 예제 칸 밖으로 나간 요소 ${r.out}개`);
      if (r.rootOut > 0) problems.push(`${w} 예제 칸이 화면 밖으로 ${r.rootOut}px 나감`);

      // 들썩임: 재생 · 속도 버튼을 눌러도 SVG 밖 요소의 상자가 그대로
      const boxes = () =>
        root.evaluate((el) =>
          [...el.querySelectorAll<HTMLElement>('*')]
            .filter((e) => !e.closest('svg'))
            .map((e) => {
              const b = e.getBoundingClientRect();
              return [b.left, b.top, b.width, b.height];
            }),
        );
      const before = await boxes();
      const firstPlayer = root.locator(':scope > [role=group]').first();
      await firstPlayer.locator('button[aria-label$=" 재생"]').click();
      await page.waitForTimeout(500);
      const playing = await firstPlayer.locator('button[aria-label$=" 일시정지"]').count();
      if (playing) played++;
      const during = await boxes();
      await firstPlayer.getByRole('button', { name: /재생 속도/ }).click();
      await page.waitForTimeout(150);
      const afterRate = await boxes();
      for (const [name, now] of [
        ['재생 중', during],
        ['속도 바꾼 뒤', afterRate],
      ] as const) {
        if (now.length !== before.length) problems.push(`${w} ${name} 요소 수가 바뀜 (${before.length} → ${now.length})`);
        else {
          const moved = now.reduce((m, b, i) => Math.max(m, ...b.map((v, k) => Math.abs(v - before[i]![k]!))), 0);
          if (moved > 0.5) problems.push(`${w} ${name} 요소가 ${moved.toFixed(1)}px 움직임`);
        }
      }
    } catch (e) {
      problems.push(`${w} 멈춤 — ${(e as Error).message.split('\n')[0]}`);
    }
    if (errors.length) problems.push(`${w} 콘솔 오류 ${errors.join(' | ')}`);
    await close();
  }
  if (problems.length) fail(`${label} AudioClipPlayer review={false}: ${problems.join(', ')}`);
  else ok(`${label} AudioClipPlayer review={false}: 유사도 배지 · 「들린 말」 없음 · 재생 버튼 · 시간 있음 · 빈 아래 줄 없음 · 목소리 줄 보임 · 320 · 390 넘침 없음 · 재생 · 속도 눌러도 들썩임 없음 (실제 재생 ${played}/2)`);
}

if ((targets.includes('/backoffice/audio-clip-player')) && section('재생만 하는 AudioClipPlayer (Chromium · WebKit)')) {
  const c = await chromium.launch(chromeLaunch);
  await plainClipChecks(c, 'Chrome');
  await c.close();
  try {
    const wk = await webkit.launch();
    await plainClipChecks(wk, 'WebKit');
    await wk.close();
  } catch (e) {
    fail(`WebKit 을 띄우지 못함 — npx playwright-core install webkit (${(e as Error).message.split('\n')[0]})`);
  }
}

// RotatingWords 자리 폭 — 기본(current)은 멈춰 있을 때 자리 폭 = 지금 낱말 폭(±2px), 바뀌는 동안 뒤 글이 한 방향으로만 미끄러지고(중간 위치를 지남)
// 보이는 낱말이 자리 밖으로 나가지 않으며, 320 · 390 가로 넘침 없음. slotWidth="longest" 는 폭 · 뒤 글이 그대로, 동작 줄이기는 바뀌지도 움직이지도 않는다 (Chromium · WebKit)
async function rotatingWordsChecks(browser: Browser, label: string) {
  const problems: string[] = [];
  const notes: string[] = [];
  type Frame = { t: number; cur: number; slotL: number; slotR: number; slotW: number; afterX: number; pR: number; words: { l: number; r: number; w: number; o: number }[] };
  // 문서 예제 하나([data-smoke-rotating=key])를 ms 동안 프레임마다 읽는다. 자리 = aria-hidden 안의 첫 요소, 뒤 글 = 그 다음 글자 노드.
  // replay 면 읽기 직전에 current 예제의 「다시 보기」를 누르고, 누르기 바로 전 한 장(pre)을 함께 돌려준다
  const record = (page: Page, ms: number, replay = false) =>
    page.evaluate(async ({ ms, replay }) => {
      const read = (key: string) => {
        const p = document.querySelector(`[data-smoke-rotating="${key}"]`)!;
        const slot = p.querySelector('[aria-hidden]')!.firstElementChild as HTMLElement;
        const s = slot.getBoundingClientRect();
        const range = document.createRange();
        range.selectNode(slot.nextSibling!);
        // 낱말 폭은 글자 자체로 잰다 — 요소 상자는 grid 칸 폭으로 늘어날 수 있어 자리 폭과 늘 같아 보인다
        const words = [...slot.children].map((w) => {
          const text = document.createRange();
          text.selectNodeContents(w);
          const b = text.getBoundingClientRect();
          return { l: b.left, r: b.right, w: b.width, o: Number(getComputedStyle(w).opacity) };
        });
        return { cur: [...slot.children].findIndex((w) => w.classList.contains('opacity-100')), slotL: s.left, slotR: s.right, slotW: s.width, afterX: range.getClientRects()[0]!.left, pR: p.getBoundingClientRect().right, words };
      };
      const out: Record<'current' | 'longest', unknown[]> = { current: [], longest: [] };
      let over = 0;
      const pre = { t: 0, ...read('current') };
      if (replay) {
        const button = [...document.querySelector('[data-smoke-rotating="current"]')!.parentElement!.querySelectorAll('button')].find((b) => b.textContent?.includes('다시 보기'))!;
        button.click();
      }
      const t0 = performance.now();
      while (performance.now() - t0 < ms) {
        await new Promise(requestAnimationFrame);
        const t = performance.now() - t0;
        out.current.push({ t, ...read('current') });
        out.longest.push({ t, ...read('longest') });
        over = Math.max(over, document.documentElement.scrollWidth - document.documentElement.clientWidth);
      }
      return { ...(out as Record<'current' | 'longest', never[]>), over, pre: pre as never };
    }, { ms, replay }) as Promise<{ current: Frame[]; longest: Frame[]; over: number; pre: Frame }>;

  // current 예제 한 바퀴 — 멈춰 있을 때 폭 · 바뀌는 동안 뒤 글 · 잘림 · 줄 밖
  const checkRound = (f: Frame[], w: string, width: number) => {
    const changes = f.flatMap((x, i) => (i > 0 && x.cur !== f[i - 1]!.cur ? [i] : []));
    if (changes.length < 4) problems.push(`${w} 한 바퀴 동안 낱말이 ${changes.length}번만 바뀜`);
    // 멈춰 있을 때: 바뀌기 직전 프레임과 마지막 프레임
    const settled = [...changes.map((i) => f[i - 1]!), f.at(-1)!];
    for (const s of settled) {
      const off = s.slotW - s.words[s.cur]!.w;
      if (Math.abs(off) > 2) problems.push(`${w} 낱말 ${s.cur} 에서 자리 폭 ${s.slotW.toFixed(1)} ≠ 낱말 폭 ${s.words[s.cur]!.w.toFixed(1)}`);
    }
    // 바뀌는 동안: 뒤 글이 한 방향으로만, 중간 위치를 지나며 · 보이는 낱말은 자리 안
    let maxStep = 0;
    let glided = 0;
    for (const i of changes) {
      const start = f[i - 1]!;
      const win = f.slice(i).filter((x) => x.t <= start.t + 2 * motionTokens.duration.base + 200);
      const end = win.at(-1)!;
      const delta = end.afterX - start.afterX;
      const pos = [start.afterX, ...win.map((x) => x.afterX)];
      for (let k = 1; k < pos.length; k++) {
        const d = pos[k]! - pos[k - 1]!;
        if (d * Math.sign(delta) < -0.5) problems.push(`${w} ${start.cur}→${end.cur}: 뒤 글이 거꾸로 ${d.toFixed(1)}px`);
        if (Math.abs(delta) > 4) maxStep = Math.max(maxStep, Math.abs(d) / Math.abs(delta));
      }
      const between = pos.filter((x) => (x - start.afterX) * Math.sign(delta) > 0.5 && (end.afterX - x) * Math.sign(delta) > 0.5).length;
      if (Math.abs(delta) > 4 && between < 2) problems.push(`${w} ${start.cur}→${end.cur}: 뒤 글이 ${delta.toFixed(1)}px 를 건너뜀 (중간 프레임 ${between})`);
      if (Math.abs(delta) > 4 && between >= 2) glided++;
      if (Math.abs(end.slotW - end.words[end.cur]!.w) > 2) problems.push(`${w} ${start.cur}→${end.cur}: 전환 뒤 자리 폭 ${end.slotW.toFixed(1)} ≠ 낱말 폭 ${end.words[end.cur]!.w.toFixed(1)}`);
      notes.push(`${start.cur}→${end.cur} ${delta >= 0 ? '+' : ''}${delta.toFixed(1)}px/${between}프레임`);
    }
    let clip = 0;
    for (const x of f) {
      for (const word of x.words) if (word.o > 0.02) clip = Math.max(clip, word.r - x.slotR, x.slotL - word.l);
      if (x.slotR > x.pR + 0.5) problems.push(`${w} 자리가 줄 밖으로 ${(x.slotR - x.pR).toFixed(1)}px`);
    }
    if (clip > 1) problems.push(`${w} 보이는 낱말이 자리 밖으로 ${clip.toFixed(1)}px 나감(잘림)`);
    // 예제 낱말(주문 · 길 묻기 · 자기소개 · 인사)은 폭이 크게 달라 한 바퀴에 뒤 글이 미끄러진 전환이 있어야 한다
    if (changes.length >= 4 && glided < 2) problems.push(`${w} 뒤 글이 미끄러진 전환이 ${glided}번뿐 — 자리가 지금 낱말을 따르지 않음`);
    if (width === 390) notes.push(`한 프레임 최대 이동 ${(maxStep * 100).toFixed(0)}%`);
  };

  for (const width of [390, 320]) {
    const { page, errors, close } = await open(browser, width, 900, { theme: 'light', season: 'spring', density: 'app', reducedMotion: false });
    page.setDefaultTimeout(20000);
    const w = `${width}px`;
    try {
      await go(page, '/marketing/rotating-words');
      // 한 바퀴(낱말 4개 × 2.4초)를 다 보도록
      const r = await record(page, 10500);
      if (r.over > 0) problems.push(`${w} 가로 넘침 ${r.over}px`);
      notes.push(`${w}:`);
      checkRound(r.current, w, width);

      // 「다시 보기」 — 새로 그려도 첫 네 프레임은 자리 폭이 그대로(재기 전 흐름 안 첫 낱말 = 잰 폭), 그 뒤 한 바퀴가 다시 같은 검사를 통과
      if (width === 390) {
        const again = await record(page, 10500, true);
        const jumped = again.current.slice(0, 4).map((x) => Math.abs(x.slotW - again.pre.slotW));
        if (again.pre.cur !== 0 || Math.max(...jumped) > 0.5) problems.push(`${w} 다시 보기: 첫 네 프레임 자리 폭이 ${again.pre.slotW.toFixed(1)} 에서 ${Math.max(...jumped).toFixed(1)}px 바뀜 (누르기 전 낱말 ${again.pre.cur})`);
        if (again.over > 0) problems.push(`${w} 다시 보기: 가로 넘침 ${again.over}px`);
        notes.push('다시 보기:');
        checkRound(again.current, `${w} 다시 보기`, 0);
      }

      // slotWidth="longest" — 한 바퀴 내내 폭 · 뒤 글이 그대로, 폭은 가장 긴 낱말
      const L = r.longest;
      const lChanges = L.filter((x, i) => i > 0 && x.cur !== L[i - 1]!.cur).length;
      const span = (k: 'slotW' | 'afterX') => Math.max(...L.map((x) => x[k])) - Math.min(...L.map((x) => x[k]));
      const widest = Math.max(...L[0]!.words.map((x) => x.w));
      if (lChanges < 3) problems.push(`${w} longest 예제가 ${lChanges}번만 바뀜`);
      if (span('slotW') > 0.5 || span('afterX') > 0.5) problems.push(`${w} longest: 폭 ${span('slotW').toFixed(1)}px · 뒤 글 ${span('afterX').toFixed(1)}px 움직임`);
      if (Math.abs(L[0]!.slotW - widest) > 1) problems.push(`${w} longest: 자리 폭 ${L[0]!.slotW.toFixed(1)} ≠ 가장 긴 낱말 ${widest.toFixed(1)}`);
    } catch (e) {
      problems.push(`${w} 멈춤 — ${(e as Error).message.split('\n')[0]}`);
    }
    if (errors.length) problems.push(`${w} 콘솔 오류 ${errors.join(' | ')}`);
    await close();
  }

  // 동작 줄이기 — 바뀌지 않고 뒤 글도 그대로, 자리 폭은 첫 낱말
  {
    const { page, errors, close } = await open(browser, 390, 900, { theme: 'light', season: 'spring', density: 'app', reducedMotion: true });
    page.setDefaultTimeout(20000);
    try {
      await go(page, '/marketing/rotating-words');
      const r = await record(page, 3200);
      for (const k of ['current', 'longest'] as const) {
        const f = r[k];
        if (f.some((x) => x.cur !== 0)) problems.push(`동작 줄이기 ${k}: 낱말이 바뀜`);
        const moved = Math.max(...f.map((x) => x.afterX)) - Math.min(...f.map((x) => x.afterX));
        if (moved > 0.5) problems.push(`동작 줄이기 ${k}: 뒤 글이 ${moved.toFixed(1)}px 움직임`);
      }
      const c = r.current[0]!;
      if (Math.abs(c.slotW - c.words[0]!.w) > 2) problems.push(`동작 줄이기: 자리 폭 ${c.slotW.toFixed(1)} ≠ 첫 낱말 ${c.words[0]!.w.toFixed(1)}`);
    } catch (e) {
      problems.push(`동작 줄이기 멈춤 — ${(e as Error).message.split('\n')[0]}`);
    }
    if (errors.length) problems.push(`동작 줄이기 콘솔 오류 ${errors.join(' | ')}`);
    await close();
  }
  if (problems.length) fail(`${label} RotatingWords 자리 폭: ${problems.join(', ')}`);
  else ok(`${label} RotatingWords 자리 폭: 멈춰 있을 때 지금 낱말 폭(±2px) · 뒤 글이 한 방향으로 미끄러짐 · 보이는 낱말 안 잘림 · 320 · 390 넘침 없음 · 다시 보기 첫 네 프레임 폭 그대로 · longest 폭 · 뒤 글 그대로 · 동작 줄이기는 안 바뀌고 안 움직임 (${notes.join(', ')})`);
}

if ((targets.includes('/marketing/rotating-words')) && section('RotatingWords 자리 폭 (Chromium · WebKit)')) {
  const c = await chromium.launch(chromeLaunch);
  await rotatingWordsChecks(c, 'Chrome');
  await c.close();
  try {
    const wk = await webkit.launch();
    await rotatingWordsChecks(wk, 'WebKit');
    await wk.close();
  } catch (e) {
    fail(`WebKit 을 띄우지 못함 — npx playwright-core install webkit (${(e as Error).message.split('\n')[0]})`);
  }
}

// Menu 시트 열 때 포커스(이슈 #27) — 손가락 · 마우스로 연 시트는 면에 포커스(항목도 무엇도 :focus-visible 아님), 그 뒤 ↓ 면 첫 항목에 포커스 선,
// 키보드(Enter)로 연 시트는 첫 항목, Esc 면 연 버튼으로. 넓은 화면의 떠 있는 메뉴(popover)는 지금처럼 첫 항목 (Chromium · WebKit, 그 페이지가 대상일 때만)
async function menuSheetFocusChecks(browser: Browser, label: string) {
  const problems: string[] = [];
  const notes: string[] = [];
  const errors: string[] = [];
  type Focus = { item: string | null; panel: boolean; trigger: boolean; visible: string[] };
  const focus = (page: Page) =>
    page.evaluate(() => {
      const a = document.activeElement as HTMLElement | null;
      const name = (el: Element) => `${el.getAttribute('role') ?? el.tagName.toLowerCase()}「${(el.textContent ?? '').trim().slice(0, 12)}」`;
      return {
        item: a?.getAttribute('role')?.startsWith('menuitem') ? (a.textContent ?? '').trim() : null,
        // 시트 면 — 항목 목록(role=menu)을 담은 tabIndex -1 칸
        panel: !!a && a.tabIndex === -1 && !a.getAttribute('role') && !!a.querySelector('[role="menu"]'),
        trigger: a?.getAttribute('aria-haspopup') === 'menu',
        visible: [...document.querySelectorAll(':focus-visible')].map(name),
      };
    }) as Promise<Focus>;
  const sheetOpen = (page: Page) => page.locator('dialog[open] [role="menu"]').waitFor();
  const sheetClosed = (page: Page) => page.waitForFunction(() => !document.querySelector('dialog [role="menu"]'));

  // 손가락 화면 390 — 시트 예제(presentation="sheet")를 손가락으로 · 키보드로 연다
  const touch = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
  try {
    await touch.addInitScript(() => localStorage.setItem('tenseigo.theme', JSON.stringify({ theme: 'light', season: 'spring', density: 'app', reducedMotion: true })));
    const page = await touch.newPage();
    page.setDefaultTimeout(8000);
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(e.message));
    await go(page, '/overlays/menu');
    const trigger = page.locator('button[aria-haspopup="menu"]', { hasText: '공유' });
    await trigger.scrollIntoViewIfNeeded();

    await trigger.tap();
    await sheetOpen(page);
    await page.waitForTimeout(300);
    let f = await focus(page);
    if (!f.panel) problems.push(`손가락으로 연 시트의 포커스가 면이 아님 (${f.item ? `항목 「${f.item}」` : '다른 곳'})`);
    if (f.visible.length) problems.push(`손가락으로 연 시트에 :focus-visible ${f.visible.join(' · ')}`);
    // 시트에 포커스가 있는 채로 Esc — 연 버튼으로 돌아온다
    await page.keyboard.press('Escape');
    await sheetClosed(page);
    f = await focus(page);
    if (!f.trigger) problems.push('손가락으로 연 시트를 Esc 로 닫은 뒤 포커스가 연 버튼이 아님');

    // ↑ 는 끝 항목으로
    await trigger.tap();
    await sheetOpen(page);
    await page.waitForTimeout(300);
    await page.keyboard.press('ArrowUp');
    f = await focus(page);
    if (!f.item?.startsWith('그림으로 저장')) problems.push(`손가락으로 연 뒤 ↑ 가 끝 항목으로 가지 않음 (${f.item ?? '항목 아님'})`);
    await page.keyboard.press('Escape');
    await sheetClosed(page);

    // ↓ 는 첫 항목으로 (포커스 선)
    await trigger.tap();
    await sheetOpen(page);
    await page.waitForTimeout(300);
    await page.keyboard.press('ArrowDown');
    f = await focus(page);
    if (!f.item?.startsWith('링크 복사')) problems.push(`손가락으로 연 뒤 ↓ 가 첫 항목으로 가지 않음 (${f.item ?? '항목 아님'})`);
    if (!f.visible.some((v) => v.startsWith('menuitem'))) problems.push('손가락으로 연 뒤 ↓ 로 옮긴 항목에 포커스 선(:focus-visible)이 없음');
    await page.keyboard.press('Escape');
    await sheetClosed(page);

    await trigger.focus();
    await page.keyboard.press('Enter');
    await sheetOpen(page);
    await page.waitForTimeout(300);
    f = await focus(page);
    if (!f.item?.startsWith('링크 복사')) problems.push(`키보드로 연 시트의 포커스가 첫 항목이 아님 (${f.panel ? '면' : (f.item ?? '다른 곳')})`);
    await page.keyboard.press('Escape');
    await sheetClosed(page);
    f = await focus(page);
    if (!f.trigger) problems.push('키보드로 연 시트를 Esc 로 닫은 뒤 포커스가 연 버튼이 아님');

    // 조사만: 손가락 화면의 떠 있는 메뉴(기본 popover)를 손가락으로 열면 첫 항목에 포커스 선이 보이는가 — 이 고침은 popover 를 바꾸지 않는다
    const more = page.locator('button[aria-haspopup="menu"][aria-label="더 보기"]').first();
    await more.scrollIntoViewIfNeeded();
    await more.tap();
    await page.locator('[role="menu"]:popover-open').waitFor();
    await page.waitForTimeout(300);
    f = await focus(page);
    notes.push(`390 손가락 popover: 포커스 ${f.item ?? '항목 아님'}, :focus-visible ${f.visible.join(' · ') || '없음'}`);
    await page.keyboard.press('Escape');
  } catch (e) {
    problems.push(`손가락 화면 멈춤 — ${(e as Error).message.split('\n')[0]}`);
  }
  await touch.close();

  // 넓은 마우스 화면 — 시트 예제는 마우스로 열어도 면, 떠 있는 메뉴는 지금처럼 첫 항목(마우스 · 키보드)
  const { page, errors: deskErrors, close } = await open(browser, 1440, 900, { theme: 'light', season: 'spring', density: 'app', reducedMotion: true });
  try {
    page.setDefaultTimeout(8000);
    await go(page, '/overlays/menu');
    const share = page.locator('button[aria-haspopup="menu"]', { hasText: '공유' });
    await share.scrollIntoViewIfNeeded();
    await share.click();
    await sheetOpen(page);
    await page.waitForTimeout(300);
    let f = await focus(page);
    if (!f.panel) problems.push(`1440 마우스로 연 시트의 포커스가 면이 아님 (${f.item ?? '다른 곳'})`);
    if (f.visible.length) problems.push(`1440 마우스로 연 시트에 :focus-visible ${f.visible.join(' · ')}`);
    await page.keyboard.press('Escape');
    await sheetClosed(page);

    const more = page.locator('button[aria-haspopup="menu"][aria-label="더 보기"]').first();
    await more.scrollIntoViewIfNeeded();
    await more.click();
    await page.locator('[role="menu"]:popover-open').waitFor();
    await page.waitForTimeout(200);
    f = await focus(page);
    if (f.item !== '다시 듣기') problems.push(`1440 마우스로 연 popover 의 포커스가 첫 항목이 아님 (${f.item ?? '항목 아님'})`);
    notes.push(`1440 마우스 popover: :focus-visible ${f.visible.join(' · ') || '없음'}`);
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => !document.querySelector('[role="menu"]:popover-open'));
    await more.focus();
    await page.keyboard.press('Enter');
    await page.locator('[role="menu"]:popover-open').waitFor();
    await page.waitForTimeout(200);
    f = await focus(page);
    if (f.item !== '다시 듣기') problems.push(`1440 키보드로 연 popover 의 포커스가 첫 항목이 아님 (${f.item ?? '항목 아님'})`);
    await page.keyboard.press('Escape');
  } catch (e) {
    problems.push(`1440 멈춤 — ${(e as Error).message.split('\n')[0]}`);
  }
  errors.push(...deskErrors);
  await close();
  if (errors.length) problems.push(`콘솔 오류 ${errors.join(' | ')}`);
  if (problems.length) fail(`${label} Menu 시트 포커스: ${problems.join(', ')} (${notes.join(', ')})`);
  else ok(`${label} Menu 시트 포커스: 손가락 · 마우스로 열면 면(포커스 선 없음) · 그대로 Esc 면 연 버튼 · ↑ 로 끝 항목 · ↓ 로 첫 항목(포커스 선) · 키보드로 열면 첫 항목 · Esc 면 연 버튼 · popover 는 첫 항목 그대로 (${notes.join(', ')})`);
}

if ((targets.includes('/overlays/menu')) && section('Menu 시트 열 때 포커스 (Chromium · WebKit)')) {
  const c = await chromium.launch(chromeLaunch);
  await menuSheetFocusChecks(c, 'Chrome');
  await c.close();
  try {
    const wk = await webkit.launch();
    await menuSheetFocusChecks(wk, 'WebKit');
    await wk.close();
  } catch (e) {
    fail(`WebKit 을 띄우지 못함 — npx playwright-core install webkit (${(e as Error).message.split('\n')[0]})`);
  }
}

// ListItem 긴 값(이슈 #28) — 「긴 값」 예제의 긴 글자 값은 말줄임으로 잘리고(scrollWidth > clientWidth, title 에 전체 값), 제목은 「가장 긴 어절과 제목 · 값 칸 폭 절반 중 작은 쪽」 이상(일본어 · 영어 · 언어 없음 화면 포함),
// › 는 줄 안에 다 보이고 스위치는 줄지 않으며, 320 · 390 가로 넘침이 없다. 같은 페이지의 다른 예제는 제목이 최소 폭에 닿은 줄만 값이 줄고, 390 에서는 하나도 잘리지 않는다 — 잘리지 않으면 상자가 전과 같다 (Chromium · WebKit)
async function listLongValueChecks(browser: Browser, label: string) {
  const problems: string[] = [];
  const notes: string[] = [];
  for (const width of [320, 390]) {
    const { page, errors, close } = await open(browser, width, 900, { theme: 'light', season: 'spring', density: 'app', reducedMotion: true });
    page.setDefaultTimeout(8000);
    const w = `${width}px`;
    try {
      await go(page, '/data-display/list');
      const r = await page.evaluate(() => {
        const INNER = 'span[class*="min-h-(--list-min-height)"]';
        const measure = (inner: Element) => {
          const li = inner.closest('li')!;
          const R = li.getBoundingClientRect();
          const [titleCol, second] = [...inner.children] as HTMLElement[];
          const value = inner.querySelector<HTMLElement>(':scope > .truncate');
          const chevron = inner.querySelector(':scope > svg.lucide-chevron-right');
          const control = inner.querySelector<HTMLElement>(':scope > .shrink-0:not(svg)');
          // 기대 최소 폭 = 띄어쓰기로 나눈 가장 긴 덩어리의 한 줄 폭(화면 언어와 관계없이) — 칸의 CSS 를 따르지 않고 따로 잰다
          let longest = 0;
          for (const part of titleCol!.querySelectorAll<HTMLElement>(':scope > span')) {
            for (const seg of (part.textContent ?? '').split(/\s+/).filter(Boolean)) {
              const probe = document.createElement('span');
              probe.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap';
              probe.textContent = seg;
              part.appendChild(probe);
              longest = Math.max(longest, probe.getBoundingClientRect().width);
              probe.remove();
            }
          }
          const cs = getComputedStyle(inner);
          const content = inner.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
          const c = chevron?.getBoundingClientRect();
          const k = control?.getBoundingClientRect();
          return {
            title: titleCol!.querySelector('span')?.textContent ?? '',
            titleW: titleCol!.getBoundingClientRect().width,
            half: content / 2,
            minTitle: Math.min(longest, content / 2),
            value: value ? { truncated: value.scrollWidth > value.clientWidth + 0.5, full: value.title === value.textContent, w: value.clientWidth } : null,
            chevronIn: c ? c.width >= 19.5 && c.right <= R.right + 0.5 && c.left >= R.left - 0.5 : null,
            control: k && control ? { inside: k.right <= R.right + 0.5, clipped: control.scrollWidth > control.clientWidth + 0.5, w: k.width, second: second === control } : null,
          };
        };
        const root = document.querySelector('[data-smoke-long-value]');
        const long = root ? [...root.querySelectorAll(INNER)].map(measure) : [];
        const others = [...document.querySelectorAll(`main ${INNER}`)].filter((e) => !root?.contains(e)).map(measure);
        const rr = root?.getBoundingClientRect();
        const out = root ? [...root.querySelectorAll('*')].filter((e) => { const b = e.getBoundingClientRect(); return b.width > 0 && (b.right > rr!.right + 1 || b.left < rr!.left - 1); }).length : -1;
        const over = document.documentElement.scrollWidth - document.documentElement.clientWidth;
        // 일본어 · 영어 · 언어 없음 화면 — 사이트 lang(ko)의 keep-all 을 물려받지 않게 예제 칸에만 lang 을 바꾸고 앞 두 줄의 글을 갈아 끼운다(측정 뒤 페이지를 닫는다).
        // 둘째 줄은 띄어쓰기 없는 긴 제목 — 제목은 절반에서 멈추고 값이 남아야 한다
        const langs: { lang: string; rows: ReturnType<typeof measure>[] }[] = [];
        const VARIANTS: [string, [string, string], [string, string]][] = [
          ['ja', ['通知設定', '毎朝7時と夜9時、週末は10時にまとめてお知らせします'], ['お知らせを受け取るメールアドレスの設定', 'sakura.takahashi.volleyball.manager@example.com']],
          ['en', ['Team', 'Seiyo High School, class 2-3, volleyball club manager'], ['NotificationEmailAddressSettings', 'sakura.takahashi.volleyball.manager@example.com']],
          ['', ['글자 표시', '세이요 고등학교 2학년 3반 배구부 매니저'], ['알림받을이메일주소설정입니다', 'sakura.takahashi.volleyball.manager@example.com']],
        ];
        if (root) {
          const inners = [...root.querySelectorAll(INNER)];
          for (const [lang, ...pairs] of VARIANTS) {
            root.setAttribute('lang', lang);
            pairs.forEach(([t, v], i) => {
              inners[i]!.querySelector(':scope > span > span')!.textContent = t;
              inners[i]!.querySelector(':scope > .truncate')!.textContent = v;
            });
            langs.push({ lang: lang || '없음', rows: inners.slice(0, 2).map(measure) });
          }
        }
        return { long, others, out, over, langs };
      });
      for (const { lang, rows } of r.langs) {
        const [short, longTitle] = rows as [(typeof rows)[number], (typeof rows)[number]];
        for (const row of rows) {
          if (row.titleW < row.minTitle - 0.5) problems.push(`${w} lang=${lang} ${row.title} 제목 칸 ${row.titleW.toFixed(1)}px < 최소 ${row.minTitle.toFixed(1)}px`);
          if (!row.value?.truncated) problems.push(`${w} lang=${lang} ${row.title} 값이 잘리지 않음`);
          if (row.chevronIn !== true) problems.push(`${w} lang=${lang} ${row.title} 의 › 가 줄 안에 다 보이지 않음`);
        }
        if (Math.abs(longTitle.titleW - longTitle.half) > 1) problems.push(`${w} lang=${lang} 긴 제목이 절반(${longTitle.half.toFixed(1)})에서 멈추지 않음 (${longTitle.titleW.toFixed(1)})`);
        if ((longTitle.value?.w ?? 0) < 20) problems.push(`${w} lang=${lang} 긴 제목 줄의 값이 사라짐`);
        notes.push(`${w} lang=${lang} ${short.title} ${short.titleW.toFixed(0)}px`);
      }
      if (r.langs.length !== 3) problems.push(`${w} 언어별 검사를 하지 못함 (${r.langs.length})`);
      if (r.long.length !== 4) problems.push(`${w} 「긴 값」 예제 줄이 4개가 아님 (${r.long.length})`);
      else {
        const [team, email, goal, sw] = r.long as [(typeof r.long)[number], (typeof r.long)[number], (typeof r.long)[number], (typeof r.long)[number]];
        for (const row of [team, email]) {
          if (!row.value?.truncated) problems.push(`${w} ${row.title} 값이 잘리지 않음`);
          if (!row.value?.full) problems.push(`${w} ${row.title} 값의 title 이 전체 값이 아님`);
          if (row.chevronIn !== true) problems.push(`${w} ${row.title} 의 › 가 줄 안에 다 보이지 않음`);
          if (row.titleW < row.minTitle - 0.5) problems.push(`${w} ${row.title} 제목 칸 ${row.titleW.toFixed(1)}px < 최소 ${row.minTitle.toFixed(1)}px`);
        }
        notes.push(`${w} 소속 제목 ${team.titleW.toFixed(0)}px · 값 ${team.value?.w ?? 0}px`);
        if (goal.value?.truncated) problems.push(`${w} 짧은 값(${goal.title})이 잘림`);
        if (goal.chevronIn !== true) problems.push(`${w} ${goal.title} 의 › 가 줄 안에 다 보이지 않음`);
        if (!sw.control || !sw.control.second || !sw.control.inside || sw.control.clipped) problems.push(`${w} 스위치 칸이 줄었거나 줄 밖 (${JSON.stringify(sw.control)})`);
      }
      // 값이 잘린 줄은 제목이 최소 폭에 닿은 줄뿐이어야 한다 — 제목이 남는데 값을 자르면 다 들어가던 줄이 달라진 것이다.
      // 390 부터는 다른 예제 어느 줄도 잘리지 않는다(전과 같은 상자). 320 의 「글자 표시」는 전에 제목이 한 글자씩 꺾이던 줄이라 이제 값이 준다
      const cut = r.others.filter((o) => o.value?.truncated);
      const early = cut.filter((o) => o.titleW > o.minTitle + 0.5);
      if (early.length) problems.push(`${w} 제목 자리가 남는데 값이 잘림: ${early.map((o) => `${o.title} ${o.titleW.toFixed(1)}>${o.minTitle.toFixed(1)}`).join(', ')}`);
      if (width > 320 && cut.length) problems.push(`${w} 다른 예제의 글자 값이 잘림 — 전과 모양이 다름: ${cut.map((o) => o.title).join(', ')}`);
      const thin = r.others.filter((o) => o.value && o.titleW < o.minTitle - 0.5);
      if (thin.length) problems.push(`${w} 다른 예제 제목 칸이 최소보다 좁음: ${thin.map((o) => o.title).join(', ')}`);
      if (cut.length) notes.push(`${w} 다른 예제 중 제목 최소 폭에 닿아 값이 준 줄: ${cut.map((o) => o.title).join(', ')}`);
      const lostChevron = r.others.filter((o) => o.chevronIn === false);
      if (lostChevron.length) problems.push(`${w} 다른 예제의 › 가 줄 밖: ${lostChevron.map((o) => o.title).join(', ')}`);
      if (r.out) problems.push(`${w} 「긴 값」 예제 칸 밖으로 나간 요소 ${r.out}개`);
      if (r.over > 0) problems.push(`${w} 가로 넘침 ${r.over}px`);
      notes.push(`${w} 다른 줄 ${r.others.length}개 확인`);
    } catch (e) {
      problems.push(`${w} 멈춤 — ${(e as Error).message.split('\n')[0]}`);
    }
    if (errors.length) problems.push(`${w} 콘솔 오류 ${errors.join(' | ')}`);
    await close();
  }
  if (problems.length) fail(`${label} ListItem 긴 값: ${problems.join(', ')}`);
  else ok(`${label} ListItem 긴 값: 긴 글자 값 말줄임 · title 전체 값 · › 줄 안 · 제목 최소 폭 지킴(일본어 · 영어 · 언어 없음 화면 포함, 띄어쓰기 없는 긴 제목은 절반에서 멈춤) · 짧은 값 · 스위치 그대로 · 320 · 390 넘침 없음 (${notes.join(', ')})`);
}

if ((targets.includes('/data-display/list')) && section('ListItem 긴 값 (Chromium · WebKit)')) {
  const c = await chromium.launch(chromeLaunch);
  await listLongValueChecks(c, 'Chrome');
  await c.close();
  try {
    const wk = await webkit.launch();
    await listLongValueChecks(wk, 'WebKit');
    await wk.close();
  } catch (e) {
    fail(`WebKit 을 띄우지 못함 — npx playwright-core install webkit (${(e as Error).message.split('\n')[0]})`);
  }
}

// #29 그래프 말풍선 — 카드 맨 아래 그래프의 마지막 막대를 가리키거나(마우스) 골라도(End) 말풍선이 카드에 잘리지 않는다.
// 잘림은 네 모서리(둥근 모서리만큼 안쪽)에서 elementFromPoint 가 말풍선을 돌려주는지로 본다(재는 동안만 pointer-events 를 켠다).
// 아래가 넉넉하면 자리가 전과 같고(그래프 칸 원점 + 가리킨 점, 좌우는 칸 안으로), 화면 아래 끝이면 막대 위로 올라가 막대를 덮지 않는다
const CHART_TIP_CASES = [
  { path: '/backoffice/uptime-bars', mark: '[data-day]', kind: 'uptime' as const },
  { path: '/backoffice/funnel-chart', mark: '[data-step]', kind: 'funnel' as const },
];

async function chartTooltipChecks(browser: Browser, label: string) {
  const problems: string[] = [];
  const notes: string[] = [];
  for (const c of CHART_TIP_CASES.filter((x) => targets.includes(x.path))) {
    for (const width of [1440, 390, 320]) {
      const { page, errors, close } = await open(browser, width, 900, { theme: 'light', season: 'spring', density: 'app', reducedMotion: false });
      page.setDefaultTimeout(8000);
      const at = `${c.path} ${width}`;
      try {
        await go(page, c.path);
        const fig = page.locator('main figure').filter({ has: page.locator('figcaption', { hasText: '카드 맨 아래에 둘 때' }) }).first();
        const img = fig.getByRole('img').first();
        const measure = () =>
          img.evaluate(
            (box, { mark, kind }) => {
              const tip = box.querySelector<HTMLElement>('[popover]');
              if (!tip) return null;
              const marks = [...box.querySelectorAll<HTMLElement>(mark)];
              const b = box.getBoundingClientRect();
              const t = tip.getBoundingClientRect();
              const m = marks.at(-1)!.getBoundingClientRect();
              // 전의 자리 — 그래프가 넘기는 x · y 를 그대로 셈한다
              const w = b.width;
              const x = kind === 'uptime' ? ((marks.length - 0.5) / marks.length) * w : m.left - b.left + m.width / 2;
              const y = kind === 'uptime' ? 36 : m.bottom - b.top + 4;
              const left = b.left + Math.min(Math.max(x, 80), Math.max(80, w - 80)) - 80;
              tip.style.pointerEvents = 'auto';
              const k = (parseFloat(getComputedStyle(tip).borderTopLeftRadius) || 0) + 1;
              const corners = [
                [t.left + k, t.top + k],
                [t.right - k, t.top + k],
                [t.left + k, t.bottom - k],
                [t.right - k, t.bottom - k],
              ].map(([px, py]) => tip.contains(document.elementFromPoint(px!, py!)));
              tip.style.pointerEvents = '';
              // 가장 가까운 overflow 를 가린 조상(카드) 밖으로 나간 만큼 — 전에는 이만큼 잘렸다
              let clip: Element | null = box.parentElement;
              while (clip && getComputedStyle(clip).overflow === 'visible') clip = clip.parentElement;
              const cr = clip?.getBoundingClientRect();
              return {
                open: tip.matches(':popover-open'),
                corners,
                dTop: t.top - (b.top + y),
                dLeft: t.left - left,
                overlap: t.left < m.right && t.right > m.left && t.top < m.bottom && t.bottom > m.top,
                flipped: t.bottom <= m.top,
                outside: cr ? Math.max(0, t.bottom - cr.bottom) : 0,
                inView: t.top >= 0 && t.bottom <= innerHeight,
                over: document.documentElement.scrollWidth - document.documentElement.clientWidth,
              };
            },
            { mark: c.mark, kind: c.kind },
          );
        type M = NonNullable<Awaited<ReturnType<typeof measure>>>;
        const expectFull = (how: string, r: M | null, same: boolean) => {
          if (!r) return void problems.push(`${at} ${how}: 말풍선이 안 뜸`);
          if (!r.open) problems.push(`${at} ${how}: 최상위 층이 아님`);
          if (r.corners.some((v) => !v)) problems.push(`${at} ${how}: 모서리가 가려짐 ${JSON.stringify(r.corners)}`);
          if (r.overlap) problems.push(`${at} ${how}: 말풍선이 가리킨 막대를 덮음`);
          if (r.over > 0) problems.push(`${at} ${how}: 가로 넘침 ${r.over}px`);
          if (same && (Math.abs(r.dTop) > 0.5 || Math.abs(r.dLeft) > 0.5)) problems.push(`${at} ${how}: 전 자리에서 ${r.dLeft.toFixed(2)}, ${r.dTop.toFixed(2)}px 어긋남`);
        };
        // 아래가 넉넉할 때 — 마우스로 마지막 막대
        await img.evaluate((el) => el.scrollIntoView({ block: 'center' }));
        const mb = (await img.locator(c.mark).last().boundingBox())!;
        await page.mouse.move(mb.x + mb.width / 2, mb.y + mb.height / 2);
        await page.waitForTimeout(50);
        const hover = await measure();
        expectFull('마우스', hover, true);
        if (hover && width === 1440) notes.push(`${c.path.split('/').pop()} 카드 밖 ${hover.outside.toFixed(0)}px 도 보임`);
        // 키보드 — 포커스 후 End
        await page.mouse.move(1, 1);
        await img.focus();
        await page.keyboard.press('End');
        await page.waitForTimeout(50);
        expectFull('End 키', await measure(), true);
        // 페이지를 굴려도 그래프 칸을 따라간다
        await page.evaluate(() => window.scrollBy(0, 40));
        await page.waitForTimeout(100);
        expectFull('굴린 뒤', await measure(), true);
        // 화면 아래 끝(그래프 칸 아래 끝 = 화면 아래 끝) — 막대 위로 올라가 화면 안
        await img.evaluate((el) => el.scrollIntoView({ block: 'end' }));
        await page.waitForTimeout(100);
        await page.keyboard.press('Home');
        await page.keyboard.press('End');
        await page.waitForTimeout(50);
        const edge = await measure();
        expectFull('화면 아래 끝', edge, false);
        if (edge && !edge.inView) problems.push(`${at} 화면 아래 끝: 말풍선이 화면 밖`);
        if (edge && !edge.flipped) problems.push(`${at} 화면 아래 끝: 막대 위로 올라가지 않음`);
        await page.keyboard.press('Escape');
        if (await img.evaluate((el) => !!el.querySelector('[popover]'))) problems.push(`${at}: Esc 로 닫히지 않음`);
      } catch (e) {
        problems.push(`${at}: 멈춤 — ${(e as Error).message.split('\n')[0]}`);
      }
      if (errors.length) problems.push(`${at}: 콘솔 오류 ${errors.join(' | ')}`);
      await close();
    }
  }
  if (problems.length) fail(`${label} 그래프 말풍선: ${problems.join(', ')}`);
  else ok(`${label} 그래프 말풍선: 카드 맨 아래에서도 네 모서리 보임 · 최상위 층 · 넉넉하면 전 자리(±0.5px, 마우스 · End · 굴린 뒤) · 화면 아래 끝이면 막대 위 · 막대를 덮지 않음 · 1440/390/320 가로 넘침 없음 (${notes.join(', ')})`);
}

if ((CHART_TIP_CASES.some((x) => targets.includes(x.path))) && section('그래프 말풍선 — 카드 맨 아래 (Chromium · WebKit)')) {
  const c = await chromium.launch(chromeLaunch);
  await chartTooltipChecks(c, 'Chrome');
  await c.close();
  try {
    const wk = await webkit.launch();
    await chartTooltipChecks(wk, 'WebKit');
    await wk.close();
  } catch (e) {
    fail(`WebKit 을 띄우지 못함 — npx playwright-core install webkit (${(e as Error).message.split('\n')[0]})`);
  }
}

// #29 이어서 — ScheduleTimeline 은 말풍선이 굴림 칸에 잘리지 않으므로, 옆으로 굴려 고른 막대가 가려지면 닫히고 보이는 동안은 막대의 보이는 부분 위에 있다.
// HeatmapGrid 첫 줄은 화면 아래 끝이면 칸 위로 올라간다. Popover API 가 없는 브라우저(showPopover 를 지운 창)에서도 고정 위치로 뜨고 오류가 없다
const tipState = (page: Page, scope: string) =>
  page.evaluate((sel) => {
    const tip = document.querySelector<HTMLElement>(`${sel} [popover]`);
    if (!tip) return null;
    const t = tip.getBoundingClientRect();
    tip.style.pointerEvents = 'auto';
    const k = (parseFloat(getComputedStyle(tip).borderTopLeftRadius) || 0) + 1;
    const seen = [
      [t.left + k, t.top + k],
      [t.right - k, t.top + k],
      [t.left + k, t.bottom - k],
      [t.right - k, t.bottom - k],
    ].every(([x, y]) => tip.contains(document.elementFromPoint(x!, y!)));
    tip.style.pointerEvents = '';
    return { left: t.left, right: t.right, top: t.top, bottom: t.bottom, cx: (t.left + t.right) / 2, seen, vh: innerHeight };
  }, scope);

async function chartTooltipMoreChecks(browser: Browser, label: string) {
  const problems: string[] = [];
  const notes: string[] = [];
  if (targets.includes('/backoffice/schedule-timeline')) {
    for (const width of [1440, 390]) {
      const { page, errors, close } = await open(browser, width, 900, { theme: 'light', season: 'spring', density: 'app', reducedMotion: false });
      page.setDefaultTimeout(8000);
      const at = `schedule-timeline ${width}`;
      try {
        await go(page, '/backoffice/schedule-timeline');
        // 간트 예제 — 칸보다 넓어 옆으로 굴러가고, 끌어서 기간을 바꾼다
        const scroller = page.locator('main figure').filter({ has: page.locator('figcaption', { hasText: '끌어서 기간 바꾸기' }) }).locator('.overflow-x-auto').first();
        await scroller.evaluate((el) => el.scrollIntoView({ block: 'center' }));
        // 첫 막대의 시작을 이름 칸 바로 오른쪽에 오게 굴리고, 그 막대의 보이는 부분 가운데를 가리킨다
        const pick = () =>
          scroller.evaluate((s) => {
            const v = s.getBoundingClientRect();
            const name = s.querySelector<HTMLElement>('.sticky')!.offsetWidth;
            const bar = s.querySelector<HTMLElement>('[role="listitem"] > [aria-label]')!;
            s.scrollLeft += bar.getBoundingClientRect().left - (v.left + name + 8);
            const r = bar.getBoundingClientRect();
            const l = Math.max(r.left, v.left + name);
            const rr = Math.min(r.right, v.right);
            return rr - l >= 40 ? { i: 0, x: (l + rr) / 2, y: r.top + r.height / 2 } : null;
          });
        const track = (i: number) =>
          scroller.evaluate((s, n) => {
            const v = s.getBoundingClientRect();
            const name = s.querySelector<HTMLElement>('.sticky')!.offsetWidth;
            const r = [...s.querySelectorAll<HTMLElement>('[role="listitem"] > [aria-label]')][n]!.getBoundingClientRect();
            return { left: Math.max(r.left, v.left + name), right: Math.min(r.right, v.right), tl: v.left + name, tr: v.right };
          }, i);
        // 막대가 이름 칸 밑(왼쪽)으로 다 들어가게 굴린다
        const scrollOut = (i: number) =>
          scroller.evaluate((s, n) => {
            const v = s.getBoundingClientRect();
            const name = s.querySelector<HTMLElement>('.sticky')!.offsetWidth;
            const r = [...s.querySelectorAll<HTMLElement>('[role="listitem"] > [aria-label]')][n]!.getBoundingClientRect();
            s.scrollLeft += r.right - (v.left + name) + 16;
          }, i);
        let hidden = 0;
        let kept = 0;
        for (const how of ['마우스', '포커스'] as const) {
          await page.mouse.move(1, 1);
          const b = await pick();
          await page.waitForTimeout(80);
          if (!b) throw new Error('보이는 막대가 없음');
          if (how === '마우스') await page.mouse.move(b.x, b.y);
          else await scroller.evaluate((s, n) => [...s.querySelectorAll<HTMLElement>('[role="listitem"] > [aria-label]')][n]!.focus(), b.i);
          await page.waitForTimeout(80);
          if (!(await tipState(page, 'main'))?.seen) problems.push(`${at} ${how}: 말풍선이 안 보임`);
          // 조금 굴려 막대가 아직 보이면 말풍선 가운데가 막대의 보이는 부분 위
          await scroller.evaluate((s) => (s.scrollLeft += 12));
          await page.waitForTimeout(150);
          const a = await tipState(page, 'main');
          const vis = await track(b.i);
          if (vis.right > vis.left && (!a || a.cx < vis.left - 0.5 || a.cx > vis.right + 0.5)) problems.push(`${at} ${how}: 조금 굴린 뒤 말풍선 가운데(${a?.cx.toFixed(1)})가 보이는 막대 [${vis.left.toFixed(1)}, ${vis.right.toFixed(1)}] 밖`);
          // 다 가려지게 굴리면 닫히거나(포커스 · 마우스 아래 막대 없음), 마우스 아래 새 막대의 말풍선이면 그 가운데가 굴림 칸의 보이는 띠 안
          await scrollOut(b.i);
          await page.waitForTimeout(200);
          const gone = await track(b.i);
          const z = await tipState(page, 'main');
          // 넓은 화면은 끝까지 굴려도 막대가 조금 남는다 — 포커스면 말풍선이 남은 부분 위에 있어야 한다
          // (마우스면 굴린 뒤 마우스 아래로 온 다른 막대의 말풍선일 수 있어 아래의 칸 안 검사만 한다)
          if (gone.right > gone.left && how === '포커스') {
            if (!z || z.cx < gone.left - 0.5 || z.cx > gone.right + 0.5) problems.push(`${at} ${how}: 끝까지 굴린 뒤 말풍선 가운데(${z?.cx.toFixed(1)})가 남은 막대 [${gone.left.toFixed(1)}, ${gone.right.toFixed(1)}] 밖`);
            else kept++;
          } else if (!z) hidden++;
          else if (z.cx < gone.tl - 0.5 || z.cx > gone.tr + 0.5) problems.push(`${at} ${how}: 막대가 가려졌는데 말풍선(가운데 ${z.cx.toFixed(1)})이 굴림 칸 [${gone.tl.toFixed(1)}, ${gone.tr.toFixed(1)}] 밖에 남음`);
          else kept++;
        }
        if (width === 390 && hidden === 0) problems.push(`${at}: 막대를 다 가려도 말풍선이 한 번도 닫히지 않음`);
        notes.push(`${width}: 다 가려져 닫힘 ${hidden} · 칸 안 보이는 막대 위 ${kept}`);
        // 끄는 동안 말풍선이 막대를 따라가고 기간이 바뀐다(굴림으로 닫히지 않음)
        await page.mouse.move(1, 1);
        await page.keyboard.press('Escape');
        const d = await pick();
        await page.waitForTimeout(80);
        if (!d) throw new Error('보이는 막대가 없음');
        const text = () => page.evaluate(() => document.querySelector<HTMLElement>('main [popover]')?.textContent ?? null);
        await page.mouse.move(d.x, d.y);
        await page.waitForTimeout(80);
        const before = await text();
        await page.mouse.down();
        await page.mouse.move(d.x + 60, d.y, { steps: 6 });
        await page.waitForTimeout(120);
        const during = await text();
        await page.mouse.up();
        if (!during) problems.push(`${at}: 끄는 동안 말풍선이 사라짐`);
        else if (during === before) problems.push(`${at}: 끌어도 말풍선 기간이 그대로 (${during})`);
        const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        if (over > 0) problems.push(`${at}: 가로 넘침 ${over}px`);
      } catch (e) {
        problems.push(`${at}: 멈춤 — ${(e as Error).message.split('\n')[0]}`);
      }
      if (errors.length) problems.push(`${at}: 콘솔 오류 ${errors.join(' | ')}`);
      await close();
    }
    notes.push('ScheduleTimeline 굴려 가리면 닫히거나 칸 안 · 끄는 동안 유지');
  }
  if (targets.includes('/backoffice/heatmap-grid')) {
    const { page, errors, close } = await open(browser, 1440, 900, { theme: 'light', season: 'spring', density: 'app', reducedMotion: false });
    page.setDefaultTimeout(8000);
    try {
      await go(page, '/backoffice/heatmap-grid');
      const img = page.locator('main figure [role="img"]').first();
      const cell = img.locator('[data-cell="0-5"]');
      await img.evaluate((el) => el.scrollIntoView({ block: 'center' }));
      let r = (await cell.boundingBox())!;
      await page.mouse.move(r.x + r.width / 2, r.y + r.height / 2);
      await page.waitForTimeout(80);
      const room = await tipState(page, 'main figure');
      if (!room?.seen || Math.abs(room.top - (r.y + r.height + 4)) > 0.5) problems.push(`heatmap 첫 줄: 넉넉할 때 칸 아래 4px 가 아님 (${room?.top.toFixed(1)} ≠ ${(r.y + r.height + 4).toFixed(1)})`);
      await page.mouse.move(1, 1);
      // 첫 줄 칸 아래 끝 = 화면 아래 끝 — 그래프가 페이지 위쪽이라 굴리는 대신 창 높이를 줄인다
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(80);
      r = (await cell.boundingBox())!;
      await page.setViewportSize({ width: 1440, height: Math.ceil(r.y + r.height + 4) });
      await page.waitForTimeout(150);
      r = (await cell.boundingBox())!;
      await page.mouse.move(r.x + r.width / 2, r.y + r.height / 2);
      await page.waitForTimeout(80);
      const edge = await tipState(page, 'main figure');
      if (!edge?.seen || edge.bottom > r.y + 0.5 || edge.bottom > edge.vh) problems.push(`heatmap 첫 줄: 화면 아래 끝에서 칸 위로 올라가지 않음 (말풍선 아래 ${edge?.bottom.toFixed(1)}, 칸 위 ${r.y.toFixed(1)})`);
    } catch (e) {
      problems.push(`heatmap: 멈춤 — ${(e as Error).message.split('\n')[0]}`);
    }
    if (errors.length) problems.push(`heatmap: 콘솔 오류 ${errors.join(' | ')}`);
    await close();
    notes.push('HeatmapGrid 첫 줄 넉넉하면 칸 아래 · 화면 끝이면 칸 위');
  }
  if (targets.includes('/backoffice/uptime-bars')) {
    const { page, errors, close } = await open(browser, 1440, 900, { theme: 'light', season: 'spring', density: 'app', reducedMotion: false });
    page.setDefaultTimeout(8000);
    try {
      // Popover API 가 없는 브라우저 흉내 — 함수를 지우고, popover 속성의 기본 숨김(display: none)도 그래프 말풍선만 푼다
      await page.addInitScript(() => {
        delete (HTMLElement.prototype as Partial<HTMLElement>).showPopover;
        delete (HTMLElement.prototype as Partial<HTMLElement>).hidePopover;
        document.addEventListener('DOMContentLoaded', () => {
          const css = document.createElement('style');
          css.textContent = '[role="img"] [popover] { display: block; }';
          document.head.append(css);
        });
      });
      await go(page, '/backoffice/uptime-bars');
      const fig = page.locator('main figure').filter({ has: page.locator('figcaption', { hasText: '카드 맨 아래에 둘 때' }) }).first();
      const img = fig.getByRole('img').first();
      await img.evaluate((el) => el.scrollIntoView({ block: 'center' }));
      const mb = (await img.locator('[data-day]').last().boundingBox())!;
      await page.mouse.move(mb.x + mb.width / 2, mb.y + mb.height / 2);
      await page.waitForTimeout(80);
      const s = await tipState(page, 'main figure');
      const box = (await img.boundingBox())!;
      if (!s?.seen) problems.push('Popover 없음: 말풍선이 안 보임');
      else if (Math.abs(s.top - (box.y + 36)) > 0.5) problems.push(`Popover 없음: 자리가 전과 다름 (${s.top.toFixed(1)} ≠ ${(box.y + 36).toFixed(1)})`);
    } catch (e) {
      problems.push(`Popover 없음: 멈춤 — ${(e as Error).message.split('\n')[0]}`);
    }
    if (errors.length) problems.push(`Popover 없음: 콘솔 오류 ${errors.join(' | ')}`);
    await close();
    notes.push('Popover API 없어도 고정 위치로 뜸');
  }
  if (problems.length) fail(`${label} 그래프 말풍선 (굴림 · 첫 줄 · Popover 없음): ${problems.join(', ')}`);
  else if (notes.length) ok(`${label} 그래프 말풍선 (굴림 · 첫 줄 · Popover 없음): ${notes.join(' · ')}`);
}

if ((['/backoffice/schedule-timeline', '/backoffice/heatmap-grid', '/backoffice/uptime-bars'].some((p) => targets.includes(p))) && section('그래프 말풍선 — 굴림 · 첫 줄 뒤집기 · Popover 없음 (Chromium · WebKit)')) {
  const c = await chromium.launch(chromeLaunch);
  await chartTooltipMoreChecks(c, 'Chrome');
  await c.close();
  try {
    const wk = await webkit.launch();
    await chartTooltipMoreChecks(wk, 'WebKit');
    await wk.close();
  } catch (e) {
    fail(`WebKit 을 띄우지 못함 — npx playwright-core install webkit (${(e as Error).message.split('\n')[0]})`);
  }
}

// ChatComposer 칩 줄(이슈 #33) — 넘치는 줄은 처음엔 끝 쪽만 흐리고 끝까지 밀면 처음 쪽만, Tab 으로 온 칩은 흐린 폭 안쪽에 멈추고 흐리지 않은 폭보다 긴 칩은 줄 가운데로.
// 넘치지 않는 줄은 흐림 · 인라인 스타일 없이 전과 같은 자리, wrapSuggestions 예제는 가로로 넘치지 않고 칩이 모두 줄 안에 보이며, 뜬 뒤 칩이 움직이지 않는다 (Chromium · WebKit)
async function composerStripChecks(browser: Browser, label: string) {
  const problems: string[] = [];
  // 흐림은 인라인 마스크의 양 끝 색으로 읽는다 — var() 가 들어 있어 브라우저가 글을 바꾸지 않는다
  const fogOf = (mask: string) => ({ start: /^linear-gradient\(to right, transparent /.test(mask), end: /transparent 100%\)$/.test(mask) });
  for (const width of [300, 1440]) {
    const { page, errors, close } = await open(browser, width, 900, { theme: 'light', season: 'spring', density: 'app', reducedMotion: false });
    page.setDefaultTimeout(10000);
    try {
      await go(page, '/learning/chat-composer');
      const strips = () =>
        page.evaluate(() =>
          [...document.querySelectorAll<HTMLElement>('[role=group][aria-label="답변 예시"]')].map((g) => {
            const s = g.parentElement!;
            const S = s.getBoundingClientRect();
            const chips = [...g.children].map((c) => {
              const r = c.getBoundingClientRect();
              return { left: r.left + scrollX, top: r.top + scrollY, right: r.right + scrollX, bottom: r.bottom + scrollY, w: r.width, h: r.height };
            });
            const box = { left: S.left + scrollX, top: S.top + scrollY, right: S.right + scrollX, bottom: S.bottom + scrollY, h: S.height };
            const cs = getComputedStyle(s);
            return { kind: s.closest('[data-smoke-strip]')?.getAttribute('data-smoke-strip') ?? '', box, chips, cw: s.clientWidth, sw: s.scrollWidth, style: s.getAttribute('style') ?? '', mask: s.style.maskImage || s.style.webkitMaskImage || '', computedMask: cs.maskImage !== 'none' || (cs.webkitMaskImage ?? 'none') !== 'none', scrollLeft: s.scrollLeft };
          }),
        );
      const first = await strips();
      await page.waitForTimeout(600);
      const all = await strips();
      // 뜬 뒤 들썩임 — 흐림은 그림만 바꾸고 자리는 바꾸지 않는다. 위쪽 box 예제가 뜬 뒤 두 줄이 되며 페이지가 밀리므로 줄 안의 자리로 본다
      all.forEach((s, i) => {
        const a0 = first[i];
        if (!a0 || Math.abs(a0.box.h - s.box.h) > 0.5 || Math.abs(a0.box.right - a0.box.left - (s.box.right - s.box.left)) > 0.5) problems.push(`${width}px 줄 ${i} 크기가 뜬 뒤 바뀜`);
        s.chips.forEach((c, j) => {
          const a = a0?.chips[j];
          if (!a || Math.abs(a.left - a0.box.left - (c.left - s.box.left)) > 0.5 || Math.abs(a.top - a0.box.top - (c.top - s.box.top)) > 0.5 || Math.abs(a.w - c.w) > 0.5) problems.push(`${width}px 줄 ${i} 칩 ${j} 뜬 뒤 움직임`);
        });
      });
      const fog = all.find((s) => s.kind === 'fog');
      const wrap = all.find((s) => s.kind === 'wrap');
      if (!fog || !wrap) throw new Error('끝 흐림 · 줄 감기 예제를 찾지 못함');

      // 넘치는 줄 — 처음엔 끝 쪽만
      if (fog.sw <= fog.cw) problems.push(`${width}px 끝 흐림 예제가 넘치지 않음 (${fog.sw} ≤ ${fog.cw})`);
      const f0 = fogOf(fog.mask);
      if (!f0.end || f0.start || !fog.computedMask) problems.push(`${width}px 처음 흐림 ${JSON.stringify(f0)} 마스크 ${fog.computedMask} — 끝 쪽만이어야 함`);
      if (!fog.mask.includes('var(--space-12)')) problems.push(`${width}px 흐린 폭이 space.12 가 아님 (${fog.mask})`);
      // 끝까지 밀면 처음 쪽만
      const fogStrip = page.locator('[data-smoke-strip="fog"] [role=group]').locator('..');
      await fogStrip.evaluate((s) => s.scrollTo({ left: s.scrollWidth }));
      await page.waitForTimeout(200);
      const f1 = fogOf(await fogStrip.evaluate((s) => s.style.maskImage || s.style.webkitMaskImage || ''));
      if (f1.end || !f1.start) problems.push(`${width}px 끝까지 민 뒤 흐림 ${JSON.stringify(f1)} — 처음 쪽만이어야 함`);
      // Tab 으로 온 칩은 흐린 폭(space.12) 안쪽에 멈춘다. 흐리지 않은 폭(양쪽 space.12 를 뺀 자리)보다 넓은 칩은 줄 가운데로(±1px) —
      // 셋째 칩은 일부러 긴 칩이라 두 폭 모두 가운데로 가는 길을 지난다. 처음으로 되돌리고 첫 칩에서 둘째 · 셋째로
      await fogStrip.evaluate((s) => s.scrollTo({ left: 0 }));
      await page.waitForTimeout(200);
      const chipsLoc = page.locator('[data-smoke-strip="fog"] [role=group] > *');
      await chipsLoc.nth(0).focus();
      for (const want of [1, 2]) {
        // WebKit 은 Tab 이 단추를 건너뛴다 — Safari 의 Option+Tab 으로 칩을 옮긴다
        await page.keyboard.press(browser.browserType().name() === 'webkit' ? 'Alt+Tab' : 'Tab');
        await page.waitForTimeout(400);
        const k = await page.evaluate((want) => {
          const s = document.querySelector<HTMLElement>('[data-smoke-strip="fog"] [role=group]')!.parentElement!;
          const a = document.activeElement!;
          const S = s.getBoundingClientRect();
          const r = a.getBoundingClientRect();
          return { on: a === s.querySelector('[role=group]')!.children[want], atMax: s.scrollLeft >= s.scrollWidth - s.clientWidth - 1, fits: r.width <= s.clientWidth - 96, right: r.right, edge: S.right - 48, centre: r.left + r.width / 2, stripCentre: S.left + S.width / 2 };
        }, want);
        const name = `${width}px Tab 으로 온 칩 ${want}`;
        if (!k.on) problems.push(`${name}: 그 칩으로 가지 않음`);
        else if (want === 2 && k.fits) problems.push(`${name}: 긴 칩이 흐리지 않은 폭 안에 들어감 — 가운데로 가는 길을 검사하지 못함`);
        else if (k.fits && !k.atMax && k.right > k.edge + 1) problems.push(`${name}: 흐린 폭 안에 멈춤 (칩 오른쪽 ${Math.round(k.right)} > ${Math.round(k.edge)})`);
        else if (!k.fits && Math.abs(k.centre - k.stripCentre) > 1) problems.push(`${name}: 줄 가운데가 아님 (칩 가운데 ${k.centre.toFixed(1)} · 줄 가운데 ${k.stripCentre.toFixed(1)})`);
      }

      // 줄 감기 — 가로로 넘치지 않고 칩이 모두 줄 안에 보이며, 흐림 없음
      if (wrap.sw > wrap.cw + 0.5) problems.push(`${width}px 줄 감기 예제가 가로로 넘침 (${wrap.sw} > ${wrap.cw})`);
      if (wrap.mask || wrap.style) problems.push(`${width}px 줄 감기 예제에 흐림 · 인라인 스타일 (${wrap.style})`);
      for (const c of wrap.chips) if (c.left < wrap.box.left - 0.5 || c.right > wrap.box.right + 0.5 || c.top < wrap.box.top - 0.5 || c.bottom > wrap.box.bottom + 0.5) problems.push(`${width}px 줄 감기 칩이 줄 밖으로 나감`);
      if (new Set(wrap.chips.map((c) => Math.round(c.top))).size < 2) problems.push(`${width}px 줄 감기 예제가 줄을 바꾸지 않음`);

      // 넓은 화면의 넘치지 않는 줄 — 흐림 · 인라인 스타일이 없고 자리는 전과 같다(줄 높이 = 칩 + space.1 × 2, 첫 칩이 space.1 안쪽)
      if (width === 1440) {
        const still = all.filter((s) => !s.kind && s.sw <= s.cw);
        if (!still.length) problems.push('1440px 넘치지 않는 칩 줄을 찾지 못함');
        for (const s of still) {
          if (s.style) problems.push(`1440px 넘치지 않는 줄에 인라인 스타일 (${s.style})`);
          const c = s.chips[0]!;
          if (Math.abs(s.box.h - (c.h + 8)) > 0.5 || Math.abs(c.left - s.box.left - 4) > 0.5 || Math.abs(c.top - s.box.top - 4) > 0.5) problems.push(`1440px 넘치지 않는 줄 자리가 다름 (줄 높이 ${s.box.h} · 칩 ${c.h} · 왼쪽 ${c.left - s.box.left})`);
        }
      }
    } catch (e) {
      problems.push(`${width}px 멈춤 — ${(e as Error).message.split('\n')[0]}`);
    }
    if (errors.length) problems.push(`${width}px 콘솔 오류 ${errors.join(' | ')}`);
    await close();
  }
  if (problems.length) fail(`${label} ChatComposer 칩 줄: ${problems.join(', ')}`);
  else ok(`${label} ChatComposer 칩 줄: 300 · 1440 에서 넘치면 처음엔 끝 쪽만(space.12) · 끝까지 밀면 처음 쪽만 흐림 · Tab 으로 온 칩은 흐린 폭 안쪽(긴 칩은 줄 가운데 ±1px) · 줄 감기는 넘침 없이 칩이 다 보임 · 넘치지 않는 줄은 흐림 없이 전과 같은 자리 · 뜬 뒤 칩이 움직이지 않음`);
}

if ((targets.includes('/learning/chat-composer')) && section('ChatComposer 칩 줄 (Chromium · WebKit)')) {
  const c = await chromium.launch(chromeLaunch);
  await composerStripChecks(c, 'Chrome');
  await c.close();
  try {
    const wk = await webkit.launch();
    await composerStripChecks(wk, 'WebKit');
    await wk.close();
  } catch (e) {
    fail(`WebKit 을 띄우지 못함 — npx playwright-core install webkit (${(e as Error).message.split('\n')[0]})`);
  }
}

// 고르기에 오타가 있으면 아무것도 안 돌고 통과로 끝난다 — 실패로 알린다
const sectionsMissed = SECTIONS?.filter((x) => !sectionsHit.has(x)) ?? [];
if (sectionsMissed.length) fail(`SMOKE_SECTION 이 돌린 묶음이 없음: ${sectionsMissed.join(', ')} — 제목이 안 맞거나, 맞는 묶음이 SMOKE_ONLY 로 고른 페이지와 무관해 건너뜀`);
console.log(failures.length ? `\n✗ ${failures.length}건 실패` : '\n✓ 스모크 검사 통과');
process.exit(failures.length ? 1 : 0);
