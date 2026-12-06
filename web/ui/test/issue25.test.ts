// 개선 요청 #25 — review={false} 면 받아쓰기 검수(점수 배지 · 들린 말)를 빼고 재생만 하는 플레이어가 된다
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { AudioClipPlayer, type AudioClipPlayerProps } from '../src/backoffice/AudioClipPlayer.tsx';

const html = (p: AudioClipPlayerProps) => renderToStaticMarkup(h(AudioClipPlayer, p));
const base = { label: '요청 12 음성', src: '/a.mp3', peaks: [0.2, 0.8, 0.5], duration: 2.6, review: false };
// 검수를 다 줘도 review={false} 가 이긴다
const scored = { ...base, score: 0.71, threshold: 0.9, expected: '頑張ってね！応援してる。', transcript: '頑張ってね！おうえんしてる。' };
// 점수 · 기준 · 들린 말에서만 나오는 글과 모양
const REVIEW_MARKS = ['일치', '점수 없음', '인식 통과', '인식 미달', '음성 인식 유사도', '기준', '들린 말', 'おうえん', '<mark', 'w-23', 'bg-success-soft'];
const noReview = (out: string) => {
  for (const m of REVIEW_MARKS) expect(out, m).not.toContain(m);
};
// 보통 모양의 아래 줄(검수 · 목소리 · 다시 생성)
const SECOND_ROW = 'flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2';
const PLAIN_ROW = 'flex min-w-0 items-center justify-end gap-3';

describe('#25 review={false} — 검수 없이 재생만', () => {
  it('보통 · 한 줄 모두 점수 배지와 들린 말이 없다 (점수를 줘도)', () => {
    for (const compact of [false, true]) {
      noReview(html({ ...base, compact }));
      noReview(html({ ...scored, compact }));
    }
  });

  it('재생 버튼 · 파형 · 시간은 그대로', () => {
    const out = html(scored);
    expect(out).toContain('aria-label="요청 12 음성 재생"');
    expect(out).toContain('role="slider"');
    expect(out).toContain('0:00.0 / 0:02.6');
  });

  it('보탤 것이 없으면 아래 줄을 그리지 않는다', () => {
    const out = html(scored);
    expect(out).not.toContain(SECOND_ROW);
    expect(out).not.toContain(PLAIN_ROW);
    // 바깥 칸과 그 안의 위 줄 하나뿐 (나머지는 audio)
    expect(out.match(/class="flex min-w-0 /g)).toHaveLength(2);
  });

  it('목소리 · 다시 생성은 그대로 보인다 — 보통', () => {
    const out = html({ ...scored, voice: 'ElevenLabs · 미오', onRegenerate: () => {} });
    expect(out).toContain(PLAIN_ROW);
    expect(out).toContain('title="ElevenLabs · 미오"');
    expect(out).toContain('다시 생성');
    noReview(out);
    expect(html({ ...base, voice: '미오' })).toContain('title="미오"');
    expect(html({ ...base, onRegenerate: () => {} })).toContain(PLAIN_ROW);
  });

  it('다시 생성 · 재생 속도는 그대로 보인다 — 한 줄', () => {
    const out = html({ ...scored, compact: true, onRegenerate: () => {}, rates: [0.75, 1, 1.5] });
    expect(out).toContain('aria-label="다시 생성"');
    expect(out).toContain('<span class="sr-only">재생 속도, </span>');
    noReview(out);
  });

  it('생성 중 — 보이는 글 없이 화면 읽기에만 「생성 중…」, 다시 생성은 로딩', () => {
    for (const compact of [false, true]) {
      const out = html({ ...scored, compact, status: 'generating', onRegenerate: () => {} });
      expect(out).toContain('<span class="sr-only">생성 중…</span>');
      noReview(out);
    }
    expect(html({ ...base, status: 'generating' })).not.toContain(PLAIN_ROW);
  });

  it('실패 · 아직 없음 — 파형 칸의 안내는 그대로', () => {
    expect(html({ label: '실패', status: 'failed', error: '시간 초과', review: false })).toContain('시간 초과');
    const missing = html({ label: '없음', status: 'missing', review: false, onRegenerate: () => {} });
    expect(missing).toContain('음성이 아직 없어요');
    expect(missing).toContain('음성 생성');
    noReview(missing);
  });

  it('위 줄이 모자라면 속도 버튼이 다음 줄 오른쪽으로 내려간다 (파형이 0 으로 줄거나 칸 밖으로 넘치지 않게)', () => {
    const out = html({ ...base, rates: [0.75, 1, 1.5] });
    expect(out).toContain('class="flex min-w-0 flex-wrap items-center justify-end gap-3 gap-y-2"');
    // 파형이 flex-basis 0 이라 최소 폭이 없으면 줄을 바꾸지 않고 파형만 0 까지 준다
    expect(out).toMatch(/role="slider"[^>]*class="relative min-w-24 flex-1/);
    expect(html({ ...base, compact: true })).not.toContain('min-w-24');
  });

  it('review 를 true 로 주면 주지 않은 것과 같다', () => {
    const p = { label: '대사', src: '/a.mp3', duration: 2, score: 0.9, transcript: 'あ', voice: '미오' };
    expect(html({ ...p, review: true })).toBe(html(p));
    expect(html({ ...p, review: true, compact: true })).toBe(html({ ...p, compact: true }));
  });
});
