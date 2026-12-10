'use client';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useControllable } from '../inputs/hooks.ts';
import { announce, useAnnounce } from '../lib/announce.ts';
import { cn } from '../lib/cn.ts';
import { graphemes } from '../lib/graphemes.ts';
import { haptic } from '../lib/haptics.ts';
import { useMotionTokens } from '../lib/motion.ts';
import { shuffleBySeed } from '../lib/random.ts';
import { isJaLang, parseRuby, rubyPlain, type RubySegment } from '../lib/ruby.ts';
import { fill } from '../lib/uiText.ts';
import { useLearnText, useUiText } from '../theme/UiTextProvider.tsx';
import { ChoiceShell, type ChoiceState } from './ChoiceCard.tsx';
import { RubyText } from './RubyText.tsx';

export interface MatchPair {
  /** 짝 이름 — 낱말과 뜻이 같은 id 면 짝 */
  id: string;
  /** 낱말 — 일본어면 `{猫|ねこ}` 표기, wordLang 이 일본어가 아니면 적힌 글자 그대로 */
  word: string;
  /** 낱말 아래 한국어 발음 줄 */
  pron?: string;
  /** 뜻 (화면 언어) */
  meaning: string;
}

export interface MatchStats {
  /** 짝 수 */
  pairs: number;
  /** 낱말 하나 + 뜻 하나를 고른 횟수 */
  attempts: number;
  /** 그중 짝이 아니었던 횟수 */
  mistakes: number;
}

/** 씨앗이 같으면 늘 같은 순서로 섞는다 — 서버와 브라우저의 첫 그림이 같도록 Math.random 을 쓰지 않는다. 원본은 그대로 */
export { shuffleBySeed };

type Side = 'word' | 'meaning';

/**
 * 낱말 칸의 글자 수(후리가나 제외)와 후리가나 여유(한자 밖으로 한쪽에 나가는 가장 큰 폭, 길이) — match-word(styles.css)가 쓴다.
 * 렌더할 때 글자로 정하므로 서버와 브라우저가 같다. 후리가나 자간(type.ruby.tracking)은 한 줄 여유 셈에 넣지 않는다 — 5글자 읽기에도 0.03em 이 안 되고 칸 왼쪽 여백(space.1) 안이다.
 * 후리가나 크기(--match-ruby-size, styles.css)는 바닥(type.ruby.minSize)까지 키우되 칸에 안 들어가면 들어갈 만큼만 — 줄 수 · 한 줄 글자 수 판정은 최소 크기를 넣기 전(본문 × type.ruby.scale)과 같게 둔다:
 * - --match-ruby-old · --match-ruby-ja 는 예전 크기(× type.ruby.scale)의 여유(지금 글자 크기 · type.jaLine 크기) — jaLine/body 판정과 줄 바꾼 상자의 한 줄 글자 수는 이것으로 정한다.
 * - --match-r-fit 예전 크기로 한 줄에 들어가는지(읽기마다 「글 자리 - 나머지 글자」 ÷ 읽기 글자 수 ≥ 예전 크기), --match-r-line 한 줄에 그대로 들어가는 가장 큰 후리가나 크기,
 *   --match-r-wrap 줄 바꾼 낱말이 한 줄 글자 수와 묶음 폭(글 자리 안)을 지키는 가장 큰 크기 — 네모가 아닌 낱말은 상자가 글 자리를 다 써 여유가 곧 줄 폭이라 0px(예전 크기).
 * - --match-ruby 는 그 크기로 잰 여유 — 상자 좌우 여백 · 폭 셈에 쓴다.
 * --match-group 은 후리가나가 붙은 가장 긴 한자 묶음의 글자 수 — 묶음은 줄에서 나뉘지 않아 줄 바꾼 상자도 그보다 좁아지지 않는다.
 * --match-group-reading 은 가장 긴 읽기의 글자 수 — 그 폭에는 후리가나 자간까지 넣는다(9글자 읽기면 0.09em, 줄 끝에서 도장 자리로 넘치지 않게).
 * --match-square 는 글자가 모두 1em 네모(가나 · 한자 · 전각 부호)인지 — 반각 부호 · 띄어쓰기가 하나라도 있으면 0 — 그때만 줄 폭을 한 글자 단위로 깎고 줄 시작을 맞춘다(이슈 #37, 라틴 낱말은 깎으면 중간에서 끊긴다). 그 밖의 낱말은 줄마다 가운데(이슈 #38)
 */
// 네모 글자 하나 + 뒤에 붙는 결합 탁점 · 반탁점 · 이체자 선택자(한 글자로 묶인 것). 확장 B 이후 한자도 네모
const squareChar = /^[\u2e80-\u2fdf\u3000-\u30ff\u31f0-\u31ff\u3200-\u33ff\u3400-\u9fff\uf900-\ufaff\uff01-\uff60\uffe0-\uffe6\u{20000}-\u{3134f}][\u3099\u309a\ufe00-\ufe0f\u{e0100}-\u{e01ef}]*$/u;
function matchWordVars(word: string, ja: boolean) {
  const segs: RubySegment[] = ja ? parseRuby(word) : [{ text: word }];
  const chars = segs.flatMap((s) => graphemes(s.text, 'ja'));
  const square = chars.every((c) => squareChar.test(c));
  // 읽기마다 [읽기 글자 수, 한자 글자 수]
  const ruby = segs.filter((s) => s.reading).map((s) => [graphemes(s.reading!, 'ja').length, graphemes(s.text, 'ja').length] as const);
  const group = Math.max(0, ...ruby.map(([, t]) => t));
  const longest = Math.max(0, ...ruby.map(([r]) => r));
  const each = (f: (r: number, t: number) => string) => [...new Set(ruby.map(([r, t]) => f(r, t)))].join(', ');
  // 후리가나 크기 size 로 글자 크기 em 에서 읽기가 한자 밖으로 한쪽에 나가는 가장 큰 길이
  const over = (size: string, em: string) => `max(0px, ${each((r, t) => `(${r} * ${size} - ${t} * ${em}) / 2`)})`;
  // 가장 긴 읽기의 자간(넉넉히 — 글자 크기의 type.ruby.tracking)
  const track = `${longest} * var(--type-ruby-tracking)`;
  const base = {
    '--match-chars': chars.length,
    '--match-square': square ? 1 : 0,
    '--match-group': group,
    '--match-group-reading': longest,
  };
  if (!ruby.length) return { ...base, '--match-ruby': '0px', '--match-ruby-ja': '0px' } satisfies Record<`--match-${string}`, string | number>;
  return {
    ...base,
    '--match-ruby': over('var(--match-ruby-size)', '1em'),
    '--match-ruby-old': over('var(--type-ruby-scale) * 1em', '1em'),
    '--match-ruby-ja': over('var(--type-ruby-scale) * var(--type-ja-line-size)', 'var(--type-ja-line-size)'),
    '--match-r-fit': `min(${each((r, t) => `(var(--match-room) - ${chars.length - t} * 1em) / ${r}`)})`,
    '--match-r-line': `min(${each((r, t) => `(var(--match-room) - ${chars.length - t} * 1em - ${track}) / ${r}`)})`,
    '--match-r-wrap': square ? `min(${each((r, t) => `(var(--match-wrap-room) + ${t} * 1em - ${track}) / ${r}, (var(--match-room) - ${group - t} * 1em - ${track}) / ${r}`)})` : '0px',
  } satisfies Record<`--match-${string}`, string | number>;
}

function Tile({ side, pair, lang, state, result, onPress, disabled }: { side: Side; pair: MatchPair; lang: string; state: ChoiceState; result?: string; onPress: () => void; disabled?: boolean }) {
  const ja = lang === 'ja';
  const vars = matchWordVars(pair.word, ja);
  // 진동은 누를 때 MatchPairs 가 한 번만 울린다 (짝을 맞히면 두 칸이 함께 바뀐다)
  return (
    <ChoiceShell state={state} layout="tile" markAt="tile" haptics={false} aria-pressed={state === 'selected'} disabled={disabled} onSelect={onPress}>
      {side === 'word' ? (
        <span className="block">
          {/* 담는 폭이 container.matchPairs(다섯 글자 낱말이 jaLine 으로 들어가는 가장 좁은 폭)보다 좁으면 body 크기로, 굵기는 jaLine 그대로(500).
              그보다 넓어도 칸에 안 들어가는 긴 낱말은 그 낱말만 body 로, 그래도 넘치면 줄을 한 덩이로 맞춘다(match-word — styles.css) */}
          <span className={cn('inline-block align-top match-word @max-match-pairs:text-body @max-match-pairs:font-medium', vars['--match-square'] === 1 && 'text-start', !ja && !/\s/.test(pair.word) && 'hyphens-auto')} style={vars as CSSProperties}>
            {/* 일본어가 아니면 lang 을 바꾸고 글꼴 · 자간은 jp 와 같게(font-jp tracking-normal) — .jp 클래스는 일본어 줄바꿈 규칙(line-break: strict)까지 끌고 온다.
                하이픈은 띄어쓰기 없는 한 낱말에만 — 구에 걸면 들어갈 낱말도 줄 끝에서 하이픈으로 나뉜다(이슈 #40) */}
            {ja ? <RubyText>{pair.word}</RubyText> : <span lang={lang} className="font-jp tracking-normal">{pair.word}</span>}
          </span>
          {pair.pron && (
            <span aria-hidden className="pron">
              {pair.pron}
            </span>
          )}
        </span>
      ) : (
        <span className="block text-body font-semibold">{pair.meaning}</span>
      )}
      {/* 이름은 안의 글자 그대로(낱말은 lang — 기본 ja — 의 음성이 읽음) + 채점 결과 */}
      {result && <span className="sr-only">, {result}</span>}
    </ChoiceShell>
  );
}

export interface MatchPairsProps {
  pairs: MatchPair[];
  /** 뜻 줄을 섞는 씨앗 — 바꾸면 순서가 바뀐다. 낱말 줄은 넘긴 순서 그대로 */
  seed?: number;
  /** 맞힌 짝의 id (제어) */
  matched?: string[];
  defaultMatched?: string[];
  onMatchedChange?: (matched: string[]) => void;
  /** 모든 짝을 맞혔을 때 */
  onComplete?: (stats: MatchStats) => void;
  /** 두 줄의 이름 — 기본 "낱말" · "뜻" */
  wordsLabel?: string;
  meaningsLabel?: string;
  /**
   * 낱말의 언어(BCP 47, 예: en). 기본 ja(빈 값 · ja-JP 등 ja 로 시작하는 태그도) — 후리가나 표기를 읽는다.
   * 일본어가 아니면 word 를 적힌 글자 그대로(후리가나 표기를 읽지 않음) 그리고 그 lang 을 단다 — 칸의 읽어 주는 이름에서 낱말을 그 언어로 읽고, 칸보다 긴 한 낱말(띄어쓰기 없음)만 그 언어 사전의 음절 자리에서 하이픈으로 끊는다(hyphens: auto). 짝을 맞혔을 때 알림은 화면 언어 그대로다.
   * 글꼴 · 크기는 일본어와 같다. 뜻 · 발음 줄 · 줄 이름은 화면 언어 그대로
   */
  wordLang?: string;
  disabled?: boolean;
  className?: string;
}

/**
 * 짝 맞추기 — 왼쪽 낱말 줄과 오른쪽 뜻 줄에서 하나씩 누른다. 짝이면 둘 다 정답 칠(○)로 남아 더 누를 수 없고,
 * 아니면 둘 다 「오답」 패턴(좌우 흔들림 뒤 ✓)을 잠깐 보이고 돌아온다. 칠·누름·도장은 ChoiceCard 와 같은 껍데기(ChoiceShell)다.
 * 두 줄의 칸 높이는 같게 맞춘다(auto-rows-fr) — 후리가나·발음 줄로 낱말 칸이 높아도 줄끼리 어긋나지 않는다.
 * 줄 칸은 minmax(0, 1fr)(grid-cols-1)라 긴 글이 칸을 줄 밖으로 밀지 않고 칸 안에서 줄을 바꾼다. 좁은 칸의 여백은 ChoiceShell tile 이 맡는다.
 * 낱말 칸 셈(styles.css match-word)은 두 줄 사이 간격을 gap-3(space.3)으로 잡으므로 className 으로 gap-* 을 바꾸지 않는다.
 * 뿌리는 @container 라 내용 폭을 따르는 부모(w-fit · 가운데 맞춘 flex 줄) 안에서 0 으로 줄지 않게 담는 칸 폭을 채운다(w-full).
 * 같은 줄에서 다시 누르면 고른 것을 바꾸고, 고른 칸을 또 누르면 풀린다. 결과는 앱 공용 알림 영역(announce)으로 읽어 준다
 */
export function MatchPairs({ pairs, seed = 1, matched: matchedProp, defaultMatched = [], onMatchedChange, onComplete, wordsLabel, meaningsLabel, wordLang, disabled, className }: MatchPairsProps) {
  const t = useUiText();
  const L = useLearnText();
  const m = useMotionTokens();
  const [matched, setMatched] = useControllable(matchedProp, defaultMatched, onMatchedChange);
  const [sel, setSel] = useState<{ side: Side; id: string } | null>(null);
  const [wrong, setWrong] = useState<{ word: string; meaning: string } | null>(null);
  useAnnounce();
  const stats = useRef({ attempts: 0, mistakes: 0 });
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const meanings = shuffleBySeed(pairs, seed);
  const ja = isJaLang(wordLang);
  const lang = ja ? 'ja' : wordLang!.trim();

  const press = (side: Side, id: string) => {
    clearTimeout(timer.current);
    setWrong(null);
    if (!sel || sel.side === side) {
      const off = sel?.side === side && sel.id === id;
      if (!off) haptic('selection');
      setSel(off ? null : { side, id });
      return;
    }
    const word = side === 'word' ? id : sel.id;
    const meaning = side === 'meaning' ? id : sel.id;
    setSel(null);
    stats.current.attempts++;
    if (word === meaning) {
      const next = [...matched, word];
      const p = pairs.find((x) => x.id === word)!;
      haptic('success');
      setMatched(next);
      const done = pairs.every((x) => next.includes(x.id));
      announce(done ? t.matchDone : fill(t.matchHit, { word: ja ? rubyPlain(p.word) : p.word, meaning: p.meaning }));
      if (done) onComplete?.({ pairs: pairs.length, ...stats.current });
    } else {
      stats.current.mistakes++;
      haptic('error');
      setWrong({ word, meaning });
      announce(t.matchMiss);
      // ✓ 가 찍힌 것을 보여 준 뒤 돌아온다 — 흔들림(slow) + 보여 주는 시간(deliberate)
      timer.current = setTimeout(() => setWrong(null), (m.duration('slow') + m.duration('deliberate')) * 1000);
    }
  };

  const stateOf = (side: Side, id: string): ChoiceState =>
    matched.includes(id) ? 'correct' : wrong?.[side] === id ? 'wrong' : sel?.side === side && sel.id === id ? 'selected' : 'idle';
  const resultOf = (state: ChoiceState) => (state === 'correct' ? L.correct : state === 'wrong' ? L.wrong : undefined);

  return (
    <div role="group" aria-label={t.matchPairs} className={cn('@container grid w-full grid-cols-2 gap-3', className)}>
      <div role="group" aria-label={wordsLabel ?? t.matchWords} className="grid auto-rows-fr grid-cols-1 gap-2">
        {pairs.map((p) => {
          const s = stateOf('word', p.id);
          return <Tile key={p.id} side="word" pair={p} lang={lang} state={s} result={resultOf(s)} disabled={disabled} onPress={() => press('word', p.id)} />;
        })}
      </div>
      <div role="group" aria-label={meaningsLabel ?? t.matchMeanings} className="grid auto-rows-fr grid-cols-1 gap-2">
        {meanings.map((p) => {
          const s = stateOf('meaning', p.id);
          return <Tile key={p.id} side="meaning" pair={p} lang={lang} state={s} result={resultOf(s)} disabled={disabled} onPress={() => press('meaning', p.id)} />;
        })}
      </div>
    </div>
  );
}
