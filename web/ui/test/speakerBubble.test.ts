// SpeakerBubble — 내 말풍선(side="me")은 좌우를 뒤집고, 빼면 지금 그림 그대로
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { SpeakerBubble } from '../src/learning/SpeakerBubble.tsx';

const base = { name: '켄타', avatarText: '健', line: '{宿題|しゅくだい}やった？', pron: '[슈쿠다이 얏타?]', meaning: '숙제 했어?', revealable: false };
const html = (p: Record<string, unknown>) => renderToStaticMarkup(h(SpeakerBubble, { ...base, ...p } as never));

describe('side — 상대(other, 기본) · 나(me)', () => {
  it('side="other" 는 side 를 뺀 것과 글자 하나까지 같다', () => {
    expect(html({ side: 'other' })).toBe(html({}));
  });
  it('기본은 얼굴이 왼쪽, 꼬리가 왼쪽 위, 바탕은 surface', () => {
    const out = html({});
    expect(out).not.toContain('flex-row-reverse');
    expect(out).toContain('bg-surface ');
    expect(out).toContain('rounded-tl-(--speaker-bubble-tail-radius)');
  });
  it('me 는 얼굴이 오른쪽, 이름 줄 오른쪽 정렬, 꼬리가 오른쪽 위, 바탕은 accentSoft', () => {
    const out = html({ side: 'me' });
    expect(out).toContain('flex min-w-0 items-start gap-3 flex-row-reverse');
    expect(out).toContain('justify-end');
    expect(out).toContain('bg-accent-soft');
    expect(out).not.toContain('bg-surface ');
    expect(out).toContain('rounded-tr-(--speaker-bubble-tail-radius)');
    expect(out).not.toContain('rounded-tl-(--speaker-bubble-tail-radius)');
  });
});

describe('identity — show(기본) · continued(이어 말함) · hidden(이름 · 얼굴 없음)', () => {
  const avatar = 'size-(--speaker-bubble-avatar)!';
  const nameLine = '<span class="min-w-0 truncate">켄타';
  it('identity="show" 는 identity 를 뺀 것과 글자 하나까지 같다 (side 둘 다)', () => {
    expect(html({ identity: 'show' })).toBe(html({}));
    expect(html({ identity: 'show', side: 'me' })).toBe(html({ side: 'me' }));
  });
  it('hidden — 얼굴 · 이름 줄 없음, 읽어 주는 이름과 꼬리는 그대로', () => {
    const out = html({ identity: 'hidden', side: 'me' });
    expect(out).not.toContain(avatar);
    expect(out).not.toContain(nameLine);
    expect(out).toContain('aria-label="켄타의 대사"');
    expect(out).toContain('rounded-tr-(--speaker-bubble-tail-radius)');
  });
  it('continued — 얼굴 자리는 같은 크기 빈 칸(줄 맞춤), 이름 줄 · 꼬리 없음, 읽어 주는 이름은 그대로', () => {
    const out = html({ identity: 'continued' });
    expect(out).not.toContain(avatar);
    expect(out).toMatch(/<span aria-hidden="true" class="[^"]*size-\(--speaker-bubble-avatar\)[^!"]*"><\/span>/);
    expect(out).not.toContain(nameLine);
    expect(out).not.toContain('tail-radius');
    expect(out).toContain('aria-label="켄타의 대사"');
  });
});
