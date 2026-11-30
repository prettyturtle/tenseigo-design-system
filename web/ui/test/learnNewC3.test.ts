// 새 학습 부품(C3) — StrokeTrace · PitchAccent · KanaKeypad · MatchPairs · CharacterReaction 의 순수 함수와 서버 그림
import { createElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { CharacterReaction } from '../src/learning/CharacterReaction.tsx';
import { applyMark, KanaKeypad, markKana } from '../src/learning/KanaKeypad.tsx';
import { MatchPairs, shuffleBySeed } from '../src/learning/MatchPairs.tsx';
import { PitchAccent, pitchLevels, splitMora } from '../src/learning/PitchAccent.tsx';
import { pathStart, resample, scoreStroke, StrokeTrace, type Point } from '../src/learning/StrokeTrace.tsx';

const html = (node: ReactNode) => renderToStaticMarkup(node as never);
const line = (a: Point, b: Point, n = 10): Point[] => Array.from({ length: n + 1 }, (_, i) => [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n]);

describe('StrokeTrace 채점', () => {
  const expected = line([20, 50], [80, 50]);
  it('resample — 길이 기준으로 고르게 n 점', () => {
    const r = resample([[0, 0], [10, 0]], 5);
    expect(r).toHaveLength(5);
    expect(r[2]).toEqual([5, 0]);
    expect(resample([[3, 3]], 4)).toEqual([[3, 3], [3, 3], [3, 3], [3, 3]]);
  });
  it('같은 자리·같은 방향이면 통과', () => {
    const s = scoreStroke(line([22, 53], [78, 48]), expected, { box: 100 });
    expect(s.ok).toBe(true);
    expect(s.reason).toBe('ok');
  });
  it('거꾸로 그으면 방향 오류', () => {
    expect(scoreStroke(line([80, 50], [20, 50]), expected, { box: 100 }).reason).toBe('direction');
  });
  it('다른 자리면 자리 오류', () => {
    expect(scoreStroke(line([20, 90], [80, 90]), expected, { box: 100 }).reason).toBe('position');
  });
  it('너무 짧으면 짧음', () => {
    expect(scoreStroke([[20, 50], [24, 50]], expected, { box: 100 }).reason).toBe('short');
    expect(scoreStroke([], expected, { box: 100 }).reason).toBe('short');
  });
  it('허용 범위(tolerance)를 넓히면 통과', () => {
    expect(scoreStroke(line([20, 70], [80, 70]), expected, { box: 100 }).ok).toBe(false);
    expect(scoreStroke(line([20, 70], [80, 70]), expected, { box: 100, tolerance: 0.3 }).ok).toBe(true);
  });
  it('pathStart — 첫 M 의 점', () => {
    expect(pathStart('M54.5,20c-3 4 -9 10 -16 14')).toEqual([54.5, 20]);
    expect(pathStart('m 10 20 l 5 5')).toEqual([10, 20]);
    expect(pathStart('L 1 2')).toBeNull();
  });
  it('서버 그림 — 획 수만큼 흐린 본보기, 읽어 주는 이름', () => {
    const out = html(createElement(StrokeTrace, { char: 'く', strokes: ['M70 15 L30 50 L70 85'], box: 100 }));
    expect(out).toContain('lang="ja"');
    expect(out).toContain('く');
    expect(out).toContain('d="M70 15 L30 50 L70 85"');
  });
});

describe('PitchAccent', () => {
  it('splitMora — 작은 ゃゅょ·ぁ 는 앞 박에 붙고 っ·ん·ー 는 한 박', () => {
    expect(splitMora('きょう')).toEqual(['きょ', 'う']);
    expect(splitMora('がっこう')).toEqual(['が', 'っ', 'こ', 'う']);
    expect(splitMora('コーヒー')).toEqual(['コ', 'ー', 'ヒ', 'ー']);
    expect(splitMora('ティッシュ')).toEqual(['ティ', 'ッ', 'シュ']);
    expect(splitMora('しんぶん')).toEqual(['し', 'ん', 'ぶ', 'ん']);
  });
  it('pitchLevels — 0 평판 · 1 머리 높음 · n 가운데 · 끝', () => {
    expect(pitchLevels(3, 0)).toEqual(['L', 'H', 'H']);
    expect(pitchLevels(3, 1)).toEqual(['H', 'L', 'L']);
    expect(pitchLevels(4, 2)).toEqual(['L', 'H', 'L', 'L']);
    expect(pitchLevels(3, 3)).toEqual(['L', 'H', 'H']);
    expect(pitchLevels(1, 0)).toEqual(['L']);
    expect(pitchLevels(1, 1)).toEqual(['H']);
  });
  it('범위 밖 악센트 번호는 평판으로', () => {
    expect(pitchLevels(3, 7)).toEqual(['L', 'H', 'H']);
    expect(pitchLevels(3, -1)).toEqual(['L', 'H', 'H']);
  });
  it('서버 그림 — 읽어 주는 글에 높낮이, 내림 표시는 n 번째 박 뒤', () => {
    const out = html(createElement(PitchAccent, { kana: 'はし', accent: 1 }));
    expect(out).toContain('높낮이: 높고 낮고');
    expect(out.match(/data-downstep/g)).toHaveLength(1);
    expect(html(createElement(PitchAccent, { kana: 'はし', accent: 0 }))).not.toContain('data-downstep');
    // 끝 높음(odaka) — 평판과 같은 높낮이지만 마지막 박 뒤에 내림 표시
    expect(html(createElement(PitchAccent, { kana: 'はし', accent: 2 })).match(/data-downstep/g)).toHaveLength(1);
  });
  it('H/L 배열을 직접 줄 수 있다', () => {
    expect(html(createElement(PitchAccent, { kana: 'あめ', levels: ['L', 'H'] }))).toContain('높낮이: 낮고 높고');
  });
});

describe('KanaKeypad', () => {
  it('markKana — 탁음 · 반탁음 · 작은 글자, 다시 누르면 되돌림', () => {
    expect(markKana('か', 'dakuten')).toBe('が');
    expect(markKana('が', 'dakuten')).toBe('か');
    expect(markKana('う', 'dakuten')).toBe('ゔ');
    expect(markKana('は', 'handakuten')).toBe('ぱ');
    expect(markKana('ば', 'handakuten')).toBe('ぱ');
    expect(markKana('ぱ', 'handakuten')).toBe('は');
    expect(markKana('つ', 'small')).toBe('っ');
    expect(markKana('ゃ', 'small')).toBe('や');
    expect(markKana('ハ', 'handakuten')).toBe('パ');
    expect(markKana('ツ', 'small')).toBe('ッ');
    expect(markKana('な', 'dakuten')).toBeNull();
    expect(markKana('か', 'small')).toBeNull();
  });
  it('applyMark — 마지막 글자에만', () => {
    expect(applyMark('はは', 'handakuten')).toBe('はぱ');
    expect(applyMark('', 'dakuten')).toBeNull();
    expect(applyMark('ん', 'dakuten')).toBeNull();
  });
  it('서버 그림 — 격자 하나, 탭 멈춤 하나(나머지 tabIndex -1)', () => {
    const out = html(createElement(KanaKeypad, { defaultValue: '' }));
    expect(out).toContain('role="grid"');
    expect(out.match(/role="row"/g)!.length).toBeGreaterThanOrEqual(11);
    // 탭 멈춤 — 가나 종류(고른 칸 하나) + 격자 하나. 지우기 버튼은 보통 버튼이라 tabindex 를 쓰지 않는다
    expect(out.match(/tabindex="0"/g)).toHaveLength(2);
  });
  it('가타카나로 그리면 カ', () => {
    const out = html(createElement(KanaKeypad, { defaultScript: 'katakana' }));
    expect(out).toContain('>カ<');
    expect(out).not.toContain('>か<');
  });
});

describe('MatchPairs', () => {
  it('shuffleBySeed — 같은 씨앗이면 같은 순서, 원본은 그대로', () => {
    const a = [1, 2, 3, 4, 5, 6];
    const s1 = shuffleBySeed(a, 7);
    expect(shuffleBySeed(a, 7)).toEqual(s1);
    expect([...s1].sort()).toEqual(a);
    expect(a).toEqual([1, 2, 3, 4, 5, 6]);
    expect(shuffleBySeed(a, 8)).not.toEqual(s1);
  });
  it('서버 그림 — 두 줄의 선택지, 맞힌 짝은 정답 칠', () => {
    const pairs = [
      { id: 'neko', word: 'ねこ', meaning: '고양이' },
      { id: 'inu', word: 'いぬ', meaning: '개' },
    ];
    const out = html(createElement(MatchPairs, { pairs, defaultMatched: ['inu'] }));
    expect(out.match(/<button/g)).toHaveLength(4);
    expect(out.match(/aria-disabled="true"/g)).toHaveLength(2);
    expect(out).toContain('고양이');
  });
});

describe('CharacterReaction', () => {
  const art = { idle: createElement('i', null, 'idle-art'), happy: createElement('i', null, 'happy-art') };
  it('지금 상태의 그림만, 그림이 없는 상태는 기본 그림', () => {
    expect(html(createElement(CharacterReaction, { state: 'happy', art }))).toContain('happy-art');
    const out = html(createElement(CharacterReaction, { state: 'worried', art }));
    expect(out).toContain('idle-art');
    expect(out).not.toContain('happy-art');
  });
  it('label 이 없으면 꾸밈(aria-hidden), 있으면 그림 이름', () => {
    expect(html(createElement(CharacterReaction, { state: 'idle', art }))).toContain('aria-hidden="true"');
    const out = html(createElement(CharacterReaction, { state: 'idle', art, label: '하루, 기뻐요' }));
    expect(out).toContain('role="img"');
    expect(out).toContain('aria-label="하루, 기뻐요"');
  });
});
