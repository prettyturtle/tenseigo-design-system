// announce — 화면에 보이지 않게 읽어 주는 말 한 줄. 영역은 한 번만 만들고, 같은 말이 잇달아 오면 한 번만, 차례대로 읽힌다
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ANNOUNCE_TIMING, announce, createAnnouncer, useAnnounce, type AnnouncerHost, type Politeness } from '../src/lib/announce.ts';

function fakeHost() {
  let t = 0;
  let timers: { at: number; seq: number; fn: () => void }[] = [];
  let seq = 0;
  const regions = new Set<Politeness>();
  const spoken: { p: Politeness; text: string; at: number; alive: boolean }[] = [];
  const host: AnnouncerHost = {
    prepare(p) {
      if (regions.has(p)) return false;
      regions.add(p);
      return true;
    },
    append(p, text) {
      const e = { p, text, at: t, alive: true };
      spoken.push(e);
      return () => void (e.alive = false);
    },
    schedule(fn, ms) {
      timers.push({ at: t + ms, seq: seq++, fn });
    },
    now: () => t,
  };
  const advance = (ms: number) => {
    const end = t + ms;
    for (;;) {
      const due = timers.filter((x) => x.at <= end).sort((a, b) => a.at - b.at || a.seq - b.seq)[0];
      if (!due) break;
      timers = timers.filter((x) => x !== due);
      t = due.at;
      due.fn();
    }
    t = end;
  };
  return { host, spoken, advance, regions };
}

const { ready, gap, clearAfter, dedupeWithin } = ANNOUNCE_TIMING;

describe('createAnnouncer', () => {
  it('처음에는 영역을 만들고 잠깐 기다린 뒤 말을 붙인다 (막 생긴 영역은 읽히지 않으므로)', () => {
    const f = fakeHost();
    const a = createAnnouncer(f.host);
    a.announce('정답이에요');
    expect(f.regions.has('polite')).toBe(true);
    f.advance(ready - 1);
    expect(f.spoken).toHaveLength(0);
    f.advance(1);
    expect(f.spoken.map((s) => [s.p, s.text])).toEqual([['polite', '정답이에요']]);
  });

  it('미리 만든 영역도 막 생긴 것이면 남은 시간만큼 기다린다 (부품이 뜨자마자 말하는 경우)', () => {
    const f = fakeHost();
    const a = createAnnouncer(f.host);
    a.prepare();
    f.advance(ready / 2);
    a.announce('레벨 3');
    f.advance(ready / 2 - 1);
    expect(f.spoken).toHaveLength(0);
    f.advance(1);
    expect(f.spoken.map((s) => s.text)).toEqual(['레벨 3']);
  });

  it('영역이 이미 있으면 바로(다음 틱에) 붙인다', () => {
    const f = fakeHost();
    const a = createAnnouncer(f.host);
    a.prepare();
    f.advance(ready);
    expect([...f.regions].sort()).toEqual(['assertive', 'polite']);
    a.announce('도장을 받았어요');
    f.advance(0);
    expect(f.spoken.map((s) => s.text)).toEqual(['도장을 받았어요']);
  });

  it('같은 말이 잇달아 오면 한 번만 — 시간이 지나 다시 오면 다시 읽는다', () => {
    const f = fakeHost();
    const a = createAnnouncer(f.host);
    a.prepare();
    f.advance(ready);
    a.announce('정답이에요');
    a.announce('정답이에요');
    f.advance(dedupeWithin - 1);
    a.announce('정답이에요');
    f.advance(gap * 4);
    expect(f.spoken.map((s) => s.text)).toEqual(['정답이에요']);
    f.advance(dedupeWithin);
    a.announce('정답이에요');
    f.advance(gap);
    expect(f.spoken.map((s) => s.text)).toEqual(['정답이에요', '정답이에요']);
  });

  it('말이 달라지거나 세기가 다르면 걸러 내지 않는다', () => {
    const f = fakeHost();
    const a = createAnnouncer(f.host);
    a.prepare();
    f.advance(ready);
    a.announce('3일 연속 등교');
    a.announce('3일 연속 등교', { politeness: 'assertive' });
    a.announce('4일 연속 등교');
    f.advance(gap * 5);
    expect(f.spoken.map((s) => `${s.p}:${s.text}`)).toEqual(['assertive:3일 연속 등교', 'polite:3일 연속 등교', 'polite:4일 연속 등교']);
  });

  it('여러 말은 간격을 두고 차례대로, 급한 말(assertive)은 기다리는 차분한 말보다 먼저', () => {
    const f = fakeHost();
    const a = createAnnouncer(f.host);
    a.prepare();
    f.advance(ready);
    a.announce('하나');
    f.advance(0);
    a.announce('둘');
    a.announce('셋');
    a.announce('급함', { politeness: 'assertive' });
    f.advance(gap * 10);
    expect(f.spoken.map((s) => s.text)).toEqual(['하나', '급함', '둘', '셋']);
    const at = f.spoken.map((s) => s.at);
    for (let i = 1; i < at.length; i++) expect(at[i]! - at[i - 1]!).toBe(gap);
  });

  it('붙인 말은 잠시 뒤 지운다 (영역에 쌓이지 않게)', () => {
    const f = fakeHost();
    const a = createAnnouncer(f.host);
    a.prepare();
    f.advance(ready);
    a.announce('저장했어요');
    f.advance(0);
    expect(f.spoken[0]!.alive).toBe(true);
    f.advance(clearAfter);
    expect(f.spoken[0]!.alive).toBe(false);
  });

  it('빈 말 · 공백은 무시한다', () => {
    const f = fakeHost();
    const a = createAnnouncer(f.host);
    a.announce('');
    a.announce('   ');
    f.advance(ready + gap);
    expect(f.spoken).toHaveLength(0);
    expect(f.regions.size).toBe(0);
  });
});

describe('서버에서는 아무것도 하지 않는다', () => {
  it('announce() 는 document 없이도 던지지 않는다', () => expect(() => announce('정답이에요')).not.toThrow());
  it('useAnnounce 를 쓰는 부품의 서버 그림에 영역이 끼지 않는다', () => {
    const Probe = () => {
      useAnnounce('정답이에요');
      return h('p', null, '문제');
    };
    expect(renderToStaticMarkup(h(Probe))).toBe('<p>문제</p>');
  });
});
