// 중복 정리(2026-11-27) — 학습·도장·마케팅 부품이 공유 부품(Progress · RollingNumber · Button · Avatar · Badge · Brand)으로 그린다
import { createElement as h, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { CharacterCard } from '../src/learning/CharacterCard.tsx';
import { Flashcard } from '../src/learning/Flashcard.tsx';
import { WordEntry } from '../src/learning/WordEntry.tsx';
import { LevelUp } from '../src/learning/LevelUp.tsx';
import { MatchPairs } from '../src/learning/MatchPairs.tsx';
import { SpeakerBubble } from '../src/learning/SpeakerBubble.tsx';
import { StickerSlot } from '../src/learning/StickerBook.tsx';
import { Brand } from '../src/marketing/Brand.tsx';
import { SiteHeader } from '../src/marketing/SiteHeader.tsx';
import { Testimonial } from '../src/marketing/Testimonial.tsx';
import { StampRally } from '../src/stamps/StampRally.tsx';
import { maru } from '../src/learning/Stamp.tsx';

const html = (node: ReactNode) => renderToStaticMarkup(node as never);
const noop = () => {};
const AVATAR_RING = 'shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-accent-strong)_20%,transparent)]';

describe('StampRally — 진행 막대는 Progress (바탕 surface-2)', () => {
  const out = html(h(StampRally, { title: '봄 랠리', slots: [{ stamp: maru, label: '벚꽃', collected: true }, { stamp: maru, label: '바다', collected: false }] }));
  it('막대 바탕이 accent-soft 가 아니라 surface-2', () => {
    const bar = /<div role="progressbar"[^>]*>/.exec(out)?.[0] ?? '';
    expect(bar).toContain('bg-surface-2');
    expect(bar).toContain('aria-valuenow="1"');
    expect(out).not.toContain('bg-accent-soft');
  });
  it('보이는 「1 / 2」 는 그대로', () => expect(out).toContain('1 / 2'));
});

describe('LevelUp — 숫자는 RollingNumber 띠로 굴러간다', () => {
  const out = html(h(LevelUp, { level: 5 }));
  it('자리마다 숫자 띠(0–9)가 있고 글자 크기는 text-display', () => {
    expect(out).toContain('inline-block h-[1lh] overflow-hidden');
    expect(out).toContain('text-display');
  });
});

describe('Flashcard — 아래 세 버튼은 Button', () => {
  const out = html(h(Flashcard, { word: '{先輩|せんぱい}', meaning: '선배', flipped: false, onFlippedChange: noop, onAnswer: noop }));
  it('다시 = secondary · 뒤집기 = ghost(aria-pressed) · 알아요 = primary', () => {
    expect(out).toContain('bg-(--button-secondary-bg)');
    expect(out).toMatch(/<button[^>]*aria-pressed="false"[^>]*text-\(--button-ghost-fg\)/);
    expect(out).toContain('bg-(--button-primary-bg)');
  });
});

describe('얼굴 동그라미는 Avatar', () => {
  it('SpeakerBubble — 크기는 말풍선 얼굴 토큰, 읽지 않음', () => {
    const out = html(h(SpeakerBubble, { name: '다나카 선생님', avatarText: '田', line: 'はい' }));
    expect(out).toContain('size-(--speaker-bubble-avatar)!');
    expect(out).toContain(AVATAR_RING);
    expect(out).toContain('>田<');
  });
  it('Testimonial — 한 글자 얼굴', () => {
    const out = html(h(Testimonial, { quote: '좋아요', name: '민지', avatar: '민' }));
    expect(out).toContain(AVATAR_RING);
    expect(out).toContain('>민<');
  });
});

describe('새 표시는 Badge', () => {
  it('CharacterCard 「새」 — Badge accent', () => {
    const out = html(h(CharacterCard, { name: '하루', image: '/h.png', unlocked: true, isNew: true }));
    expect(out).toMatch(/class="inline-flex[^"]*min-h-5[^"]*bg-accent-strong text-on-accent absolute top-2 left-2">NEW</);
  });
  it('StickerSlot 점 — Badge dot', () => {
    const out = html(h(StickerSlot, { name: '첫 반말', art: '/s.png', earned: true, isNew: true }));
    expect(out).toContain('inline-block size-2 shrink-0 rounded-full bg-accent-strong');
  });
});

describe('로고는 Brand 하나', () => {
  it('wordmark="responsive" — 좁은 칸에서는 이름을 숨긴다 (SiteHeader 의 예전 모양)', () => {
    const out = html(h(Brand, { wordmark: 'responsive' }));
    expect(out).toContain('<span class="hidden @sm:inline">Tenseigo</span>');
  });
  it('SiteHeader 는 Brand 를 그린다 (로고 칸 · 이름)', () => {
    const out = html(h(SiteHeader, { nav: [], mark: 'A', brand: 'Acme' }));
    expect(out).toContain('<span class="hidden @sm:inline">Acme</span>');
    expect(out).toContain('>A<span class="absolute right-(--brand-dot-offset)');
  });
  it('BrandMark 는 시안 C 모양 — primary 칸 · 오른쪽 아래 accent 점, 크기는 brand 토큰', () => {
    const md = html(h(Brand, {}));
    expect(md).toMatch(/<span aria-hidden="true" class="[^"]*rounded-sm bg-primary font-jp font-bold text-on-primary size-\(--brand-mark-md\) text-label">転<span class="absolute right-\(--brand-dot-offset\) bottom-\(--brand-dot-offset\) size-\(--brand-dot\) rounded-full bg-accent"><\/span><\/span>/);
    expect(html(h(Brand, { size: 'sm' }))).toContain('size-(--brand-mark-sm) text-caption');
  });
});

describe('MatchPairs — 결과는 앱 공용 알림 영역으로 읽는다', () => {
  it('부품 안 aria-live 영역이 없다', () => {
    const out = html(h(MatchPairs, { pairs: [{ id: 'a', word: 'ねこ', meaning: '고양이' }] }));
    expect(out).not.toContain('aria-live');
  });
});

describe('SpeakerBubble progress — 대사의 노래방 강조로 넘긴다', () => {
  const spoken = (out: string) => (out.match(/data-spoken=""/g) ?? []).length;
  it('ja · sound 두 모양 모두 말한 글자만 강조', () => {
    expect(spoken(html(h(SpeakerBubble, { name: '사쿠라', line: 'こんにちは', progress: 0.4, revealable: false })))).toBe(2);
    expect(spoken(html(h(SpeakerBubble, { name: '사쿠라', line: 'こんにちは', pron: '곤니치와', emphasis: 'sound', progress: 1, revealable: false })))).toBe(5);
  });
  it('안 주면 강조 없음 (예전 그대로)', () => expect(html(h(SpeakerBubble, { name: '사쿠라', line: 'こんにちは' }))).not.toContain('data-spoken'));
});

describe('SpeakerBubble plain · quote — 일반 채팅 글과 답장 인용', () => {
  it('plain — 후리가나 표기를 풀지 않고 글 그대로 (본문 크기 · 줄바꿈 유지)', () => {
    const out = html(h(SpeakerBubble, { name: '민지', line: '{a|b} 그대로\n둘째 줄', plain: true, revealable: false }));
    expect(out).toContain('text-body whitespace-pre-wrap wrap-break-word');
    expect(out).toContain('{a|b} 그대로\n둘째 줄');
    expect(out).not.toContain('text-ja-line');
  });
  it('plain 이면 emphasis="sound" 는 무시하고 발음 · 뜻은 그대로', () => {
    const out = html(h(SpeakerBubble, { name: '민지', line: '안녕', pron: '[안녕]', meaning: '인사', emphasis: 'sound', plain: true, revealable: false }));
    expect(out).not.toContain('text-headline font-semibold text-pron');
    expect(out).toContain('[안녕]');
    expect(out).toContain('인사');
  });
  it('quote — 대사 칸 안 맨 위에 그린다', () => {
    const out = html(h(SpeakerBubble, { name: '민지', line: 'はい', revealable: false, quote: h('blockquote', { id: 'q' }, '앞 말') }));
    expect(out).toMatch(/<div id="[^"]+" class="min-w-0[^"]*"><blockquote id="q">앞 말<\/blockquote>/);
  });
});

describe('CharacterCard silhouette — 풀린 칸을 실루엣 모양으로 (누를 수 있음)', () => {
  const out = html(h(CharacterCard, { name: '하루', image: '/h.png', unlocked: true, silhouette: true, onPress: noop }));
  it('실루엣 층이 보이고 그림은 숨는다', () => {
    expect(out).toMatch(/<span class="absolute inset-0 bg-text-subtle transition-opacity duration-slow ease-standard" style="mask-image/);
    expect(out).toMatch(/<img[^>]*class="[^"]*invisible/);
  });
  it('잠김 표시(자물쇠 · ？？？ · aria-disabled)는 없고 이름을 읽는다', () => {
    expect(out).not.toContain('aria-disabled');
    expect(out).not.toContain('lucide-lock');
    expect(out).toContain('aria-label="하루"');
    expect(out).toMatch(/class="min-w-0 self-center \[grid-area:1\/1\] invisible"/);
  });
  it('기본은 예전 그대로 — 풀린 칸은 그림, 실루엣 층은 투명', () => {
    const plain = html(h(CharacterCard, { name: '하루', image: '/h.png', unlocked: true }));
    expect(plain).toMatch(/bg-text-subtle transition-opacity duration-slow ease-standard opacity-0"/);
    expect(plain).not.toMatch(/<img[^>]*invisible/);
  });
});

describe('WordEntry — 부모가 재생 · 새 표시 · 발음 줄 · 덧붙는 줄 (배운 말 목록)', () => {
  const base = { word: '{今日|きょう}', meaning: '오늘' };
  it('onPlayingChange 만 주면 src 없이 듣기 버튼 (재생은 부모가 — playing 을 그린다)', () => {
    expect(html(h(WordEntry, { ...base, onPlayingChange: noop }))).toContain('aria-label="今日 듣기"');
    const out = html(h(WordEntry, { ...base, playing: 'normal', onPlayingChange: noop }));
    expect(out).toContain('aria-pressed="true"');
  });
  it('badge 는 뒤 칸 맨 앞', () => {
    const out = html(h(WordEntry, { ...base, pos: '명사', badge: h('b', { id: 'new' }, '새 어휘') }));
    expect(out.indexOf('id="new"')).toBeGreaterThan(-1);
    expect(out.indexOf('id="new"')).toBeLessThan(out.indexOf('명사'));
  });
  it('pron 은 글자 아래 발음 줄', () => expect(html(h(WordEntry, { ...base, pron: '[쿄-]' }))).toContain('[쿄-]'));
  it('footer 는 설명 칸에서 처음 만난 장면 아래', () => {
    const out = html(h(WordEntry, { ...base, firstScene: '입학식', footer: h('span', { id: 'tip' }, '팁') }));
    expect(out.indexOf('입학식')).toBeLessThan(out.indexOf('id="tip"'));
    expect(out).toMatch(/<span class="mt-1 block text-caption text-text-muted">.*id="tip"/);
  });
});
