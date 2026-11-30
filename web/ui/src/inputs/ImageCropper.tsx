'use client';
import { RotateCcw, RotateCw } from 'lucide-react';
import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from 'react';
import { Button } from '../actions/Button.tsx';
import { IconButton } from '../actions/IconButton.tsx';
import { Skeleton } from '../feedback/Skeleton.tsx';
import { cn } from '../lib/cn.ts';
import { fill } from '../lib/uiText.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';
import { useControllable } from './hooks.ts';
import { Slider } from './Slider.tsx';

export type CropRotation = 0 | 90 | 180 | 270;

/** 자르기 상태 — 화면 크기와 상관없이 같은 결과가 나오게 그림 기준의 비율로 둔다 */
export interface CropState {
  /** 틀 가운데에 오는 원본 그림의 점 (0~1, 왼쪽 위가 0) */
  x: number;
  y: number;
  /** 틀을 꽉 채운 크기가 1 */
  zoom: number;
  /** 시계 방향 */
  rotation: CropRotation;
}

/** 원본 그림 픽셀 기준의 자를 칸 (돌리기 전 그림에서의 자리) — 서버에서 다시 자를 때 그대로 쓴다 */
export interface CropRect {
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: CropRotation;
}

export interface Size {
  width: number;
  height: number;
}

export const DEFAULT_CROP: CropState = { x: 0.5, y: 0.5, zoom: 1, rotation: 0 };

const turned = (r: CropRotation) => r === 90 || r === 270;

/** 원본의 비율 점 → 돌린 그림의 비율 점 */
export function toRotated(p: { x: number; y: number }, r: CropRotation): { x: number; y: number } {
  if (r === 90) return { x: 1 - p.y, y: p.x };
  if (r === 180) return { x: 1 - p.x, y: 1 - p.y };
  if (r === 270) return { x: p.y, y: 1 - p.x };
  return { x: p.x, y: p.y };
}

/** 돌린 그림의 비율 점 → 원본의 비율 점 */
export function fromRotated(p: { x: number; y: number }, r: CropRotation): { x: number; y: number } {
  if (r === 90) return { x: p.y, y: 1 - p.x };
  if (r === 180) return { x: 1 - p.x, y: 1 - p.y };
  if (r === 270) return { x: 1 - p.y, y: p.x };
  return { x: p.x, y: p.y };
}

/** 틀 안에 그릴 크기 — 돌린 그림이 틀을 빈틈없이 덮는 배율(cover) × zoom */
export function cropScale(image: Size, frame: Size, s: Pick<CropState, 'zoom' | 'rotation'>): { scale: number; width: number; height: number } {
  const w = turned(s.rotation) ? image.height : image.width;
  const h = turned(s.rotation) ? image.width : image.height;
  const scale = Math.max(frame.width / w, frame.height / h) * s.zoom;
  return { scale, width: w * scale, height: h * scale };
}

/** 틀 밖으로 빈 곳이 보이지 않게 가운데 점과 확대를 가둔다 */
export function clampCrop(s: CropState, image: Size, frame: Size, minZoom = 1, maxZoom = 3): CropState {
  const zoom = Math.min(maxZoom, Math.max(minZoom, s.zoom));
  const d = cropScale(image, frame, { zoom, rotation: s.rotation });
  const c = toRotated(s, s.rotation);
  const hx = d.width > 0 ? Math.min(0.5, frame.width / (2 * d.width)) : 0.5;
  const hy = d.height > 0 ? Math.min(0.5, frame.height / (2 * d.height)) : 0.5;
  const r = fromRotated({ x: Math.min(1 - hx, Math.max(hx, c.x)), y: Math.min(1 - hy, Math.max(hy, c.y)) }, s.rotation);
  return { x: r.x, y: r.y, zoom, rotation: s.rotation };
}

/** 화면에서 dx · dy 픽셀 끈 만큼 옮긴다 (그림이 손가락을 따라간다) */
export function panCrop(s: CropState, dx: number, dy: number, image: Size, frame: Size, minZoom = 1, maxZoom = 3): CropState {
  const d = cropScale(image, frame, s);
  if (!d.width || !d.height) return s;
  const c = toRotated(s, s.rotation);
  const p = fromRotated({ x: c.x - dx / d.width, y: c.y - dy / d.height }, s.rotation);
  return clampCrop({ ...s, ...p }, image, frame, minZoom, maxZoom);
}

/** 원본 픽셀 기준의 자를 칸. 틀 비율(aspect = 너비 / 높이)만 있으면 화면 크기와 상관없다 */
export function cropRect(s: CropState, image: Size, aspect: number): CropRect {
  const frame = { width: aspect, height: 1 };
  const d = cropScale(image, frame, s);
  const c = toRotated(s, s.rotation);
  // 돌린 그림 픽셀에서의 칸
  const rw = frame.width / d.scale;
  const rh = frame.height / d.scale;
  const W = turned(s.rotation) ? image.height : image.width;
  const H = turned(s.rotation) ? image.width : image.height;
  const left = c.x * W - rw / 2;
  const top = c.y * H - rh / 2;
  // 네 모서리를 원본으로 되돌려 감싸는 칸
  const corners = [
    [left, top],
    [left + rw, top],
    [left, top + rh],
    [left + rw, top + rh],
  ].map(([u, v]) => fromRotated({ x: u! / W, y: v! / H }, s.rotation));
  const xs = corners.map((p) => p.x * image.width);
  const ys = corners.map((p) => p.y * image.height);
  const round = (n: number) => Math.round(n * 1000) / 1000;
  return { x: round(Math.min(...xs)), y: round(Math.min(...ys)), width: round(Math.max(...xs) - Math.min(...xs)), height: round(Math.max(...ys) - Math.min(...ys)), rotation: s.rotation };
}

export interface CropOutput {
  /** 기본 image/png */
  type?: 'image/png' | 'image/jpeg' | 'image/webp';
  /** jpeg · webp 품질 0~1 */
  quality?: number;
  /** 결과 그림의 최대 너비(px). 자른 칸이 더 작으면 그대로 */
  maxWidth?: number;
}

/**
 * 자른 그림을 만든다 — 누르는 순간에만 부른다(그리는 중에는 만들지 않는다). 다른 도메인 그림은 crossOrigin 이 없으면 브라우저가 막아 null.
 * 돌린 그림 그대로 잘라 결과는 돌아간 모양이다
 */
export async function cropToBlob(img: HTMLImageElement, rect: CropRect, { type = 'image/png', quality, maxWidth }: CropOutput = {}): Promise<Blob | null> {
  const t = turned(rect.rotation);
  const outW0 = t ? rect.height : rect.width;
  const outH0 = t ? rect.width : rect.height;
  const k = maxWidth && outW0 > maxWidth ? maxWidth / outW0 : 1;
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(outW0 * k));
  canvas.height = Math.max(1, Math.round(outH0 * k));
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const W = t ? img.naturalHeight : img.naturalWidth;
  const H = t ? img.naturalWidth : img.naturalHeight;
  // 돌린 그림 좌표에서 칸의 왼쪽 위
  const tl = toRotated({ x: rect.x / img.naturalWidth, y: rect.y / img.naturalHeight }, rect.rotation);
  const br = toRotated({ x: (rect.x + rect.width) / img.naturalWidth, y: (rect.y + rect.height) / img.naturalHeight }, rect.rotation);
  const left = Math.min(tl.x, br.x) * W;
  const top = Math.min(tl.y, br.y) * H;
  ctx.scale(k, k);
  ctx.translate(-left, -top);
  ctx.translate(W / 2, H / 2);
  ctx.rotate((rect.rotation * Math.PI) / 180);
  ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
  try {
    return await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));
  } catch {
    return null;
  }
}

export interface ImageCropperProps {
  src: string;
  /** 그림 설명 */
  alt: string;
  /** 틀 비율 = 너비 / 높이 (기본 1, 프로필 사진) */
  aspect?: number;
  /** round = 동그란 틀 (프로필 사진) — 결과는 네모 그대로 */
  shape?: 'rect' | 'round';
  value?: CropState;
  defaultValue?: CropState;
  onValueChange?: (state: CropState) => void;
  /** 자를 칸이 바뀔 때마다 (원본 픽셀) — 그림을 불러온 뒤부터 */
  onCropChange?: (rect: CropRect) => void;
  minZoom?: number;
  maxZoom?: number;
  /** 주면 「적용」 버튼이 생기고, 누를 때만 자른 그림(Blob)을 만들어 넘긴다 */
  onApply?: (result: { blob: Blob; rect: CropRect }) => void;
  /** 자른 그림을 만들지 못했을 때 (다른 도메인 그림 등) */
  onApplyError?: () => void;
  applyLabel?: string;
  output?: CropOutput;
  /** 다른 도메인 그림을 자르려면 'anonymous' (그 서버가 허락해야 한다) */
  crossOrigin?: 'anonymous' | 'use-credentials';
  /** 자를 영역의 읽어 주는 이름 */
  label?: string;
  disabled?: boolean;
  className?: string;
}

const KEY_STEP = 8; // space.2 — 화살표 한 번에 옮기는 픽셀
const ZOOM_STEP = 0.1;

/**
 * 그림 자르기 — 정해진 비율의 틀 안에서 그림을 끌어 옮기고(한 손가락 · 마우스), 두 손가락 · 휠 · Slider 로 확대하고, 90° 씩 돌린다.
 * 키보드는 자를 영역에서 화살표(Shift 는 크게)로 옮기고 + − 로 확대. 결과는 원본 픽셀 기준 칸(onCropChange)이고, 그림 파일은 「적용」을 누를 때만 만든다
 */
export function ImageCropper({
  src,
  alt,
  aspect = 1,
  shape = 'rect',
  value: valueProp,
  defaultValue = DEFAULT_CROP,
  onValueChange,
  onCropChange,
  minZoom = 1,
  maxZoom = 3,
  onApply,
  onApplyError,
  applyLabel,
  output,
  crossOrigin,
  label,
  disabled,
  className,
}: ImageCropperProps) {
  const t = useUiText();
  const hintId = useId();
  const [state, setStateRaw] = useControllable(valueProp, defaultValue, onValueChange);
  const [natural, setNatural] = useState<Size | null>(null);
  const [frame, setFrame] = useState<Size | null>(null);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const frameRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<number | null>(null);
  const latest = useRef(state);
  latest.current = state;

  const set = (next: CropState) => {
    const s = natural && frame ? clampCrop(next, natural, frame, minZoom, maxZoom) : next;
    setStateRaw(s);
  };

  // 틀 크기는 화면이 뜬 뒤에만 잰다 — 첫 그림(서버 · 브라우저)은 CSS 로 꽉 채워 같게 그린다
  useLayoutEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const measure = () => setFrame({ width: el.clientWidth, height: el.clientHeight });
    measure();
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null;
    ro?.observe(el);
    return () => ro?.disconnect();
  }, []);
  // 이미 받아 둔 그림은 load 가 하이드레이션 전에 끝나 놓칠 수 있다
  useEffect(() => {
    const img = imgRef.current;
    setFailed(false);
    if (img?.complete && img.naturalWidth) setNatural({ width: img.naturalWidth, height: img.naturalHeight });
    else setNatural(null);
  }, [src]);

  const rect = natural ? cropRect(state, natural, aspect) : null;
  const rectKey = rect ? `${rect.x},${rect.y},${rect.width},${rect.height},${rect.rotation}` : '';
  const onCrop = useRef(onCropChange);
  onCrop.current = onCropChange;
  useEffect(() => {
    if (rect) onCrop.current?.(rect);
    // 칸의 값이 바뀔 때만 알린다
  }, [rectKey]);

  const setRef = useRef(set);
  setRef.current = set;
  // 휠 확대 — 문서가 같이 구르지 않게 passive 가 아닌 리스너로 막는다
  useEffect(() => {
    const el = frameRef.current;
    if (!el || disabled) return;
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      const s = latest.current;
      // 휠 한 칸(약 100)에 0.2배쯤 — 트랙패드의 잦은 작은 값도 매끄럽게 이어지도록 지수로
      setRef.current({ ...s, zoom: s.zoom * Math.exp(-e.deltaY / 500) });
    };
    el.addEventListener('wheel', wheel, { passive: false });
    return () => el.removeEventListener('wheel', wheel);
  }, [disabled]);
  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (disabled || !natural) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    pinch.current = null;
    setDragging(true);
  };
  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const prev = pointers.current.get(e.pointerId);
    if (!prev || !natural || !frame) return;
    const now = { x: e.clientX, y: e.clientY };
    pointers.current.set(e.pointerId, now);
    const pts = [...pointers.current.values()];
    if (pts.length >= 2) {
      // 두 손가락 — 사이 거리의 비율만큼 확대
      const dist = Math.hypot(pts[0]!.x - pts[1]!.x, pts[0]!.y - pts[1]!.y);
      if (pinch.current) set({ ...latest.current, zoom: latest.current.zoom * (dist / pinch.current) });
      pinch.current = dist;
      return;
    }
    set(panCrop(latest.current, now.x - prev.x, now.y - prev.y, natural, frame, minZoom, maxZoom));
  };
  const onPointerEnd = (e: ReactPointerEvent<HTMLDivElement>) => {
    pointers.current.delete(e.pointerId);
    pinch.current = null;
    if (pointers.current.size === 0) setDragging(false);
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (disabled || !natural || !frame) return;
    const step = e.shiftKey ? KEY_STEP * 4 : KEY_STEP;
    const move = { ArrowLeft: [step, 0], ArrowRight: [-step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] }[e.key];
    if (move) {
      e.preventDefault();
      // 화살표는 「틀을 그 쪽으로 옮긴다」 — 그림은 반대로 움직인다
      set(panCrop(state, move[0]!, move[1]!, natural, frame, minZoom, maxZoom));
    } else if (e.key === '+' || e.key === '=') {
      e.preventDefault();
      set({ ...state, zoom: state.zoom + ZOOM_STEP });
    } else if (e.key === '-' || e.key === '_') {
      e.preventDefault();
      set({ ...state, zoom: state.zoom - ZOOM_STEP });
    }
  };

  // hako-debt: 90° 단계로만 돌린다, 기운 사진 바로잡기가 필요해지면 각도 Slider 와 회전된 칸을 덮는 배율 계산을 더한다
  const rotate = (dir: 1 | -1) => set({ ...state, rotation: (((state.rotation + dir * 90) % 360) + 360) % 360 as CropRotation });

  const apply = async () => {
    const img = imgRef.current;
    if (!img || !rect || !onApply) return;
    setBusy(true);
    const blob = await cropToBlob(img, rect, output).catch(() => null);
    setBusy(false);
    if (blob) onApply({ blob, rect });
    else onApplyError?.();
  };

  // 270° → 0° 로 갈 때 거꾸로 세 바퀴 돌지 않게, 보이는 각도는 직전 각도에서 가장 가까운 같은 방향으로 둔다
  const spin = useRef<number>(state.rotation);
  const deg = state.rotation + 360 * Math.round((spin.current - state.rotation) / 360);
  spin.current = deg;

  // 그림 자리 — 재기 전에는 CSS(object-cover)로 틀을 채우고, 잰 뒤에는 돌림 · 확대 · 옮김을 transform 으로
  const placed = natural && frame && frame.width > 0 ? cropScale(natural, frame, state) : null;
  let imgStyle: CSSProperties | undefined;
  if (placed && natural && frame) {
    const c = toRotated(state, state.rotation);
    const cx = frame.width / 2 - c.x * placed.width + placed.width / 2;
    const cy = frame.height / 2 - c.y * placed.height + placed.height / 2;
    const w = natural.width * placed.scale;
    const h = natural.height * placed.scale;
    imgStyle = { width: w, height: h, maxWidth: 'none', transform: `translate(${cx - w / 2}px, ${cy - h / 2}px) rotate(${deg}deg)` };
  }

  return (
    <div className={cn('flex min-w-0 flex-col gap-3', disabled && 'opacity-(--state-disabled)', className)}>
      <div
        ref={frameRef}
        role="group"
        aria-label={label ?? t.cropArea}
        aria-describedby={hintId}
        aria-disabled={disabled || undefined}
        tabIndex={disabled ? -1 : 0}
        onKeyDown={onKey}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        style={{ aspectRatio: String(aspect) }}
        className={cn(
          'relative w-full touch-none overflow-hidden bg-surface-2 outline-offset-2 select-none focus-visible:outline-2 focus-visible:outline-focus',
          shape === 'round' ? 'rounded-full' : 'rounded-md',
          !disabled && natural && (dragging ? 'cursor-grabbing' : 'cursor-grab'),
        )}
      >
        {!natural && !failed && <Skeleton shape="rect" fill className="absolute inset-0" />}
        {!failed && (
          <img
            ref={imgRef}
            src={src}
            alt={alt}
            crossOrigin={crossOrigin}
            draggable={false}
            onLoad={(e) => setNatural({ width: e.currentTarget.naturalWidth, height: e.currentTarget.naturalHeight })}
            onError={() => setFailed(true)}
            style={imgStyle}
            className={cn(
              'pointer-events-none absolute top-0 left-0 origin-center',
              !imgStyle && 'size-full object-cover',
              !natural && 'opacity-0',
              // 돌릴 때만 스르륵 — 끄는 동안에는 손가락을 바로 따라간다 (동작 줄이기는 styles.css 가 transform 전환을 끈다)
              !dragging && 'transition-transform duration-base ease-standard',
            )}
          />
        )}
        {failed && <span className="absolute inset-0 grid place-items-center p-4 text-center text-caption text-text-muted">{fill(t.imageFailed, { alt })}</span>}
      </div>
      <span id={hintId} className="sr-only">
        {t.cropHint}
      </span>
      <div className="flex min-w-0 flex-wrap items-end gap-2">
        <Slider
          className="min-w-0 flex-1"
          label={t.cropZoom}
          min={minZoom}
          max={maxZoom}
          step={ZOOM_STEP}
          value={Math.round(state.zoom * 10) / 10}
          onValueChange={(z) => set({ ...state, zoom: z })}
          format={(z) => `${z.toFixed(1)}×`}
          disabled={disabled || !natural}
        />
        <IconButton label={t.cropRotateLeft} icon={RotateCcw} variant="ghost" onClick={() => rotate(-1)} disabled={disabled || !natural} />
        <IconButton label={t.cropRotateRight} icon={RotateCw} variant="ghost" onClick={() => rotate(1)} disabled={disabled || !natural} />
        <Button variant="ghost" onClick={() => set({ ...DEFAULT_CROP })} disabled={disabled || !natural}>
          {t.cropReset}
        </Button>
        {onApply && (
          <Button variant="primary" onClick={apply} loading={busy} disabled={disabled || !natural || failed}>
            {applyLabel ?? t.cropApply}
          </Button>
        )}
      </div>
    </div>
  );
}
