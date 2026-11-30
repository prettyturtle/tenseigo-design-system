// 로마자 → 가나 (공유) — 학습 앱의 직접 쓰기와 TextField variant="ja" 의 romaji 가 같은 함수를 쓴다
import { describe, expect, it } from 'vitest';
import { finishRomaji, isComposingJa, romajiToKana, toKatakana } from '../src/lib/romaji.ts';

const type = (keys: string, opts?: { katakana?: boolean }) => [...keys].reduce((v, k) => romajiToKana(v + k, opts), '');

describe('romajiToKana — 히라가나', () => {
  it('기본 · 헵번식 · 훈령식', () => {
    expect(romajiToKana('umaretayo')).toBe('うまれたよ');
    expect(romajiToKana('shitsureishimasu')).toBe('しつれいします');
    expect(romajiToKana('situreisimasu')).toBe('しつれいします');
  });
  it('같은 자음 두 번 → っ, tch → っち', () => {
    expect(romajiToKana('chotto')).toBe('ちょっと');
    expect(romajiToKana('kippu')).toBe('きっぷ');
    expect(romajiToKana('matcha')).toBe('まっちゃ');
  });
  it('ん — nn · n\' · 자음 앞 n, 끝 n 은 기다린다', () => {
    expect(romajiToKana('sanpo')).toBe('さんぽ');
    expect(romajiToKana("kin'ei")).toBe('きんえい');
    expect(romajiToKana('konnichiha')).toBe('こんにちは');
    expect(romajiToKana('kon')).toBe('こn');
    expect(finishRomaji('kon')).toBe('こん');
    expect(type('minna')).toBe('みんな');
  });
  it('작은 글자 — xa · la · xtsu · xya · xka · xwa, 요음', () => {
    expect(romajiToKana('xa')).toBe('ぁ');
    expect(romajiToKana('li')).toBe('ぃ');
    expect(romajiToKana('xtsu')).toBe('っ');
    expect(romajiToKana('ltu')).toBe('っ');
    expect(romajiToKana('xyo')).toBe('ょ');
    expect(romajiToKana('xka')).toBe('ゕ');
    expect(romajiToKana('xwa')).toBe('ゎ');
    expect(romajiToKana('kyaku')).toBe('きゃく');
    expect(romajiToKana('ja')).toBe('じゃ');
  });
  it('외래어 소리 — ti · di 는 ち · ぢ, thi · dhi · fa · we', () => {
    expect(romajiToKana('thi')).toBe('てぃ');
    expect(romajiToKana('dhi')).toBe('でぃ');
    expect(romajiToKana('fa')).toBe('ふぁ');
    expect(romajiToKana('we')).toBe('うぇ');
  });
  it('장음 - → ー, 문장 부호, 이미 있는 가나·한자는 그대로', () => {
    expect(romajiToKana('ra-men.')).toBe('らーめん。');
    expect(romajiToKana('生まれtayo')).toBe('生まれたよ');
  });
});

describe('romajiToKana — 가타카나 모드', () => {
  it('로마자에서 나온 글자만 가타카나로', () => {
    expect(romajiToKana('ko-hi-', { katakana: true })).toBe('コーヒー');
    expect(romajiToKana('chiketto', { katakana: true })).toBe('チケット');
    expect(romajiToKana('pa-thi-', { katakana: true })).toBe('パーティー');
    expect(romajiToKana('vu', { katakana: true })).toBe('ヴ');
    expect(romajiToKana('xka', { katakana: true })).toBe('ヵ');
    expect(finishRomaji('ramen', { katakana: true })).toBe('ラメン');
  });
  it('이미 친 히라가나는 그대로 둔다', () => {
    expect(romajiToKana('あka', { katakana: true })).toBe('あカ');
  });
  it('한 글자씩 쳐도 같다', () => {
    expect(type('konnichiha', { katakana: true })).toBe('コンニチハ');
  });
});

describe('toKatakana', () => {
  it('히라가나만 바꾸고 ー · 한자 · 영문은 그대로', () => {
    expect(toKatakana('きゃっと・ゔぁー 猫 a')).toBe('キャット・ヴァー 猫 a');
  });
});

describe('isComposingJa', () => {
  it('확정되지 않은 꼬리만 본다', () => {
    expect(isComposingJa('うまれta', 'うまれ')).toBe(false);
    expect(isComposingJa('うまれた', 'うまれ')).toBe(true);
  });
});
