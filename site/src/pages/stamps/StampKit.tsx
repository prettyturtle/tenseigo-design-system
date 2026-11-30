/* 도장 문서 페이지 공용 도우미 (이 폴더 전용) — 다시 찍기 · 크기 고르기 · 도장 칸 */
import { Button } from '@tenseigo/ui/actions/Button';
import { Stamp, type StampDefinition, type StampTone } from '@tenseigo/ui/learning/Stamp';
import { cn } from '@tenseigo/ui/lib/cn';
import { usePress } from '@tenseigo/ui/lib/usePress';
import { RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { Example, Variant, VariantGrid, type ExampleCode } from '../../kit';

/** 다시 찍기 — key 를 바꿔 이전 움직임을 즉시 비우고 처음부터 다시 그린다 */
export function useReplay() {
  const [round, setRound] = useState(0);
  return [round, () => setRound((r) => r + 1)] as const;
}

export function ReplayButton({ onClick, label = '다시 찍기' }: { onClick: () => void; label?: string }) {
  return (
    <Button variant="secondary" size="sm" leadingIcon={RotateCcw} onClick={onClick}>
      {label}
    </Button>
  );
}

/** 작은 고르기 막대 — 고른 칸은 색만 바뀌어 폭이 그대로다 */
export function Choice<T extends string | number>({ label, value, options, onChange }: { label: string; value: T; options: { value: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex gap-1 rounded-md bg-surface-2 p-1">
      {options.map((o) => (
        <ChoiceItem key={String(o.value)} checked={o.value === value} onSelect={() => onChange(o.value)}>
          {o.label}
        </ChoiceItem>
      ))}
    </div>
  );
}

function ChoiceItem({ checked, onSelect, children }: { checked: boolean; onSelect: () => void; children: string }) {
  const { pressProps } = usePress<HTMLButtonElement>();
  return (
    <button
      type="button"
      role="radio"
      aria-checked={checked}
      onClick={onSelect}
      {...pressProps}
      className={cn(
        'hit-area pressable min-h-8 rounded-sm px-3 text-caption font-semibold outline-offset-2 focus-visible:outline-2 focus-visible:outline-focus',
        checked ? 'bg-surface text-text shadow-1' : 'text-text-muted',
      )}
    >
      {children}
    </button>
  );
}

export const SIZES = [
  { value: 64, label: '64' },
  { value: 96, label: '96' },
  { value: 132, label: '132' },
];

/** 도장 한 칸 — 누르면 그 도장만 다시 찍는다 */
export function StampTile({ stamp, size, round, delay = 0, tone, caption, selected, onSelect }: { stamp: StampDefinition; size: number; round: number; delay?: number; tone?: StampTone; caption?: string; selected?: boolean; onSelect?: () => void }) {
  const [own, replay] = useReplay();
  const { pressProps } = usePress<HTMLButtonElement>();
  return (
    <button
      type="button"
      aria-label={`${stamp.label} — 다시 찍기`}
      aria-pressed={onSelect ? !!selected : undefined}
      onClick={() => {
        replay();
        onSelect?.();
      }}
      {...pressProps}
      className={cn(
        'pressable flex min-w-0 cursor-pointer flex-col items-center justify-center gap-2 rounded-lg bg-bg p-4 outline-offset-2 focus-visible:outline-2 focus-visible:outline-focus',
        selected && 'shadow-[inset_0_0_0_2px_var(--color-accent-strong)]',
      )}
    >
      {/* 칸 높이는 가장 큰 크기(132)에 맞춰 고정 — 크기를 바꿔도 이웃 칸이 움직이지 않는다 */}
      <span className="grid min-h-36 w-full place-items-center">
        <Stamp key={`${round}-${own}`} stamp={stamp} size={size} delay={own ? 0 : delay} tone={tone} decorative className="h-auto max-w-full" />
      </span>
      <span className="w-full truncate text-center text-caption text-text-muted">{caption ?? stamp.label}</span>
    </button>
  );
}

/** 가족 갤러리 — 크기 고르기 + 모두 다시 찍기 + 칸 누르면 그 도장만 다시 */
export function FamilyDemo({ stamps, code, description }: { stamps: StampDefinition[]; code: string | ExampleCode; description?: string }) {
  const [round, replay] = useReplay();
  const [size, setSize] = useState(96);
  return (
    <Example align="stretch" code={code} description={description ?? '칸을 누르면 그 도장만, 아래 버튼은 모두 다시 찍습니다. 동작 줄이기를 켜면 다 그려진 모양이 페이드로만 나타납니다.'}>
      <div className="flex flex-wrap items-center gap-3">
        <Choice label="도장 크기" value={size} options={SIZES} onChange={setSize} />
        <span className="flex-1" />
        <ReplayButton onClick={replay} label="모두 다시 찍기" />
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
        {stamps.map((s, i) => (
          <StampTile key={s.id} stamp={s} size={size} round={round} delay={i * 160} />
        ))}
      </div>
    </Example>
  );
}

/** 크기·색 갤러리 (움직임 없이 다 찍힌 모양) */
export function SizeToneGrid({ stamp }: { stamp: StampDefinition }) {
  return (
    <VariantGrid columns={4}>
      <Variant label="size 48" note="목록 · 칸 안 표시">
        <Stamp stamp={stamp} size={48} animate={false} />
      </Variant>
      <Variant label="size 84" note="기본">
        <Stamp stamp={stamp} animate={false} />
      </Variant>
      <Variant label="tone text" note="먹색 · color.text">
        <Stamp stamp={stamp} tone="text" animate={false} />
      </Variant>
      <Variant label="tone accent" note="계절 포인트 · color.accentStrong">
        <Stamp stamp={stamp} tone="accent" animate={false} />
      </Variant>
    </VariantGrid>
  );
}
