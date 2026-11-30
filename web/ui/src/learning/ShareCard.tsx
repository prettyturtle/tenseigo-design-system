'use client';
import { Download, Share2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Button } from '../actions/Button.tsx';
import { cn } from '../lib/cn.ts';
import { fill } from '../lib/uiText.ts';
import { sealStampSet } from '../stamps/sets.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';
import type { StampDefinition } from './Stamp.tsx';

/** certificate = 상장 · diploma = 졸업장 · streak = 연속 등교 고비(7 · 30 · 100 · 365일) */
export type ShareCardVariant = 'certificate' | 'diploma' | 'streak';

// 카드 틀 — 3:4 고정. 화면에서는 폭에 맞춰 줄고, 이미지로는 scale 배로 그린다
const W = 300;
const H = 400;

const units = (ch: string) => (ch.codePointAt(0)! > 0xff ? 1 : 0.5);
const width = (s: string) => [...s].reduce((n, c) => n + units(c), 0);

/**
 * 글자 수로 줄을 나눈다 — 전각(한글·가나·한자) 1, 반각 0.5. 띄어쓰기에서 먼저 끊고, 한 낱말이 넘치면 글자에서 끊는다.
 * hako-debt: 글자 폭을 재지 않고 세므로 글꼴에 따라 줄 끝이 조금 남거나 모자란다 — 넘치는 문구가 나오면 measureText 로 바꾼다 (내보낼 때만 재면 하이드레이션은 그대로)
 */
export function wrapLines(text: string, maxUnits: number): string[] {
  const lines: string[] = [];
  let line = '';
  const push = () => {
    if (line) lines.push(line);
    line = '';
  };
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const next = line ? `${line} ${word}` : word;
    if (width(next) <= maxUnits) {
      line = next;
      continue;
    }
    push();
    if (width(word) <= maxUnits) {
      line = word;
      continue;
    }
    for (const c of word) {
      if (width(line + c) > maxUnits) push();
      line += c;
    }
  }
  push();
  return lines;
}

interface ShareNavigator {
  canShare?: (data: ShareData) => boolean;
  share?: (data: ShareData) => Promise<void>;
}

/** 파일을 공유할 수 있으면 공유 창, 아니면 내려받기 */
export function shareMethod(nav: ShareNavigator | undefined, file: File): 'share' | 'download' {
  return nav?.share && nav.canShare?.({ files: [file] }) ? 'share' : 'download';
}

/** 파일 이름 — 띄어쓰기와 파일 이름에 쓸 수 없는 글자는 - 로 */
export function shareFileName(name: string): string {
  const base = name.replace(/[\s\\/:*?"<>|]+/g, '-').replace(/^-+|-+$/g, '');
  return `${base || 'tenseigo'}.png`;
}

const fontOf = (cs: CSSStyleDeclaration) => `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;

/**
 * 화면에 그려진 카드 SVG 를 캔버스에 다시 그려 PNG 로. 색·굵기·글꼴은 계산된 스타일에서 읽으므로 토큰·모드·계절이 그대로 실린다.
 * 카드가 쓰는 요소(g · rect · path · line · text)만 안다 — 카드에 다른 요소를 넣으면 여기에도 더한다.
 */
async function svgToPng(svg: SVGSVGElement, scale: number): Promise<Blob> {
  const canvas = document.createElement('canvas');
  canvas.width = W * scale;
  canvas.height = H * scale;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('canvas 2d unavailable');
  // 캔버스는 아직 안 받은 글꼴을 기다리지 않고 대체 글꼴로 그린다 — 쓰는 글자의 글꼴을 먼저 받는다
  const texts = [...svg.querySelectorAll('text')];
  await Promise.all(texts.map((el) => document.fonts.load(fontOf(getComputedStyle(el)), el.textContent ?? '')));
  await document.fonts.ready;

  const paint = (cs: CSSStyleDeclaration, shape: Path2D | (() => void)) => {
    const draw = (mode: 'fill' | 'stroke') => (typeof shape === 'function' ? shape() : mode === 'fill' ? ctx.fill(shape) : ctx.stroke(shape));
    if (cs.fill !== 'none') {
      ctx.fillStyle = cs.fill;
      ctx.globalAlpha = Number(cs.opacity) * Number(cs.fillOpacity);
      draw('fill');
    }
    if (cs.stroke !== 'none' && typeof shape !== 'function') {
      ctx.strokeStyle = cs.stroke;
      ctx.globalAlpha = Number(cs.opacity) * Number(cs.strokeOpacity);
      ctx.lineWidth = parseFloat(cs.strokeWidth);
      ctx.lineCap = cs.strokeLinecap as CanvasLineCap;
      ctx.lineJoin = cs.strokeLinejoin as CanvasLineJoin;
      ctx.setLineDash(cs.strokeDasharray === 'none' ? [] : cs.strokeDasharray.split(/[\s,]+/).map(parseFloat));
      draw('stroke');
    }
  };
  const num = (el: Element, a: string) => parseFloat(el.getAttribute(a) ?? '0') || 0;

  const walk = (el: Element, parent: DOMMatrix) => {
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden') return;
    const t = el instanceof SVGGraphicsElement && !(el instanceof SVGSVGElement) ? el.transform.baseVal.consolidate() : null;
    const m = t ? parent.multiply(DOMMatrix.fromMatrix(t.matrix)) : parent;
    ctx.setTransform(m);
    switch (el.tagName.toLowerCase()) {
      case 'svg':
      case 'g':
        for (const child of el.children) walk(child, m);
        return;
      case 'path':
        return paint(cs, new Path2D(el.getAttribute('d') ?? ''));
      case 'rect': {
        const p = new Path2D();
        p.roundRect(num(el, 'x'), num(el, 'y'), num(el, 'width'), num(el, 'height'), num(el, 'rx'));
        return paint(cs, p);
      }
      case 'line': {
        const p = new Path2D();
        p.moveTo(num(el, 'x1'), num(el, 'y1'));
        p.lineTo(num(el, 'x2'), num(el, 'y2'));
        return paint(cs, p);
      }
      case 'text': {
        ctx.font = fontOf(cs);
        const anchor = cs.getPropertyValue('text-anchor');
        ctx.textAlign = anchor === 'middle' ? 'center' : anchor === 'end' ? 'right' : 'left';
        ctx.textBaseline = 'alphabetic';
        if ('letterSpacing' in ctx) ctx.letterSpacing = cs.letterSpacing === 'normal' ? '0px' : cs.letterSpacing;
        const text = el.textContent ?? '';
        return paint(cs, () => ctx.fillText(text, num(el, 'x'), num(el, 'y')));
      }
    }
  };
  walk(svg, new DOMMatrix().scale(scale));
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('toBlob failed'))), 'image/png'));
}

function download(file: File) {
  const url = URL.createObjectURL(file);
  const a = document.createElement('a');
  a.href = url;
  a.download = file.name;
  document.body.append(a);
  a.click();
  a.remove();
  // 바로 지우면 일부 브라우저가 받기 전에 주소를 잃는다
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const defaultSeal: Record<ShareCardVariant, StampDefinition> = { certificate: sealStampSet.shu, diploma: sealStampSet.iwai, streak: sealStampSet.kaikin };

export interface ShareCardProps {
  variant: ShareCardVariant;
  /** 받는 사람 (주인공 이름) */
  recipient: string;
  /** 제목. 기본은 변형별 사전 문구 (상장 · 졸업장 · 연속 등교 N일) */
  title?: string;
  /** 제목 위 일본어 한 줄 (예: 表彰状 · 卒業証書) */
  titleJa?: string;
  /** 본문 — 길면 줄을 나눈다 (5줄까지) */
  body?: string;
  /** 날짜 글자 — 부모가 화면 언어·시간대를 정해 만든 글자 (예: 2027년 3월 20일) */
  date?: string;
  /** 준 곳 (예: 하루노 중학교) */
  issuer?: string;
  /** streak 의 큰 숫자 */
  days?: number;
  /** 오른쪽 아래 도장. 기본 certificate 秀 · diploma 祝 · streak 皆勤. null 이면 없음 */
  seal?: StampDefinition | null;
  /** 이미지 파일 이름 (.png 는 붙는다). 기본은 제목 */
  fileName?: string;
  /** 공유 창에 함께 넘길 글 */
  shareText?: string;
  /** 이미지 배율 — 기본 4 (1200×1600) */
  scale?: number;
  onExport?: (how: 'share' | 'download') => void;
  onError?: (error: unknown) => void;
  className?: string;
}

type Status = 'idle' | 'busy' | 'saved' | 'shared' | 'failed';

/**
 * 축하 카드 — 상장 · 졸업장 · 연속 등교 고비를 고정된 틀(3:4)에 그리고, 사용자가 버튼을 누를 때만 PNG 로 만들어
 * 파일 공유가 되는 기기면 공유 창을, 아니면 내려받기를 연다. 그리는 동안 만드는 값이 없어 서버 그림과 첫 화면이 같다.
 */
export function ShareCard({
  variant,
  recipient,
  title,
  titleJa,
  body,
  date,
  issuer,
  days,
  seal,
  fileName,
  shareText,
  scale = 4,
  onExport,
  onError,
  className,
}: ShareCardProps) {
  const t = useUiText();
  const svgRef = useRef<SVGSVGElement>(null);
  const [status, setStatus] = useState<Status>('idle');
  // 공유 창을 쓸 수 있는지는 브라우저에서만 안다 — 첫 그림은 「이미지 저장」, 뜬 뒤에 바꾼다
  const [canShare, setCanShare] = useState(false);
  useEffect(() => {
    setCanShare(typeof navigator.canShare === 'function' && navigator.canShare({ files: [new File([''], 'probe.png', { type: 'image/png' })] }));
  }, []);

  const heading = title ?? (variant === 'certificate' ? t.shareCertificate : variant === 'diploma' ? t.shareDiploma : fill(t.shareStreak, { n: days ?? 0 }));
  const stamp = seal === undefined ? defaultSeal[variant] : seal;
  const streak = variant === 'streak';
  const lines = body ? wrapLines(body, 14).slice(0, 5) : [];
  const bodyTop = streak ? 284 : 206;

  async function exportCard() {
    const svg = svgRef.current;
    if (!svg || status === 'busy') return;
    setStatus('busy');
    try {
      const blob = await svgToPng(svg, scale);
      const file = new File([blob], shareFileName(fileName ?? heading), { type: 'image/png' });
      let how = shareMethod(navigator, file);
      if (how === 'share') {
        try {
          await navigator.share({ files: [file], title: heading, text: shareText });
        } catch (e) {
          if (e instanceof DOMException && e.name === 'AbortError') return setStatus('idle');
          // hako-debt: 이미지를 만드는 동안 누름의 유효 시간이 지나면(주로 Safari) 공유 창이 거절된다 — 내려받기로 바꾼다. 잦으면 화면이 뜬 뒤 미리 만들어 둔다
          if (!(e instanceof DOMException && e.name === 'NotAllowedError')) throw e;
          how = 'download';
          download(file);
        }
      } else download(file);
      setStatus(how === 'share' ? 'shared' : 'saved');
      onExport?.(how);
    } catch (e) {
      setStatus('failed');
      onError?.(e);
    }
  }

  const message = status === 'busy' ? t.shareBusy : status === 'saved' ? t.shareSaved : status === 'shared' ? t.shareShared : status === 'failed' ? t.shareFailed : '';
  const name = [titleJa, heading, recipient, ...lines, date, issuer].filter(Boolean).join(', ');

  return (
    <div className={cn('flex w-full max-w-sm flex-col items-center gap-3', className)}>
      <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={name} className="block h-auto w-full rounded-xl shadow-2">
        <rect x={0} y={0} width={W} height={H} rx={0} className="fill-bg" />
        <rect x={12} y={12} width={W - 24} height={H - 24} rx={12} strokeWidth={2} className="fill-surface stroke-accent-strong" />
        <rect x={20} y={20} width={W - 40} height={H - 40} rx={8} strokeWidth={variant === 'diploma' ? 1.5 : 1} className={cn('fill-none', variant === 'diploma' ? 'stroke-accent' : 'stroke-border')} />
        {titleJa && (
          <text x={W / 2} y={76} textAnchor="middle" fontSize={30} className="jp fill-text font-bold">
            {titleJa}
          </text>
        )}
        <text x={W / 2} y={titleJa ? 102 : 84} textAnchor="middle" fontSize={titleJa ? 13 : 26} className={titleJa ? 'fill-text-muted' : 'fill-text font-bold'}>
          {heading}
        </text>
        {streak ? (
          <>
            <text x={W / 2} y={212} textAnchor="middle" fontSize={88} className="fill-accent-strong font-bold tabular-nums">
              {days ?? 0}
            </text>
            <text x={W / 2} y={254} textAnchor="middle" fontSize={17} className="fill-text font-bold">
              {recipient}
            </text>
          </>
        ) : (
          <text x={W / 2} y={164} textAnchor="middle" fontSize={22} className="fill-text font-bold">
            {recipient}
          </text>
        )}
        {lines.map((l, i) => (
          <text key={i} x={W / 2} y={bodyTop + i * 24} textAnchor="middle" fontSize={15} className="fill-text">
            {l}
          </text>
        ))}
        {date && (
          <text x={40} y={issuer ? 336 : 356} fontSize={13} className="fill-text-muted">
            {date}
          </text>
        )}
        {issuer && (
          <text x={40} y={358} fontSize={15} className="fill-text font-bold">
            {issuer}
          </text>
        )}
        {stamp && (
          // 도장 정의(100×100 path)를 그대로 쓴다 — 중첩 svg · CSS 회전은 캔버스로 옮기기 어려워 transform 속성으로 놓는다
          <g transform={`translate(204 294) rotate(${stamp.tilt ?? 0} 32 32) scale(0.64)`} className="text-(--stamp-correct)">
            {stamp.strokes.map((s, i) => (
              <path
                key={i}
                d={s.d}
                fill="none"
                stroke="currentColor"
                strokeWidth={s.width}
                strokeLinecap="round"
                strokeLinejoin="round"
                className={s.width !== undefined ? undefined : s.weight === 'fine' ? '[stroke-width:var(--stamp-stroke-fine)]' : '[stroke-width:var(--stamp-stroke)]'}
              />
            ))}
          </g>
        )}
      </svg>
      <Button variant="secondary" leadingIcon={canShare ? Share2 : Download} loading={status === 'busy'} onClick={exportCard}>
        {canShare ? t.shareShare : t.shareSave}
      </Button>
      <p aria-live="polite" className={cn('min-h-(--type-caption-line-height) text-caption', status === 'failed' ? 'text-danger' : 'text-text-muted')}>
        {message}
      </p>
    </div>
  );
}
