// 한 곳으로 모은 도우미(lib/clock · number · random · clipboard · chart · tones · ruby · romaji · 계절) — 옮기기 전 사본과 같은 답을 내는지 표로 맞춰 본다
import { CircleAlert, CircleCheck, Info, Sparkles, TriangleAlert } from 'lucide-react';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { copyText as copyFromButton } from '../src/actions/CopyButton.tsx';
import { alertTones } from '../src/feedback/alertTones.ts';
import { parseRuby as parseFromRubyText } from '../src/learning/RubyText.tsx';
import { chartKey, toneClass, type SparklineTone } from '../src/lib/chart.ts';
import { copyText } from '../src/lib/clipboard.ts';
import { formatClock } from '../src/lib/clock.ts';
import { formatNumber } from '../src/lib/format.ts';
import { seasonOfMonth } from '../src/lib/modeVars.ts';
import { clamp, clampRatio, decimals, snapToStep } from '../src/lib/number.ts';
import { rng, shuffleBySeed } from '../src/lib/random.ts';
import { toHiragana, toKatakana } from '../src/lib/romaji.ts';
import { parseRuby, rubyPlain, rubyReading } from '../src/lib/ruby.ts';
import { COOKIE_VALUES, makeThemeInitScript } from '../src/lib/themeInit.ts';
import { pillOutline, pillSoft, pillSolid } from '../src/lib/tones.ts';
import { UI_TEXT } from '../src/lib/uiText.ts';
import { DENSITIES, SEASONS, seasonOf, THEMES } from '../src/theme/ThemeProvider.tsx';

const ko = UI_TEXT.ko;
const two = (n: number) => String(n).padStart(2, '0');
const fill = (tpl: string, v: Record<string, string | number>) => tpl.replace(/\{(\w+)\}/g, (_, k: string) => String(v[k]));

describe('lib/clock — Stopwatch · Countdown 의 시계 글자', () => {
  // data-display/Stopwatch.tsx formatStopwatch (옛 몸통)
  const oldStopwatch = (ms: number, tenthsOn: boolean) => {
    const tenths = Math.floor(Math.max(0, ms) / 100);
    const total = Math.floor(tenths / 10);
    const h = Math.floor(total / 3600);
    const m = two(Math.floor(total / 60) % 60);
    const s = tenthsOn ? `${two(total % 60)}.${tenths % 10}` : two(total % 60);
    return h > 0 ? fill(ko.countdownClockHours, { h, m, s }) : fill(ko.countdownClock, { m, s });
  };
  // data-display/Countdown.tsx formatCountdown 'clock' (옛 몸통)
  const oldCountdown = (ms: number) => {
    const total = Math.max(0, Math.ceil(ms / 1000));
    const h = Math.floor(total / 3600);
    const m = two(Math.floor(total / 60) % 60);
    const s = two(total % 60);
    return h > 0 ? fill(ko.countdownClockHours, { h, m, s }) : fill(ko.countdownClock, { m, s });
  };
  const MS = [0, 99, 999, 1000, 65_400, 59_999, 3_599_999, 3_600_000, 3_725_500, 90_061_000, 400_000_000];

  it('Stopwatch (내림, 십분의 일초) 와 같다', () => {
    for (const ms of MS) {
      const tenths = Math.floor(ms / 100);
      const total = Math.floor(tenths / 10);
      expect(formatClock(total, ko)).toBe(oldStopwatch(ms, false));
      expect(formatClock(total, ko, { tenths: tenths % 10 })).toBe(oldStopwatch(ms, true));
    }
  });
  it('Countdown (올림) 과 같다', () => {
    for (const ms of MS) expect(formatClock(Math.max(0, Math.ceil(ms / 1000)), ko)).toBe(oldCountdown(ms));
  });
  it('예: 65 → 01:05, 3725 → 1:02:05, 십분의 일초', () => {
    expect(formatClock(65, ko)).toBe(fill(ko.countdownClock, { m: '01', s: '05' }));
    expect(formatClock(3725, ko)).toBe(fill(ko.countdownClockHours, { h: 1, m: '02', s: '05' }));
    expect(formatClock(65, ko, { tenths: 4 })).toBe(fill(ko.countdownClock, { m: '01', s: '05.4' }));
  });
});

describe('lib/number', () => {
  const VALUES = [-5, 0, 0.3, 1, 2.5, 7, 10, 11, 99.99];
  const MAXES = [-1, 0, 1, 3, 10, 100];

  it('clampRatio(value, max) = Progress.progressRatio · RadarChart · rallyProgress (유한한 값)', () => {
    const progress = (v: number, max: number) => (!(max > 0) ? 0 : Math.min(1, Math.max(0, v / max)));
    const radar = (v: number, max: number) => (Number.isFinite(v) && max > 0 ? Math.min(1, Math.max(0, v / max)) : 0);
    const rally = (c: number, t: number) => (t <= 0 ? 0 : Math.min(1, Math.max(0, c / t)));
    for (const v of VALUES)
      for (const max of MAXES) {
        expect(clampRatio(v, max)).toBe(progress(v, max));
        expect(clampRatio(v, max)).toBe(radar(v, max));
        expect(clampRatio(v, max)).toBe(rally(v, max));
      }
  });
  it('clampRatio(value, max, min) = Gauge.gaugeRatio (수가 아닌 값까지)', () => {
    const gauge = (v: number, min: number, max: number) => (!(max > min) || !Number.isFinite(v) ? 0 : Math.min(1, Math.max(0, (v - min) / (max - min))));
    for (const v of [...VALUES, NaN, Infinity, -Infinity]) for (const [min, max] of [[0, 10], [-10, 10], [5, 5], [10, 0], [2, 3]] as const) expect(clampRatio(v, max, min)).toBe(gauge(v, min, max));
  });
  it('수가 아닌 값은 0 — 옛 Progress 는 NaN 을 그대로 돌려줬다 (Infinity 는 1)', () => {
    expect(clampRatio(NaN, 10)).toBe(0);
    expect(clampRatio(Infinity, 10)).toBe(0);
  });
  it('TopBar largeTitleProgress · barTitleOpacity', () => {
    const large = (bb: number, tt: number, th: number) => (th <= 0 ? 0 : Math.min(1, Math.max(0, (bb - tt) / th)));
    for (const [bb, tt, th] of [[0, 0, 0], [50, 40, 20], [50, 70, 20], [100, 40, 20], [3, 1, 4]] as const) expect(clampRatio(bb - tt, th)).toBe(large(bb, tt, th));
    for (const p of [0, 0.3, 0.5, 0.75, 1]) expect(clamp(p * 2 - 1, 0, 1)).toBe(Math.min(1, Math.max(0, p * 2 - 1)));
  });
  it('snapToStep = RangeSlider.snapValue', () => {
    const dec = (n: number) => (String(n).split('.')[1] ?? '').length;
    const snapValue = (v: number, { min, max, step }: { min: number; max: number; step: number }) => {
      const n = Math.round((Math.min(max, Math.max(min, v)) - min) / step);
      const snapped = Number((min + n * step).toFixed(Math.max(dec(step), dec(min))));
      return Math.min(max, Math.max(min, snapped));
    };
    for (const b of [{ min: 0, max: 100, step: 1 }, { min: 0, max: 1, step: 0.1 }, { min: 0.5, max: 10, step: 0.25 }, { min: -3, max: 3, step: 2 }])
      for (const v of [-10, -0.04, 0, 0.15, 0.3, 0.7, 1.13, 2.5, 50.5, 99.6, 200]) expect(snapToStep(v, b)).toBe(snapValue(v, b));
    expect(snapToStep(0.30000000000000004, { min: 0, max: 1, step: 0.1 })).toBe(0.3);
  });
  it('NumberStepper 의 값 맞추기 = clamp(Number(v.toFixed(decimals(step))), min, max)', () => {
    const old = (v: number, step: number, min: number, max: number) => {
      const places = (String(step).split('.')[1] ?? '').length;
      return Math.min(max, Math.max(min, Number(v.toFixed(places))));
    };
    for (const step of [1, 0.5, 0.1, 0.25]) for (const v of [-1, 0.1 + 0.2, 1.05, 9.99, 120]) expect(clamp(Number(v.toFixed(decimals(step))), 0, 99)).toBe(old(v, step, 0, 99));
  });
});

describe('lib/random — stamps/brush 의 rng · MatchPairs 의 shuffleBySeed', () => {
  // stamps/brush.ts rng (옛 몸통)
  const brushRng = (seed: string | number) => {
    let a = typeof seed === 'number' ? seed : [...seed].reduce((h, ch) => Math.imul(h ^ ch.charCodeAt(0), 16777619), 2166136261);
    return () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  // learning/MatchPairs.tsx shuffleBySeed (옛 몸통)
  const matchShuffle = <T>(items: readonly T[], seed: number): T[] => {
    let a = seed >>> 0;
    const rand = () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const out = [...items];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [out[i], out[j]] = [out[j]!, out[i]!];
    }
    return out;
  };
  const take = (r: () => number, n = 20) => Array.from({ length: n }, r);
  const SEEDS = [0, 1, 2, 7, 42, 1234567, 2 ** 31 - 1, 2 ** 31, 2 ** 32 - 1, -1, -99, 3.7];

  it('rng = brush 의 rng (수 · 글자 씨앗)', () => {
    for (const s of [...SEEDS, 'fuji', 'torii', '', '한글']) expect(take(rng(s))).toEqual(take(brushRng(s)));
  });
  it('두 옛 mulberry32 는 정수 씨앗에서 같은 수열이었다', () => {
    for (const s of SEEDS.filter(Number.isInteger)) {
      const items = Array.from({ length: 12 }, (_, i) => i);
      const viaBrush = [...items];
      const r = brushRng(s >>> 0);
      for (let i = viaBrush.length - 1; i > 0; i--) {
        const j = Math.floor(r() * (i + 1));
        [viaBrush[i], viaBrush[j]] = [viaBrush[j]!, viaBrush[i]!];
      }
      expect(viaBrush).toEqual(matchShuffle(items, s));
    }
  });
  it('shuffleBySeed = MatchPairs 의 shuffleBySeed (음수 · 소수 · 큰 씨앗 포함)', () => {
    const items = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j'];
    for (const s of [...SEEDS, -1.5, 2 ** 40 + 3, Infinity, NaN]) expect(shuffleBySeed(items, s)).toEqual(matchShuffle(items, s));
    expect(shuffleBySeed([], 3)).toEqual([]);
    expect(items).toEqual(['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j']);
  });
});

describe('lib/clipboard', () => {
  it('CopyButton 은 lib/clipboard 의 copyText 를 그대로 내보낸다', () => {
    expect(copyFromButton).toBe(copyText);
  });
});

describe('lib/chart · lib/diff 옮김', () => {
  it('옛 chart formatNumber(ko-KR 소수 한 자리 toLocaleString) = lib/format formatNumber', () => {
    for (const n of [0, 1, 12.34, 1234.56, -9876543.21, 0.05, 1e9]) expect(formatNumber(n, { locale: 'ko-KR', maximumFractionDigits: 1 })).toBe(n.toLocaleString('ko-KR', { maximumFractionDigits: 1 }));
  });
  it('StatCard · FilterBar 의 toLocaleString = lib/format formatNumber', () => {
    for (const n of [0, 7, 1234, 1234.56, 99999.99]) {
      expect(formatNumber(n, { locale: 'ko-KR', maximumFractionDigits: 1 })).toBe(n.toLocaleString('ko-KR', { maximumFractionDigits: 1 }));
      expect(formatNumber(n, { locale: 'ko-KR' })).toBe(n.toLocaleString('ko-KR'));
    }
  });

  // BarChart · LineChart(x) · FunnelChart(xy) 의 onKey 몸통 — 고를 칸 또는 undefined(키를 그냥 둠)
  const oldKey = (key: string, active: number | null, n: number, xy: boolean) => {
    const cur = active ?? -1;
    const map: Record<string, number> = xy
      ? { ArrowDown: cur + 1, ArrowRight: cur + 1, ArrowUp: cur < 0 ? n - 1 : cur - 1, ArrowLeft: cur < 0 ? n - 1 : cur - 1, Home: 0, End: n - 1 }
      : { ArrowRight: cur + 1, ArrowLeft: cur < 0 ? n - 1 : cur - 1, Home: 0, End: n - 1 };
    const next = Object.hasOwn(map, key) ? map[key] : undefined;
    if (next === undefined || n === 0) return undefined;
    return Math.min(n - 1, Math.max(0, next));
  };
  it('chartKey = 세 그래프의 키보드 (칸이 있을 때)', () => {
    for (const axis of ['x', 'xy'] as const)
      for (const n of [0, 1, 5])
        for (const cur of [null, 0, 2, 4])
          for (const key of ['ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'Enter', 'Escape', 'a'])
            expect(chartKey(key, cur, n, axis), `${axis} n=${n} cur=${cur} ${key}`).toBe(oldKey(key, cur, n, axis === 'xy'));
  });
  it('Sparkline 의 선 색 = 계열 색의 stroke', () => {
    const strokes = { accent: 'stroke-accent', success: 'stroke-success', danger: 'stroke-danger', neutral: 'stroke-text-subtle' };
    for (const tone of Object.keys(strokes) as SparklineTone[]) expect(toneClass[tone].stroke).toBe(strokes[tone]);
  });
});

describe('lib/tones · feedback/alertTones — 부품에 있던 클래스 글자 그대로', () => {
  it('Tag soft · outline', () => {
    expect(pillSoft).toEqual({
      neutral: 'bg-surface-2 text-text-muted',
      accent: 'bg-accent-soft text-accent-strong',
      success: 'bg-success-soft text-success',
      warning: 'bg-warning-soft text-warning',
      danger: 'bg-danger-soft text-danger',
      wrong: 'bg-wrong-soft text-wrong',
    });
    expect(pillOutline.neutral).toBe('text-text-muted shadow-[inset_0_0_0_1px_var(--color-border-strong)]');
    expect(pillOutline.wrong).toBe('text-wrong shadow-[inset_0_0_0_1px_var(--color-wrong)]');
  });
  it('Badge 6색 · StatusBadge 기본 4색 · 문서 사이트 상태 배지 3색', () => {
    const badge = { accent: pillSolid.accent, soft: pillSoft.accent, neutral: pillSoft.neutral, success: pillSoft.success, warning: pillSoft.warning, danger: pillSolid.danger };
    expect(badge).toEqual({
      accent: 'bg-accent-strong text-on-accent',
      soft: 'bg-accent-soft text-accent-strong',
      neutral: 'bg-surface-2 text-text-muted',
      success: 'bg-success-soft text-success',
      warning: 'bg-warning-soft text-warning',
      danger: 'bg-danger text-on-danger',
    });
    expect({ draft: pillSoft.neutral, review: pillSoft.warning, published: pillSoft.success, failed: pillSoft.danger, ready: pillSoft.accent }).toEqual({
      draft: 'bg-surface-2 text-text-muted',
      review: 'bg-warning-soft text-warning',
      published: 'bg-success-soft text-success',
      failed: 'bg-danger-soft text-danger',
      ready: 'bg-accent-soft text-accent-strong',
    });
    expect({ stable: pillSoft.success, beta: pillSoft.accent, draft: pillSoft.neutral }).toEqual({ stable: 'bg-success-soft text-success', beta: 'bg-accent-soft text-accent-strong', draft: 'bg-surface-2 text-text-muted' });
  });
  it('Banner 5색 · InlineAlert 4색 (accent 빼고 같다)', () => {
    expect(alertTones).toEqual({
      info: { box: 'bg-surface-2', icon: 'text-accent-strong', glyph: Info },
      accent: { box: 'bg-accent-soft', icon: 'text-accent-strong', glyph: Sparkles },
      success: { box: 'bg-success-soft', icon: 'text-success', glyph: CircleCheck },
      warning: { box: 'bg-warning-soft', icon: 'text-warning', glyph: TriangleAlert },
      danger: { box: 'bg-danger-soft', icon: 'text-danger', glyph: CircleAlert },
    });
  });
});

describe('lib/ruby — 후리가나 글자 꺼내기 (여덟 사본)', () => {
  const SOURCES = ['{今日|きょう}もお{疲|つか}れ。', 'ありがとう', '', '{a|b}{c|d}', '{漢字|かんじ}', '{壊れ|', '{|よみ}テスト', 'x{y|z}w{q}'];
  const oldReplace = (s: string) => s.replace(/\{([^|{}]+)\|[^{}]+\}/g, '$1');
  it('RubyText 의 parseRuby 는 lib/ruby 의 것', () => {
    expect(parseFromRubyText).toBe(parseRuby);
  });
  it('rubyPlain = WordTile · AnswerLine · MatchPairs · ChoiceCard · speech 의 정규식, WordEntry plainWord · TypewriterText', () => {
    for (const s of SOURCES) {
      expect(rubyPlain(s)).toBe(oldReplace(s));
      expect(rubyPlain(s)).toBe(parseRuby(s).map((x) => x.text).join(''));
    }
  });
  it('rubyReading = FeedbackSheet 의 가나 답', () => {
    for (const s of SOURCES) expect(rubyReading(s)).toBe(parseRuby(s).map((x) => x.reading ?? x.text).join(''));
    expect(rubyReading('{今日|きょう}もお{疲|つか}れ。')).toBe('きょうもおつかれ。');
  });
});

describe('lib/romaji toHiragana — KanaKeypad 의 사본', () => {
  const old = (c: string) => c.replace(/[ァ-ヶ]/g, (k) => String.fromCharCode(k.charCodeAt(0) - 0x60));
  it('같은 답, toKatakana 와 왕복', () => {
    for (const s of ['カタカナ', 'ヴァイオリン', 'ヵヶ', 'ひらがな', 'ラーメン', 'ヽヾ', 'abc漢字', '']) expect(toHiragana(s)).toBe(old(s));
    expect(toKatakana(toHiragana('カタカナ'))).toBe('カタカナ');
  });
});

describe('계절 · 모드 목록 — 한 규칙 한 목록', () => {
  const runAt = (month: number) => {
    const dataset: Record<string, string> = {};
    class FakeDate {
      getMonth() {
        return month - 1;
      }
    }
    new Function('document', 'localStorage', 'matchMedia', 'Date', makeThemeInitScript())({ documentElement: { dataset }, cookie: '' }, { getItem: () => '{}' }, () => ({ matches: false }), FakeDate);
    return dataset.season;
  };
  it('첫 화면 스크립트의 계절 = seasonOfMonth (12달 모두)', () => {
    for (let m = 1; m <= 12; m++) expect(runAt(m), `${m}월`).toBe(seasonOfMonth(m));
  });
  it('SwiftUI TenseigoSeason.of(month:) = seasonOfMonth (ios Theme.swift 의 case 범위)', () => {
    const swift = readFileSync(new URL('../../../ios/Sources/TenseigoUI/Theme.swift', import.meta.url), 'utf8');
    const body = /static func of\(month: Int\)[\s\S]*?switch month \{([\s\S]*?)\n {4}\}/.exec(swift)?.[1] ?? '';
    const ranges = [...body.matchAll(/case (\d+)\.\.\.(\d+): \.(\w+)/g)].map((m) => [Number(m[1]), Number(m[2]), m[3]!] as const);
    const fallback = /default: \.(\w+)/.exec(body)?.[1];
    expect(ranges.length).toBeGreaterThan(0);
    for (let m = 1; m <= 12; m++) expect(ranges.find(([a, b]) => m >= a && m <= b)?.[2] ?? fallback, `${m}월`).toBe(seasonOfMonth(m));
  });
  it('ThemeProvider seasonOf = seasonOfMonth', () => {
    for (let m = 1; m <= 12; m++) expect(seasonOf(new Date(2026, m - 1, 15))).toBe(seasonOfMonth(m));
  });
  it('ThemeProvider 의 목록은 themeInit 의 허용 목록', () => {
    expect(THEMES).toBe(COOKIE_VALUES.theme);
    expect(SEASONS).toBe(COOKIE_VALUES.season);
    expect(DENSITIES).toBe(COOKIE_VALUES.density);
    expect([...THEMES]).toEqual(['light', 'dark']);
    expect([...SEASONS]).toEqual(['spring', 'summer', 'autumn', 'winter']);
    expect([...DENSITIES]).toEqual(['app', 'site', 'admin']);
  });
});
