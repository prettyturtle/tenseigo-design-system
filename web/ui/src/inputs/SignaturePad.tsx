'use client';
import { RotateCcw, Undo2 } from 'lucide-react';
import { useEffect, useId, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { Button } from '../actions/Button.tsx';
import { announce } from '../lib/announce.ts';
import { cn } from '../lib/cn.ts';
import { haptic } from '../lib/haptics.ts';
import { modeVars } from '../lib/modeVars.ts';
import { useControllable } from '../lib/useControllable.ts';
import { fill } from '../lib/uiText.ts';
import { useTheme } from '../theme/ThemeProvider.tsx';
import { useUiText } from '../theme/UiTextProvider.tsx';
import { SegmentedControl } from './SegmentedControl.tsx';
import { FieldFrame, fieldBoxClass, TextField, type FieldStatus } from './TextField.tsx';

/** 획의 한 점 — x · y 는 칸 폭 · 높이에 대한 비율(0~1)이라 칸 크기가 바뀌어도 같은 서명이다. p 는 누른 힘(0~1) */
export interface SignaturePoint {
  x: number;
  y: number;
  p: number;
}
export type SignatureStroke = SignaturePoint[];
export type SignatureMode = 'draw' | 'type';
/** 서명 상태 — onValueChange 의 detail 과 같은 모양. value · defaultValue 로 넘기면 그 서명을 다시 보여 준다 (고치기 화면) */
export interface SignatureValue {
  mode: SignatureMode;
  strokes: SignatureStroke[];
  typed: string;
}

// 펜 굵기(CSS px) — 그리는 선의 굵기라 화면 토큰이 아니다. 힘을 받으면 0.6 ~ 1.4 배
const INK = 2.5;

/** 누른 힘에 따른 선 굵기 — 힘을 모르는 손가락 · 마우스는 0.5 로 와서 기본 굵기 */
export const inkWidth = (p: number, base = INK) => base * (0.6 + 0.8 * Math.min(1, Math.max(0, p)));

/** 화면 좌표를 칸 안 비율로 — 칸 밖으로 나가도 0~1 로 가둔다 */
export function toSignaturePoint(clientX: number, clientY: number, rect: { left: number; top: number; width: number; height: number }, p: number): SignaturePoint {
  const clamp = (v: number) => Math.min(1, Math.max(0, v));
  return { x: clamp((clientX - rect.left) / rect.width), y: clamp((clientY - rect.top) / rect.height), p };
}

/** 획들을 캔버스에 그린다 (w · h 는 CSS px, ctx 는 이미 배율을 건 상태). 점 하나는 동그라미, 나머지는 가운데점을 잇는 곡선 */
export function drawStrokes(ctx: CanvasRenderingContext2D, strokes: readonly SignatureStroke[], w: number, h: number, ink: string): void {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = ink;
  ctx.strokeStyle = ink;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const s of strokes) {
    if (s.length === 1) {
      ctx.beginPath();
      ctx.arc(s[0]!.x * w, s[0]!.y * h, inkWidth(s[0]!.p) / 2, 0, Math.PI * 2);
      ctx.fill();
      continue;
    }
    for (let i = 1; i < s.length; i++) {
      const a = s[i - 1]!;
      const b = s[i]!;
      const prev = s[i - 2] ?? a;
      ctx.lineWidth = inkWidth((a.p + b.p) / 2);
      ctx.beginPath();
      ctx.moveTo(((prev.x + a.x) / 2) * w, ((prev.y + a.y) / 2) * h);
      ctx.quadraticCurveTo(a.x * w, a.y * h, ((a.x + b.x) / 2) * w, ((a.y + b.y) / 2) * h);
      ctx.stroke();
    }
  }
}

/** 긋던 획을 끝낸 뒤의 획들 — 손을 떼면(up) 더하고, 시스템이 끊으면(cancel — 손바닥 · 제스처) 버린다. 바뀌지 않으면 null */
export function endStroke(strokes: readonly SignatureStroke[], live: SignatureStroke | null, how: 'up' | 'cancel'): SignatureStroke[] | null {
  return live && how === 'up' ? [...strokes, live] : null;
}

/** 이름 입력 서명 — 칸 가운데에 이름을 쓴다 */
function drawTyped(ctx: CanvasRenderingContext2D, name: string, w: number, h: number, ink: string, font: string) {
  ctx.clearRect(0, 0, w, h);
  if (!name.trim()) return;
  ctx.fillStyle = ink;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  let size = h * 0.4;
  ctx.font = `italic ${size}px ${font}`;
  // 칸 폭의 90% 를 넘으면 줄인다
  const width = ctx.measureText(name).width;
  if (width > w * 0.9) size *= (w * 0.9) / width;
  ctx.font = `italic ${size}px ${font}`;
  ctx.fillText(name, w / 2, h / 2);
}

export interface SignaturePadProps {
  label: string;
  hideLabel?: boolean;
  /** 서명 상태(제어) — 바뀐 상태는 onValueChange 의 detail 로 받아 다시 넘긴다 */
  value?: SignatureValue;
  /** 처음 서명 (비제어) — 저장해 둔 서명을 고칠 때 */
  defaultValue?: Partial<SignatureValue>;
  /**
   * 서명이 바뀔 때(획을 다 그었을 때 · 되돌리기 · 초기화 · 이름 입력) — 투명 바탕 PNG(data URL, 칸의 2배 크기). 비었거나 칸이 그려지지 않았으면(0×0) null.
   * 잉크는 화면 모드와 상관없이 밝은 화면의 글자색이라 문서에 그대로 쓸 수 있다
   */
  onValueChange?: (png: string | null, detail: SignatureValue) => void;
  /** 이름 입력으로 대신하기 (그리기 어려운 사람 · 키보드 · 화면 읽기). 기본 true */
  allowTyped?: boolean;
  defaultMode?: SignatureMode;
  help?: ReactNode;
  reserveHelp?: boolean;
  /** 꼭 받아야 하는데 비었으면 error + help 로 알린다 (부모가 정한다) */
  status?: FieldStatus;
  disabled?: boolean;
  /** 폼에 보낼 이름 — PNG data URL 을 숨은 칸으로 */
  name?: string;
  labelHelp?: ReactNode;
  className?: string;
}

/**
 * 서명 칸 — 손가락 · 펜 · 마우스로 그린다(펜은 누른 힘만큼 굵게). 한 획 되돌리기 · 초기화, 결과는 PNG 로 onValueChange 에.
 * 그리기 어려우면 「이름 입력」으로 바꿔 이름을 치면 같은 칸에 이름이 쓰이고 그것이 서명 그림이 된다 — 키보드 · 화면 읽기로도 끝까지 할 수 있다.
 */
export function SignaturePad({ label, hideLabel, value, defaultValue, onValueChange, allowTyped = true, defaultMode = 'draw', help, reserveHelp, status = 'default', disabled, name, labelHelp, className }: SignaturePadProps) {
  const t = useUiText();
  const { theme, season } = useTheme();
  const auto = useId();
  const labelId = `${auto}-label`;
  const helpId = `${auto}-help`;
  const [data, setData] = useControllable<SignatureValue>(value, { mode: defaultValue?.mode ?? defaultMode, strokes: defaultValue?.strokes ?? [], typed: defaultValue?.typed ?? '' });
  const { mode, strokes } = data;
  // 치는 중인 이름 — 서명(값)은 다 쳤을 때(onSettle) 바뀐다. 값이 밖에서 바뀌면 따라간다
  const [typed, setTyped] = useState(data.typed);
  useEffect(() => setTyped(data.typed), [data.typed]);
  const [png, setPng] = useState('');
  const canvas = useRef<HTMLCanvasElement>(null);
  const live = useRef<SignatureStroke | null>(null);
  const strokesRef = useRef(strokes);
  strokesRef.current = strokes;
  const frame = useRef(0);
  const empty = mode === 'draw' ? strokes.length === 0 : !typed.trim();

  /** 캔버스 크기를 칸에 맞추고(기기 배율) 다시 그린다 */
  const paint = () => {
    const el = canvas.current;
    const ctx = el?.getContext('2d');
    if (!el || !ctx) return;
    const { width: w, height: h } = el.getBoundingClientRect();
    const dpr = devicePixelRatio || 1;
    if (el.width !== Math.round(w * dpr) || el.height !== Math.round(h * dpr)) {
      el.width = Math.round(w * dpr);
      el.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const cs = getComputedStyle(el);
    if (mode === 'type') drawTyped(ctx, typed, w, h, cs.color, cs.fontFamily);
    else drawStrokes(ctx, live.current ? [...strokesRef.current, live.current] : strokesRef.current, w, h, cs.color);
  };
  // 칸 크기가 바뀔 때 부르는 그리기는 늘 마지막 상태로
  const paintRef = useRef(paint);
  paintRef.current = paint;
  const schedule = () => {
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => paintRef.current());
  };

  // 칸이 한 번이라도 그려졌나 — 0×0(숨은 탭 · 접힌 칸)에서는 PNG 를 못 만들어, 크기가 처음 생길 때 한 번 다시 만든다 (1px 바뀔 때마다 다시 굽지 않게)
  const [sized, setSized] = useState(false);
  useEffect(() => {
    const el = canvas.current;
    const ro =
      el && typeof ResizeObserver === 'function'
        ? new ResizeObserver(() => {
            schedule();
            const { width, height } = el.getBoundingClientRect();
            if (width > 0 && height > 0) setSized(true);
          })
        : null;
    if (ro && el) ro.observe(el);
    return () => {
      ro?.disconnect();
      cancelAnimationFrame(frame.current);
    };
  }, []);
  // 그림이 바뀌거나 화면 모드가 바뀌면(잉크 색) 다시 그린다
  useEffect(schedule, [mode, strokes, typed, theme, season]);

  /** 내보낼 PNG — 밝은 화면 글자색으로 칸의 2배 크기에 다시 그린다. 비었으면 null */
  const makePng = (nextMode: SignatureMode, nextStrokes: SignatureStroke[], nextTyped: string): string | null => {
    const el = canvas.current;
    const isEmpty = nextMode === 'draw' ? !nextStrokes.length : !nextTyped.trim();
    let out: string | null = null;
    const { width: w, height: h } = el?.getBoundingClientRect() ?? { width: 0, height: 0 };
    if (el && !isEmpty && w > 0 && h > 0) {
      const off = el.ownerDocument.createElement('canvas');
      off.width = Math.round(w * 2);
      off.height = Math.round(h * 2);
      const ctx = off.getContext('2d');
      const ink = String((modeVars('light', season) as Record<string, string>)['--color-text'] ?? getComputedStyle(el).color);
      if (ctx) {
        ctx.setTransform(2, 0, 0, 2, 0, 0);
        if (nextMode === 'type') drawTyped(ctx, nextTyped, w, h, ink, getComputedStyle(el).fontFamily);
        else drawStrokes(ctx, nextStrokes, w, h, ink);
        out = off.toDataURL('image/png');
      }
    }
    return out;
  };
  // 폼으로 보낼 PNG 는 값에서 — 넘겨받은 서명도 화면이 뜬 뒤 채운다
  // 폼으로 보낼 때(name)만 굽는다
  useEffect(() => {
    if (name) setPng(makePng(mode, strokes, data.typed) ?? '');
  }, [name, mode, strokes, data.typed, season, sized]);

  const exportPng = (nextMode: SignatureMode, nextStrokes: SignatureStroke[], nextTyped: string) => {
    const next = { mode: nextMode, strokes: nextStrokes, typed: nextTyped };
    setData(next);
    onValueChange?.(makePng(nextMode, nextStrokes, nextTyped), next);
  };

  const commit = (next: SignatureStroke[]) => {
    const was = strokesRef.current.length;
    strokesRef.current = next;
    exportPng('draw', next, typed);
    if (!was && next.length) announce(t.signatureDone);
  };

  const pointFrom = (e: PointerEvent<HTMLCanvasElement>) => toSignaturePoint(e.clientX, e.clientY, e.currentTarget.getBoundingClientRect(), e.pointerType === 'pen' ? e.pressure : 0.5);

  const onPointerDown = (e: PointerEvent<HTMLCanvasElement>) => {
    if (disabled || mode !== 'draw' || (e.pointerType === 'mouse' && e.button !== 0)) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    live.current = [pointFrom(e)];
    schedule();
  };
  const onPointerMove = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!live.current) return;
    // 빠르게 그을 때 브라우저가 묶어 보낸 점까지 — 곡선이 각지지 않게
    const events = typeof e.nativeEvent.getCoalescedEvents === 'function' ? e.nativeEvent.getCoalescedEvents() : [];
    const rect = e.currentTarget.getBoundingClientRect();
    const pts = events.length ? events.map((c) => toSignaturePoint(c.clientX, c.clientY, rect, e.pointerType === 'pen' ? c.pressure : 0.5)) : [pointFrom(e)];
    live.current.push(...pts);
    schedule();
  };
  const onPointerEnd = (how: 'up' | 'cancel') => {
    const next = endStroke(strokesRef.current, live.current, how);
    live.current = null;
    if (next) commit(next);
    else schedule();
  };

  const clear = () => {
    haptic('selection');
    live.current = null;
    if (mode === 'type') {
      setTyped('');
      exportPng('type', strokes, '');
    } else commit([]);
    announce(t.signatureCleared);
  };

  return (
    <FieldFrame label={label} hideLabel={hideLabel} labelId={labelId} helpId={helpId} help={help} reserveHelp={reserveHelp} status={status} disabled={disabled} labelHelp={labelHelp} group className={className}>
      {allowTyped && (
        <SegmentedControl
          label={t.signatureModeLabel}
          disabled={disabled}
          options={[
            { value: 'draw', label: t.signatureModeDraw },
            { value: 'type', label: t.signatureModeType },
          ]}
          value={mode}
          onValueChange={(v) => {
            exportPng(v as SignatureMode, strokes, typed);
          }}
          className="self-start"
        />
      )}
      {mode === 'type' && (
        <TextField
          label={t.signatureTypedLabel}
          value={typed}
          disabled={disabled}
          autoComplete="name"
          reserveHelp={false}
          onValueChange={setTyped}
          onSettle={(v) => exportPng('type', strokes, v)}
        />
      )}
      <div className={cn(fieldBoxClass({ status, disabled, autoHeight: true, inner: 'p-0' }), 'h-[calc(var(--size-touch)*4)] overflow-hidden')}>
        {/* 서명 줄 — 어디에 쓰면 되는지 보이는 꾸밈 */}
        <span aria-hidden className="pointer-events-none absolute inset-x-6 bottom-1/4 border-b border-dashed border-border-strong" />
        {empty && (
          <span aria-hidden className="pointer-events-none absolute inset-0 grid place-items-center text-body text-text-subtle">
            {t.signaturePlaceholder}
          </span>
        )}
        <canvas
          ref={canvas}
          role="img"
          aria-label={fill(t.signatureCanvas, { label })}
          aria-describedby={helpId}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={() => onPointerEnd('up')}
          onPointerCancel={() => onPointerEnd('cancel')}
          className={cn('relative block size-full text-text', mode === 'draw' && !disabled ? 'cursor-crosshair touch-none' : 'pointer-events-none')}
        />
      </div>
      <div className="flex gap-2">
        {mode === 'draw' && (
          <Button variant="ghost" size="sm" leadingIcon={Undo2} disabled={disabled || !strokes.length} onClick={() => commit(strokes.slice(0, -1))}>
            {t.signatureUndo}
          </Button>
        )}
        <Button variant="ghost" size="sm" leadingIcon={RotateCcw} disabled={disabled || empty} onClick={clear}>
          {t.signatureClear}
        </Button>
      </div>
      {name && <input type="hidden" name={name} value={png} />}
    </FieldFrame>
  );
}
