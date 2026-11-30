// 새 부품 C11 — CodeBlock · QRCode · AppStoreBadges · Marquee · RotatingWords · VideoDialog · SeasonParticles · NotificationCenter 의 계산과 서버 그림
import { createElement as h, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { CodeBlock } from '../src/data-display/CodeBlock.tsx';
import { QRCode, qrFits, QR_MAX_BYTES, QR_QUIET_ZONE, qrMatrix, qrPath, utf8Binary } from '../src/data-display/QRCode.tsx';
import { NotificationCenter, unreadCount, type NotificationItem } from '../src/feedback/NotificationCenter.tsx';
import { SeasonParticles } from '../src/feedback/SeasonParticles.tsx';
import { lineCount, plainLines } from '../src/lib/highlight.ts';
import { AppStoreBadges, pickBadgeSrc } from '../src/marketing/AppStoreBadges.tsx';
import { Marquee, marqueeCopies } from '../src/marketing/Marquee.tsx';
import { RotatingWords, rotatingDone, rotatingIndex } from '../src/marketing/RotatingWords.tsx';
import { VideoDialog } from '../src/marketing/VideoDialog.tsx';
import { particleCount, spawnFalling, stepFalling } from '../src/overlays/particles.ts';
import { UiTextProvider } from '../src/theme/UiTextProvider.tsx';

const html = (n: ReactNode) => renderToStaticMarkup(n as never);
const ja = (n: ReactNode) => html(h(UiTextProvider, { locale: 'ja-JP', children: n }));
/** 늘 같은 수열 — 0.5 */
const half = () => 0.5;

describe('CodeBlock', () => {
  it('색 없는 줄 — 빈 줄은 빈 배열, 줄 수', () => {
    expect(plainLines('a\n\nb')).toEqual([[{ content: 'a' }], [], [{ content: 'b' }]]);
    expect(lineCount('a\nb\nc')).toBe(3);
  });
  it('기본: 코드 그대로 + 언어 표시 + 「코드 복사」, 줄 바꿈 버튼 없음', () => {
    const out = html(h(CodeBlock, { code: '<a>&', lang: 'tsx' }));
    expect(out).toContain('<code class="code-hl">&lt;a&gt;&amp;</code>');
    expect(out).toContain('>tsx</span>');
    expect(out).toContain('aria-label="코드 복사"');
    expect(out).not.toContain('aria-pressed="'); // 속성만 본다 — class 의 aria-pressed: 변형 이름은 상관없다
  });
  it('미리 칠한 줄 · 줄 번호(읽지 않음) · 줄 바꿈 버튼(눌림 상태)', () => {
    const out = html(h(CodeBlock, { code: 'x\ny', lang: 'ts', tokens: [[{ content: 'x', htmlStyle: { '--shiki-light': 'red' } }], [{ content: 'y' }]], lineNumbers: true, wrapToggle: true }));
    expect(out).toContain('style="--shiki-light:red">x</span>');
    expect(out.match(/aria-hidden="true" class="me-4/g)).toHaveLength(2);
    expect(out).toContain('aria-label="줄 바꿈" aria-pressed="false"');
  });
  it('언어가 없으면 표시 없음, copyButton null 이면 복사 버튼 없음, 일본어 기본 문구', () => {
    expect(html(h(CodeBlock, { code: 'x', copyButton: null }))).not.toMatch(/<button|font-mono text-caption text-text-subtle/);
    expect(ja(h(CodeBlock, { code: 'x', wrapToggle: true }))).toContain('aria-label="折り返し"');
  });
});

describe('QRCode', () => {
  it('짧은 글은 1형(21칸), 세 모서리에 찾기 무늬', () => {
    const m = qrMatrix('HELLO', 'L');
    expect(m).toHaveLength(21);
    for (const [r, c] of [[0, 0], [0, 20], [20, 0], [6, 6], [0, 14]] as const) expect(m[r]![c]).toBe(true);
    expect(m[7]![7]).toBe(false);
  });
  it('한글은 UTF-8 바이트로 — 글자 하나가 3바이트', () => {
    expect(utf8Binary('한').length).toBe(3);
    expect([...utf8Binary('한')].map((c) => c.charCodeAt(0))).toEqual([0xed, 0x95, 0x9c]);
    expect(qrMatrix('안녕하세요 https://tenseigo.app').length).toBeGreaterThan(21);
  });
  it('이어진 칸은 막대 하나, 둘레 빈 칸만큼 민다', () => {
    expect(qrPath([[true, true, false, true]], 4)).toBe('M4 4h2v1h-2zM7 4h1v1h-1z');
  });
  it('서버 그림 — 둘레 4칸 viewBox, role=img, 기본 이름, 밝은 모드 색 고정', () => {
    const out = html(h(QRCode, { value: 'HELLO', level: 'L' }));
    expect(out).toContain(`viewBox="0 0 ${21 + QR_QUIET_ZONE * 2} ${21 + QR_QUIET_ZONE * 2}"`);
    expect(out).toContain('role="img" aria-label="QR 코드"');
    expect(out).toMatch(/style="--color-text:[^;]+;--color-surface:[^"]+"/);
    expect(out).toBe(html(h(QRCode, { value: 'HELLO', level: 'L' })));
  });
  it('담을 수 있는 바이트 상한 — qrFits 로 거르고, 상한까지는 그린다', () => {
    expect(QR_MAX_BYTES).toEqual({ L: 2953, M: 2331, Q: 1663, H: 1273 });
    expect(qrFits('a'.repeat(QR_MAX_BYTES.M), 'M')).toBe(true);
    expect(qrMatrix('a'.repeat(QR_MAX_BYTES.M), 'M')).toHaveLength(177);
    expect(qrFits('a'.repeat(QR_MAX_BYTES.M + 1), 'M')).toBe(false);
    // 한글은 한 글자 3바이트
    expect(qrFits('한'.repeat(Math.floor(QR_MAX_BYTES.H / 3) + 1), 'H')).toBe(false);
  });
  it('너무 긴 값은 그리다 멈추지 않고 대신 안내를 보인다', () => {
    const out = html(h(QRCode, { value: 'a'.repeat(5000), label: '앱 내려받기 QR 코드' }));
    expect(out).toContain('role="img"');
    expect(out).toContain('QR 코드를 만들지 못했어요');
    expect(out).not.toContain('<path');
  });
});

describe('AppStoreBadges', () => {
  it('언어별 그림 — 태그 → 기본 언어 → en → 처음 것', () => {
    const src = { ko: 'ko.svg', en: 'en.svg', ja: 'ja.svg' };
    expect(pickBadgeSrc(src, 'ko-KR', 'ko')).toBe('ko.svg');
    expect(pickBadgeSrc(src, 'ja', 'ja')).toBe('ja.svg');
    expect(pickBadgeSrc(src, 'fr', 'ko')).toBe('ko.svg');
    expect(pickBadgeSrc({ en: 'en.svg' }, 'fr', 'ko')).toBe('en.svg');
    expect(pickBadgeSrc({ de: 'de.svg' }, 'fr', 'ko')).toBe('de.svg');
    expect(pickBadgeSrc('one.svg', 'ja', 'ja')).toBe('one.svg');
  });
  it('기본 대체 글 · 묶음 이름은 화면 언어, 넘긴 alt 가 이긴다', () => {
    const badges = [
      { store: 'appStore' as const, href: 'https://apps.apple.com/x', src: { ko: 'a-ko.svg', ja: 'a-ja.svg' } },
      { store: 'googlePlay' as const, href: 'https://play.google.com/x', src: 'g.svg', alt: 'Google Play 에서 받기' },
    ];
    const ko = html(h(AppStoreBadges, { badges }));
    expect(ko).toContain('aria-label="앱 다운로드"');
    expect(ko).toContain('src="a-ko.svg" alt="App Store에서 다운로드"');
    expect(ko).toContain('alt="Google Play 에서 받기"');
    expect(ja(h(AppStoreBadges, { badges }))).toContain('src="a-ja.svg" alt="App Storeからダウンロード"');
  });
});

describe('Marquee', () => {
  it('복사본 수 — 칸을 채우고 한 벌 더, 적어도 2', () => {
    expect(marqueeCopies(1000, 300)).toBe(5);
    expect(marqueeCopies(300, 1000)).toBe(2);
    expect(marqueeCopies(500, 0)).toBe(2);
    expect(marqueeCopies(100_000, 10)).toBe(24);
  });
  it('서버 그림 — 한 벌만, 복사본 · 멈춤 버튼 없음 (화면이 뜬 뒤 흐른다), 폭은 부모 폭', () => {
    const out = html(h(Marquee, { label: '후기', children: h('span', null, '좋아요') }));
    expect(out).toMatch(/^<div role="group" aria-label="후기" class="flex w-full /);
    expect(out.match(/좋아요/g)).toHaveLength(1);
    expect(out).not.toContain('inert');
    expect(out).not.toContain('<button');
  });
});

describe('RotatingWords', () => {
  it('정해진 바퀴를 돌면 첫 낱말에 머문다', () => {
    expect([0, 1, 2, 3, 4].map((s) => rotatingIndex(s, 3, 1))).toEqual([0, 1, 2, 0, 0]);
    expect(rotatingDone(2, 3, 1)).toBe(false);
    expect(rotatingDone(3, 3, 1)).toBe(true);
    expect(rotatingIndex(7, 3, 0)).toBe(1);
    expect(rotatingDone(99, 3, 0)).toBe(false);
    expect(rotatingDone(0, 1, 0)).toBe(true);
  });
  it('서버 그림 — 첫 낱말이 보이고 읽어 주는 문장은 하나', () => {
    const out = html(h(RotatingWords, { before: '일본어로 ', words: ['주문', '길 묻기'], after: ' 하기' }));
    expect(out).toContain('<span class="sr-only">일본어로 주문 하기</span>');
    expect(out).toMatch(/opacity-100">주문</);
    expect(out).toMatch(/opacity-0">길 묻기</);
    expect(out).not.toContain('translate-y-2');
  });
});

describe('VideoDialog', () => {
  it('서버 그림 — 미리보기 버튼만, 영상은 열기 전에 없다', () => {
    const out = html(h(VideoDialog, { title: '첫 수업', src: '/v.mp4', poster: '/p.jpg' }));
    expect(out).toContain('aria-label="첫 수업 영상 재생"');
    expect(out).not.toContain('<video');
    expect(ja(h(VideoDialog, { title: '初授業', src: '/v.mp4', poster: '/p.jpg' }))).toContain('aria-label="初授業の動画を再生"');
  });
});

describe('SeasonParticles', () => {
  it('조각 수는 넓이에 비례, 상한 80, 빈 칸은 0', () => {
    expect(particleCount(1000, 500, 'normal')).toBe(30);
    expect(particleCount(1000, 500, 'sparse')).toBe(15);
    expect(particleCount(4000, 4000, 'dense')).toBe(80);
    expect(particleCount(0, 500)).toBe(0);
    expect(particleCount(10, 10, 'sparse')).toBe(1);
  });
  it('칸 아래로 빠진 조각은 위에서 다시, 흐려지지 않는다', () => {
    const p = spawnFalling('winter', 300, 200, half, false);
    expect(p.ttl).toBe(Infinity);
    p.y = 260;
    const next = stepFalling(p, 0.016, 0, 'winter', 300, 200, half);
    expect(next.y).toBeLessThan(0);
    expect(next.x).toBe(150);
  });
  it('반딧불은 위로 빠지면 아래에서 다시', () => {
    const p = { ...spawnFalling('summer', 300, 200, half, false), y: -40, vy: -5 };
    expect(stepFalling(p, 0.016, 0, 'summer', 300, 200, half).y).toBeGreaterThan(200);
  });
  it('서버 그림은 비어 있다 (화면이 뜬 뒤 시작)', () => expect(html(h(SeasonParticles, {}))).toBe(''));
});

describe('NotificationCenter', () => {
  const items: NotificationItem[] = [
    { id: 'a', title: '새 장면이 열렸어요', date: '2026-11-27T01:00:00Z' },
    { id: 'b', title: '연속 등교 7일', date: '2026-11-26T01:00:00Z', read: true },
  ];
  it('읽지 않은 수', () => expect(unreadCount(items)).toBe(1));
  it('종 버튼 이름과 배지에 수가 들어간다, 0 이면 「알림」만', () => {
    const out = html(h(NotificationCenter, { items }));
    expect(out).toContain('aria-label="알림, 읽지 않은 알림 1개"');
    expect(out).toContain('aria-label="읽지 않은 알림 1개"');
    const none = html(h(NotificationCenter, { items: [] }));
    expect(none).toContain('aria-label="알림"');
    expect(none).not.toContain('읽지 않은');
    expect(ja(h(NotificationCenter, { items }))).toContain('aria-label="通知、未読1件"');
  });
});
