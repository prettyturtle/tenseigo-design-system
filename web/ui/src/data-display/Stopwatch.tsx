'use client';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { useEffect, useRef, useState, type HTMLAttributes } from 'react';
import { IconButton } from '../actions/IconButton.tsx';
import { cn } from '../lib/cn.ts';
import { formatClock, type ClockText } from '../lib/clock.ts';
import { useControllable } from '../lib/useControllable.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';

/** clock = 01:05 · tenths = 01:05.4 (십분의 일초까지) */
export type StopwatchFormat = 'clock' | 'tenths';

/** 지난 시간 글자. 내림이라 1초가 다 차야 01 이 된다. 한 시간이 넘으면 시:분:초 (Countdown 과 같은 틀) */
export function formatStopwatch(ms: number, format: StopwatchFormat, text: ClockText): string {
  const tenths = Math.floor(Math.max(0, ms) / 100);
  return formatClock(Math.floor(tenths / 10), text, format === 'tenths' ? { tenths: tenths % 10 } : {});
}

/** 표시가 바뀌는 다음 경계까지의 ms */
export function nextStopwatchDelay(ms: number, format: StopwatchFormat): number {
  const step = format === 'tenths' ? 100 : 1000;
  return step - (Math.max(0, ms) % step);
}

export interface StopwatchProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** 가는 중인지 (제어). 주지 않으면 부품이 스스로 가진다 */
  running?: boolean;
  defaultRunning?: boolean;
  onRunningChange?: (running: boolean) => void;
  format?: StopwatchFormat;
  /** 표시가 바뀔 때마다 지난 ms (화면이 뜬 뒤에만) */
  onTick?: (ms: number) => void;
  /** 초기화를 눌렀을 때 */
  onReset?: () => void;
  /** 시작 · 일시 정지 · 초기화 버튼. false 면 시간만 (부모가 running 으로 조절) */
  controls?: boolean;
  /** 시간 앞에 읽어 주는 말 (「말한 시간」 등). 화면에는 보이지 않는다 */
  label?: string;
}

/**
 * 세어 올라가는 시간 — 시작 · 일시 정지 · 초기화. 서버와 첫 그림은 늘 00:00 이고, 화면이 뜬 뒤 표시가 바뀌는 경계에 맞춰 째깍인다.
 * 지난 시간은 기기 시계가 아니라 performance.now() 차이로 세어 탭이 가려졌다 돌아와도 맞다. role="timer" 라 매번 읽지 않는다.
 */
export function Stopwatch({ running: runningProp, defaultRunning = false, onRunningChange, format = 'clock', onTick, onReset, controls = true, label, className, ...rest }: StopwatchProps) {
  const t = useUiText();
  const [running, setRunning] = useControllable(runningProp, defaultRunning, onRunningChange);
  const [elapsed, setElapsed] = useState(0);
  // 멈춘 동안 쌓인 ms · 지금 구간이 시작된 때 (멈춰 있으면 null)
  const base = useRef(0);
  const since = useRef<number | null>(null);
  const tick = useRef(onTick);
  useEffect(() => {
    tick.current = onTick;
  });
  const read = () => base.current + (since.current === null ? 0 : performance.now() - since.current);

  useEffect(() => {
    if (!running) return;
    since.current = performance.now();
    let timer: ReturnType<typeof setTimeout>;
    const step = () => {
      const at = read();
      setElapsed(at);
      tick.current?.(at);
      timer = setTimeout(step, nextStopwatchDelay(at, format));
    };
    timer = setTimeout(step, nextStopwatchDelay(base.current, format));
    return () => {
      clearTimeout(timer);
      base.current = read();
      since.current = null;
      setElapsed(base.current);
    };
  }, [running, format]);

  const reset = () => {
    base.current = 0;
    if (since.current !== null) since.current = performance.now();
    setElapsed(0);
    tick.current?.(0);
    onReset?.();
  };

  // 글 사이(<p>)에 두는 부품이라 바깥도 span — div 면 하이드레이션 오류가 난다
  return (
    <span className={cn('inline-flex items-center gap-3', className)} {...rest}>
      <span role="timer" className="tabular-nums">
        {label && <span className="sr-only">{label} </span>}
        {formatStopwatch(elapsed, format, t)}
      </span>
      {controls && (
        <span className="inline-flex items-center gap-2">
          <IconButton variant="tonal" label={running ? t.stopwatchPause : t.stopwatchStart} icon={running ? Pause : Play} onClick={() => setRunning(!running)} />
          <IconButton variant="ghost" label={t.stopwatchReset} icon={RotateCcw} disabled={elapsed === 0} onClick={reset} />
        </span>
      )}
    </span>
  );
}
