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
