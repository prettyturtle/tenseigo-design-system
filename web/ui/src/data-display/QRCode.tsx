'use client';
import qrcode from 'qrcode-generator';
import { useMemo, type CSSProperties } from 'react';
import { cn } from '../lib/cn.ts';
import { modeVars } from '../lib/modeVars.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';

/** 오류 정정 수준 — 높을수록 가려지거나 더러워져도 읽히지만 칸이 촘촘해진다 */
export type QRLevel = 'L' | 'M' | 'Q' | 'H';

/** 둘레 빈 칸(quiet zone) — QR 규격의 최소 4칸 */
export const QR_QUIET_ZONE = 4;

/** 한글·가나도 읽히게 UTF-8 바이트를 글자 하나씩으로 — 라이브러리의 기본 변환은 글자마다 아래 8비트만 쓴다 */
export function utf8Binary(text: string): string {
  let out = '';
  for (const b of new TextEncoder().encode(text)) out += String.fromCharCode(b);
  return out;
}

/** 가장 큰 40형에 담을 수 있는 바이트 수 (바이트 방식) — 한글 · 가나는 한 글자 3바이트 */
export const QR_MAX_BYTES: Record<QRLevel, number> = { L: 2953, M: 2331, Q: 1663, H: 1273 };

/** 이 수준의 QR 에 담을 수 있는 길이인가 */
export const qrFits = (text: string, level: QRLevel = 'M') => utf8Binary(text).length <= QR_MAX_BYTES[level];

/** 칸 배열 (true = 검은 칸). 크기는 글 길이에 맞춰 자동으로 정한다. 담을 수 없을 만큼 길면 던진다 — 먼저 qrFits 로 거른다 */
export function qrMatrix(text: string, level: QRLevel = 'M'): boolean[][] {
  const qr = qrcode(0, level);
  qr.addData(utf8Binary(text), 'Byte');
  qr.make();
  const n = qr.getModuleCount();
  return Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => qr.isDark(r, c)));
}

/** 검은 칸을 한 경로로 — 가로로 이어진 칸은 막대 하나로 묶는다. 좌표는 둘레 빈 칸만큼 밀어 둔다 */
export function qrPath(matrix: boolean[][], quiet = QR_QUIET_ZONE): string {
  let d = '';
  matrix.forEach((row, r) => {
    for (let c = 0; c < row.length; c++) {
      if (!row[c]) continue;
      let end = c;
      while (row[end + 1]) end++;
      d += `M${c + quiet} ${r + quiet}h${end - c + 1}v1h${c - end - 1}z`;
      c = end;
    }
  });
  return d;
}

// 어두운 화면에서도 밝은 바탕에 검은 칸 — 색을 뒤집은 QR 은 못 읽는 스캐너가 있다. 값은 밝은 모드의 같은 토큰
const light = modeVars('light', 'spring') as Record<string, string>;
const PAPER = { '--color-text': light['--color-text'], '--color-surface': light['--color-surface'] } as CSSProperties;

export interface QRCodeProps {
  /** 담을 주소나 글 — UTF-8 로 QR_MAX_BYTES[level] 바이트까지 (M 이면 영문 2331자 · 한글 777자). 넘으면 그림 대신 안내를 보인다 */
  value: string;
  /** 읽어 주는 이름 — 무엇으로 가는 코드인지 (예: 앱 내려받기 QR 코드). 기본 「QR 코드」 */
  label?: string;
  level?: QRLevel;
  /** 한 변 길이(pt). 화면에서 읽히려면 칸 하나가 3px 이상 — 긴 주소일수록 크게 */
  size?: number;
  className?: string;
}

/**
 * 주소·글을 담은 QR 코드 그림(SVG). 둘레에 규격의 빈 칸 4칸을 두고, 칸은 글자색 · 바탕은 surface 로 칠한다(어두운 화면에서도 밝은 모드 값).
 * 계산만 하는 부품이라 서버와 브라우저의 그림이 같다.
 */
export function QRCode({ value, label, level = 'M', size = 160, className }: QRCodeProps) {
  const t = useUiText();
  const drawn = useMemo(() => {
    if (!qrFits(value, level)) return null;
    try {
      const m = qrMatrix(value, level);
      return { d: qrPath(m), box: m.length + QR_QUIET_ZONE * 2 };
    } catch {
      return null;
    }
  }, [value, level]);
  if (!drawn) {
    // 같은 크기의 빈 칸에 안내 — 렌더 중에 던지면 화면 전체가 멈춘다
    return (
      <div
        role="img"
        aria-label={`${label ?? t.qrCode}: ${t.qrTooLong}`}
        style={{ width: size, height: size }}
        className={cn('grid max-w-full shrink-0 place-items-center rounded-md bg-surface-2 p-3 text-center text-caption text-text-muted', className)}
      >
        <span aria-hidden>{t.qrTooLong}</span>
      </div>
    );
  }
  const { d, box } = drawn;
  return (
    <svg
      role="img"
      aria-label={label ?? t.qrCode}
      viewBox={`0 0 ${box} ${box}`}
      width={size}
      height={size}
      style={PAPER}
      // 칸 경계가 흐려지지 않게 — 반 픽셀로 번지면 읽는 기기가 칸을 못 나눈다
      shapeRendering="crispEdges"
      className={cn('block h-auto max-w-full shrink-0 rounded-md', className)}
    >
      <rect width={box} height={box} className="fill-surface" />
      <path d={d} className="fill-text" />
    </svg>
  );
}
