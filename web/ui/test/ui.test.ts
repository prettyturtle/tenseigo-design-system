import { tokens } from '@tenseigo/design-tokens';
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { hanamaru, maru, check } from '../src/learning/Stamp.tsx';
import { parseRuby } from '../src/learning/RubyText.tsx';
import { toast, toastStore } from '../src/feedback/Toast.tsx';
import { cn } from '../src/lib/cn.ts';
import type { ComponentContract } from '../src/lib/contract.ts';
import { unsupportedKeywords, validate } from './jsonSchema.ts';

const src = new URL('../src/', import.meta.url).pathname;

describe('cn', () => {
  it('거짓 값을 빼고 잇는다', () => expect(cn('a', false, undefined, 'b', 0, null)).toBe('a b'));
});

describe('parseRuby — {글자|읽기} 표기', () => {
  it('낱말 단위로 나눈다', () => {
    expect(parseRuby('{今日|きょう}もお{疲|つか}れ。')).toEqual([
      { text: '今日', reading: 'きょう' },
      { text: 'もお' },
      { text: '疲', reading: 'つか' },
      { text: 'れ。' },
    ]);
  });
  it('표기가 없으면 통째로 한 조각', () => expect(parseRuby('です')).toEqual([{ text: 'です' }]));
  it('빈 문자열은 빈 배열', () => expect(parseRuby('')).toEqual([]));
});

describe('toast — 전역 저장소', () => {
  it('쌓고, 같은 id 는 바꾸고, 닫는다', () => {
    toast.dismiss();
    const a = toast('저장했어요');
    toast.success('복사했어요', { id: 'copy' });
    toast.success('다시 복사했어요', { id: 'copy' });
    expect(toastStore.getSnapshot().map((t) => t.message)).toEqual(['저장했어요', '다시 복사했어요']);
    toast.dismiss(a);
    expect(toastStore.getSnapshot()).toHaveLength(1);
    toast.dismiss();
    expect(toastStore.getSnapshot()).toHaveLength(0);
  });
});

describe('Stamp 정의', () => {
  it('기본 세 개는 획과 이름이 있다', () => {
    for (const s of [maru, check, hanamaru]) {
      expect(s.label.length).toBeGreaterThan(0);
      expect(s.strokes.length).toBeGreaterThan(0);
      for (const k of s.strokes) expect(k.d).toMatch(/^M[\d.]+ [\d.]+/);
    }
    expect(hanamaru.strokes).toHaveLength(2);
  });
});

describe('컴포넌트 계약 (*.contract.json)', async () => {
  const schema = JSON.parse(await readFile(new URL('../contract.schema.json', import.meta.url), 'utf8'));
  const files: string[] = [];
  for (const dir of await readdir(src, { withFileTypes: true })) {
    if (!dir.isDirectory()) continue;
    for (const f of await readdir(join(src, dir.name))) if (f.endsWith('.contract.json')) files.push(join(dir.name, f));
  }
  const known = Object.keys(tokens);
  const exists = (path: string) => known.some((k) => k === path || k.startsWith(`${path}.`));

  it('스키마는 검사기가 아는 키워드만 쓴다', () => expect(unsupportedKeywords(schema)).toEqual([]));
  it('계약 파일이 하나 이상 있다', () => expect(files.length).toBeGreaterThan(0));
  it('스키마가 웹 전용 타입·빠진 필드를 잡는다', () => {
    const bad = { ...JSON.parse(JSON.stringify(sample)), props: [{ name: 'className', type: 'string', description: 'x' }, { name: 'children', type: 'ReactNode', description: 'x' }] };
    delete bad.a11y;
    const errs = validate(schema, bad);
    expect(errs.some((e) => e.includes('ReactNode'))).toBe(true);
    expect(errs.some((e) => e.includes('a11y'))).toBe(true);
    expect(validate(schema, { ...sample, a11y: { ...sample.a11y, minTouch: 30 } }).some((e) => e.includes('minTouch'))).toBe(true);
  });
  for (const f of files) {
    it(`${f}: 스키마 통과, 같은 이름의 부품, 실제 토큰`, async () => {
      const c = JSON.parse(await readFile(join(src, f), 'utf8')) as ComponentContract;
      expect(validate(schema, c), '스키마 위반').toEqual([]);
      const [category, file] = f.split('/') as [string, string];
      expect(c.name).toBe(file.replace('.contract.json', ''));
      expect(c.category).toBe(category);
      expect(await readFile(join(src, category, `${c.name}.tsx`), 'utf8')).toMatch(new RegExp(`export function ${c.name}\\b`));
      const missing = [...c.tokens, ...c.states.flatMap((s) => s.tokens ?? []), ...c.motion.flatMap((m) => m.tokens), ...c.haptics.map((h) => h.token)].filter((t) => !exists(t));
      expect(missing, '토큰 목록에 없는 이름').toEqual([]);
      // JSON 문자열을 손으로 이어 붙이다 두 메모가 한 항목이 된 흔적
      expect((c.a11y.notes ?? []).filter((n) => n.includes('", "')), '두 메모가 한 항목에 붙음').toEqual([]);
    });
  }
});

const sample: ComponentContract = {
  name: 'Sample',
  category: 'actions',
  summary: '스키마 음성 검사용 최소 계약입니다.',
  anatomy: [{ name: 'container', description: '바탕' }],
  props: [],
  states: [{ id: 'default', name: '기본', description: '기본' }],
  tokens: ['color.surface'],
  motion: [],
  haptics: [],
  a11y: { role: 'button', label: '이름', keyboard: [], minTouch: 44, largeText: '늘어난다' },
  platform: { web: 'button', swiftui: 'Button + ButtonStyle', compose: 'Surface(onClick)' },
};
