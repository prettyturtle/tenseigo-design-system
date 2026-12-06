// 개선 요청 #25(검수 줄 없이 재생만 — review)가 넓힌 AudioClipPlayer 는 새 속성을 안 쓰면 서버 그림이 넓히기 전과 글자 하나까지 같아야 한다.
// 스냅숏은 넓히기 전(0.9.0)에 찍어 두었다 — 바뀌면 기존 화면이 달라진 것이다
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { AudioClipPlayer, type AudioClipPlayerProps } from '../src/backoffice/AudioClipPlayer.tsx';

const html = (p: AudioClipPlayerProps) => renderToStaticMarkup(h(AudioClipPlayer, p));
const base = { label: '대사 3 음성', src: '/a.mp3', peaks: [0.2, 0.8, 0.5, 0.3], duration: 2.6 };
const regen = () => {};

describe('#25 — review 없이 그리면 전과 같다 (서버 그림)', () => {
  it('보통 · 한 줄 — 점수 없음', () => {
    expect(html(base)).toMatchSnapshot();
    expect(html({ ...base, compact: true })).toMatchSnapshot();
  });
  it('점수 통과 · 미달 · 기준 바꿈', () => {
    expect(html({ ...base, score: 0.94 })).toMatchSnapshot();
    expect(html({ ...base, score: 0.71 })).toMatchSnapshot();
    expect(html({ ...base, score: 0.9, threshold: 1 })).toMatchSnapshot();
    expect(html({ ...base, compact: true, score: 0.96 })).toMatchSnapshot();
    expect(html({ ...base, compact: true, score: 0.7 })).toMatchSnapshot();
  });
  it('들린 말 — 대본과 다름 · 같음 · 대본 없음', () => {
    expect(html({ ...base, score: 0.71, expected: '頑張ってね！応援してる。', transcript: '頑張ってね！おうえんしてる。' })).toMatchSnapshot();
    expect(html({ ...base, score: 0.94, expected: '今日も部活？', transcript: '今日も部活？' })).toMatchSnapshot();
    expect(html({ ...base, transcript: '今日も部活？' })).toMatchSnapshot();
  });
  it('목소리 · 다시 생성 · 재생 속도', () => {
    expect(html({ ...base, voice: 'ElevenLabs · 미오', onRegenerate: regen })).toMatchSnapshot();
    expect(html({ ...base, score: 0.8, voice: '미오', onRegenerate: regen, rates: [0.75, 1, 1.5] })).toMatchSnapshot();
    expect(html({ ...base, compact: true, voice: '미오', onRegenerate: regen, rates: [0.75, 1, 1.5] })).toMatchSnapshot();
  });
  it('상태 — 생성 중 · 실패 · 아직 없음 (보통 · 한 줄)', () => {
    for (const compact of [false, true]) {
      expect(html({ ...base, compact, status: 'generating', score: 0.9, onRegenerate: regen })).toMatchSnapshot();
      expect(html({ label: '실패', compact, status: 'failed', error: '시간 초과', onRegenerate: regen })).toMatchSnapshot();
      expect(html({ label: '없음', compact, status: 'missing', onRegenerate: regen })).toMatchSnapshot();
      expect(html({ label: '없음', compact, status: 'missing' })).toMatchSnapshot();
    }
  });
});
