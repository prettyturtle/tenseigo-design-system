'use client';
import { Delete } from 'lucide-react';
import { useRef, useState, type KeyboardEvent } from 'react';
import { Button } from '../actions/Button.tsx';
import { IconButton } from '../actions/IconButton.tsx';
import { SegmentedControl } from '../inputs/SegmentedControl.tsx';
import { useControllable } from '../inputs/hooks.ts';
import { cn } from '../lib/cn.ts';
import { toHiragana, toKatakana } from '../lib/romaji.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';

export type KanaScript = 'hiragana' | 'katakana';
/** 마지막 글자에 다는 표시 — 탁음(゛) · 반탁음(゜) · 작은 글자 */
export type KanaMark = 'dakuten' | 'handakuten' | 'small';

// [기본, 바뀐 글자] 짝 — 다시 누르면 기본으로 돌아온다
const pairs = (s: string) => s.split(' ').map((p) => [...p] as [string, string]);
const DAKUTEN = pairs('かが きぎ くぐ けげ こご さざ しじ すず せぜ そぞ ただ ちぢ つづ てで とど はば ひび ふぶ へべ ほぼ うゔ');
const HANDAKUTEN = pairs('はぱ ひぴ ふぷ へぺ ほぽ');
const SMALL = pairs('あぁ いぃ うぅ えぇ おぉ つっ やゃ ゆゅ よょ わゎ');

/** 가나 한 글자에 표시를 단다(가타카나도). 이미 달려 있으면 뗀다. 달 수 없는 글자는 null */
export function markKana(ch: string, mark: KanaMark): string | null {
  const kata = ch !== toHiragana(ch);
  const h = toHiragana(ch);
  const back = (r: string) => (kata ? toKatakana(r) : r);
  const table = mark === 'dakuten' ? DAKUTEN : mark === 'handakuten' ? HANDAKUTEN : SMALL;
  for (const [base, marked] of table) {
    if (h === base) return back(marked);
    if (h === marked) return back(base);
  }
  // 반탁음은 탁음 글자에서도 바로 — ば → ぱ
  if (mark === 'handakuten') {
    const d = DAKUTEN.find(([, m]) => m === h);
    const p = d && HANDAKUTEN.find(([b]) => b === d[0]);
    if (p) return back(p[1]);
  }
  return null;
}

/** 값의 마지막 글자에 표시를 단 새 값. 달 수 없으면 null */
export function applyMark(value: string, mark: KanaMark): string | null {
  const last = Array.from(value).at(-1);
  const r = last && markKana(last, mark);
  return r ? value.slice(0, value.length - last.length) + r : null;
}

type Key = { ch: string } | { mark: KanaMark } | null;
const row = (s: string): Key[] => [...s].map((c) => (c === '_' ? null : { ch: c }));
/** 50음 표 — 행마다 あ段 ~ お段 다섯 칸, 빈 칸은 null. 마지막 줄은 ん · ー · 표시 키 */
const GOJUON: Key[][] = [
  ...['あいうえお', 'かきくけこ', 'さしすせそ', 'たちつてと', 'なにぬねの', 'はひふへほ', 'まみむめも', 'や_ゆ_よ', 'らりるれろ', 'わ___を'].map(row),
  [{ ch: 'ん' }, { ch: 'ー' }, { mark: 'dakuten' }, { mark: 'handakuten' }, { mark: 'small' }],
];
const MARK_FACE: Record<KanaMark, string> = { dakuten: '゛', handakuten: '゜', small: '小' };

export interface KanaKeypadProps {
  /** 친 글자 (제어) */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** 히라가나 · 가타카나 */
  script?: KanaScript;
  defaultScript?: KanaScript;
  onScriptChange?: (script: KanaScript) => void;
  /** 읽어 주는 자판 이름 — 기본 "가나 자판" */
  label?: string;
  disabled?: boolean;
  className?: string;
}

/**
 * 화면 가나 자판 — 50음 표 그대로 행마다 다섯 칸. 위에 히라가나·가타카나 전환과 한 글자 지우기, 맨 아래 줄에 ん · ー · ゛ · ゜ · 小.
 * ゛ ゜ 小 는 마지막 글자에 표시를 달고(다시 누르면 뗀다), 달 수 없을 때는 흐리게 둔다. 자판은 격자(WAI-ARIA grid) — 탭 멈춤 하나, 방향키로 옮긴다.
 * hako-debt: 플릭 입력(휴대폰 12키)은 없다 — 한 화면에 55칸이라 높이가 크다. 좁은 화면에서 자판이 길다는 말이 나오면 12키 + 플릭을 더한다
 */
export function KanaKeypad({ value: valueProp, defaultValue = '', onValueChange, script: scriptProp, defaultScript = 'hiragana', onScriptChange, label, disabled, className }: KanaKeypadProps) {
  const t = useUiText();
  const [value, setValue] = useControllable(valueProp, defaultValue, onValueChange);
  const [script, setScript] = useControllable<KanaScript>(scriptProp, defaultScript, onScriptChange);
  const [pos, setPos] = useState<[number, number]>([0, 0]);
  const refs = useRef(new Map<string, HTMLButtonElement>());
  const face = (ch: string) => (script === 'katakana' ? toKatakana(ch) : ch);
  const markName: Record<KanaMark, string> = { dakuten: t.kanaDakuten, handakuten: t.kanaHandakuten, small: t.kanaSmall };

  const press = (k: Exclude<Key, null>) => {
    if (disabled) return;
    if ('ch' in k) return setValue(value + face(k.ch));
    const next = applyMark(value, k.mark);
    if (next !== null) setValue(next);
  };
  const focusAt = (r: number, c: number) => {
    setPos([r, c]);
    refs.current.get(`${r}-${c}`)?.focus();
  };
  // 방향키는 빈 칸을 건너뛰고, 끝에서 멈춘다(감싸 돌지 않음). Home·End 는 줄 처음·끝, Ctrl 과 함께면 자판 처음·끝
  const onKey = (e: KeyboardEvent<HTMLButtonElement>, r: number, c: number) => {
    const has = (rr: number, cc: number) => !!GOJUON[rr]?.[cc];
    const scan = (dr: number, dc: number) => {
      for (let rr = r + dr, cc = c + dc; rr >= 0 && rr < GOJUON.length && cc >= 0 && cc < 5; rr += dr, cc += dc) if (has(rr, cc)) return [rr, cc] as const;
      return null;
    };
    const ends = (rr: number, last: boolean) => {
      const cs = GOJUON[rr]!.map((k, i) => (k ? i : -1)).filter((i) => i >= 0);
      return [rr, last ? cs.at(-1)! : cs[0]!] as const;
    };
    const to =
      e.key === 'ArrowRight' ? scan(0, 1)
      : e.key === 'ArrowLeft' ? scan(0, -1)
      : e.key === 'ArrowDown' ? scan(1, 0)
      : e.key === 'ArrowUp' ? scan(-1, 0)
      : e.key === 'Home' ? ends(e.ctrlKey ? 0 : r, false)
      : e.key === 'End' ? ends(e.ctrlKey ? GOJUON.length - 1 : r, true)
      : undefined;
    if (to === undefined) return;
    e.preventDefault();
    if (to) focusAt(to[0], to[1]);
  };

  return (
    <div className={cn('flex flex-col gap-3', className)}>
      <div className="flex items-center justify-between gap-3">
        <SegmentedControl
          label={t.kanaScript}
          options={[
            { value: 'hiragana', label: t.kanaHiragana },
            { value: 'katakana', label: t.kanaKatakana },
          ]}
          value={script}
          onValueChange={(v) => setScript(v as KanaScript)}
          disabled={disabled}
        />
        <IconButton label={t.kanaBackspace} icon={Delete} variant="outline" disabled={disabled} onClick={() => value && setValue(Array.from(value).slice(0, -1).join(''))} />
      </div>
      <div role="grid" aria-label={label ?? t.kanaKeypad} aria-disabled={disabled || undefined} className="grid gap-1">
        {GOJUON.map((keys, r) => (
          <div key={r} role="row" className="grid grid-cols-5 gap-1">
            {keys.map((k, c) => {
              const id = `${r}-${c}`;
              if (!k) return <div key={id} role="gridcell" />;
              // 표시를 달 수 없는 때는 흐리게 — disabled 대신 aria-disabled 라 방향키로는 그대로 지나간다
              const inert = disabled || ('mark' in k && applyMark(value, k.mark) === null);
              return (
                <div key={id} role="gridcell">
                  <Button
                    ref={(el) => {
                      if (el) refs.current.set(id, el as HTMLButtonElement);
                      else refs.current.delete(id);
                    }}
                    variant="secondary"
                    block
                    tabIndex={pos[0] === r && pos[1] === c ? 0 : -1}
                    aria-disabled={inert || undefined}
                    aria-label={'mark' in k ? markName[k.mark] : k.ch === 'ー' ? t.kanaLong : undefined}
                    onFocus={() => setPos([r, c])}
                    onKeyDown={(e) => onKey(e as KeyboardEvent<HTMLButtonElement>, r, c)}
                    onClick={() => !inert && press(k)}
                    className={cn('px-0!', inert && 'cursor-not-allowed opacity-(--state-disabled)')}
                  >
                    <span aria-hidden={'mark' in k || undefined} lang="ja" className="jp text-headline">
                      {'mark' in k ? MARK_FACE[k.mark] : face(k.ch)}
                    </span>
                  </Button>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
