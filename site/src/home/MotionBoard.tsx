import { motion, type DurationName, type EaseName, type SpringName } from '@tenseigo/design-tokens';
import { Button } from '@tenseigo/ui/actions/Button';
import { Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow } from '@tenseigo/ui/data-display/Table';
import { useTheme } from '@tenseigo/ui/theme/ThemeProvider';
import { Play } from 'lucide-react';
import { useRef, type RefObject } from 'react';
import { Panel } from './Panel.tsx';

const DURATIONS: [DurationName, string][] = [
  ['instant', '누름 반응, 색 변화'],
  ['fast', '칩 선택, 토글, 작은 아이콘'],
  ['base', '카드 등장, 화면 안의 전환'],
  ['slow', '시트, 화면 전환'],
  ['deliberate', '축하, 단계 완료'],
];
const EASES: [EaseName, string][] = [
  ['standard', '대부분의 변화'],
  ['enter', '들어오는 것'],
  ['exit', '나가는 것'],
  ['emphasized', '화면 전환, 큰 이동'],
];
const SPRINGS: [SpringName, string][] = [
  ['snappy', '버튼 복귀, 타일 이동'],
  ['gentle', '시트, 카드 확장'],
  ['bouncy', '정답 도장, 하트, 하나마루'],
];

type Spring = (typeof motion.spring)[keyof typeof motion.spring][SpringName];
const PLATFORM_ROWS: [string, (s: Spring, k: SpringName) => string][] = [
  ['SwiftUI', (s) => `.spring(response: ${s.response}, dampingFraction: ${s.dampingFraction})`],
  ['Compose', (s) => `spring(${s.dampingFraction}f, ${s.stiffness}f)`],
  ['Motion', (s) => `stiffness ${s.stiffness}, damping ${s.damping}`],
  ['CSS', (s, k) => `spring-${k} · ${s.css.durationMs}ms`],
];

/** 공을 트랙 끝까지 보낸다. 다시 누르면 즉시 처음으로 되돌린 뒤 다시 움직인다 (이전 움직임을 끊고 비운 뒤 채우기). */
function play(mover: HTMLElement | null, duration: number, easing: string, reduced: boolean) {
  if (!mover) return;
  const track = mover.parentElement!;
  const dist = track.clientWidth - mover.offsetWidth - 8;
  mover.getAnimations().forEach((a) => a.cancel());
  if (reduced) {
    mover.animate([{ opacity: 0.2, translate: `${dist}px 0` }, { opacity: 1, translate: `${dist}px 0` }], { duration: 240, easing: 'linear', fill: 'forwards' });
    return;
  }
  mover.animate([{ translate: '0 0' }, { translate: `${dist}px 0` }], { duration, easing, fill: 'forwards' });
}

function PlayButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <Button variant="secondary" size="sm" leadingIcon={Play} onClick={onClick} aria-label={label} className="shrink-0">
      재생
    </Button>
  );
}

function Track({ refs, i, shape = 'ball' }: { refs: RefObject<(HTMLSpanElement | null)[]>; i: number; shape?: 'ball' | 'box' }) {
  return (
    <div className={shape === 'ball' ? 'relative h-7 rounded-full bg-surface-2' : 'relative h-9 rounded-md bg-surface-2'}>
      <span
        ref={(el) => void (refs.current[i] = el)}
        className={
          shape === 'ball' ? 'absolute top-1 left-1 size-5 rounded-full bg-accent shadow-1' : 'absolute top-1 left-1 size-7 rounded-[8px] bg-primary'
        }
      />
    </div>
  );
}

const bezierPath = ([x1, y1, x2, y2]: number[]) => `M0 100 C${x1! * 100} ${100 - y1! * 100} ${x2! * 100} ${100 - y2! * 100} 100 0`;
const linearPath = (easing: string) => {
  const pts = easing.slice(7, -1).split(',').map(Number);
  return pts.map((v, i) => `${i ? 'L' : 'M'}${((i / (pts.length - 1)) * 100).toFixed(1)} ${(100 - v * 80 - 10).toFixed(1)}`).join(' ');
};

function Plot({ d, target }: { d: string; target?: boolean }) {
  return (
    <svg viewBox="-4 -4 108 108" className="my-3 h-28 w-full rounded-md bg-bg" preserveAspectRatio="none" aria-hidden>
      <line x1="0" y1="100" x2="100" y2="100" className="stroke-border" strokeWidth="1" vectorEffect="non-scaling-stroke" />
      {target && <line x1="0" y1="10" x2="100" y2="10" className="stroke-text-subtle" strokeDasharray="3 3" strokeWidth="1" vectorEffect="non-scaling-stroke" />}
      <path d={d} fill="none" className="stroke-accent-strong" strokeWidth="2" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export function MotionBoard() {
  const { reducedMotion, density } = useTheme();
  const durRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const easeRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const springRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const springs = motion.spring[density];
  const ease = (k: EaseName) => `cubic-bezier(${motion.ease[k].join(', ')})`;
  const playAll = (refs: (HTMLSpanElement | null)[], f: (el: HTMLSpanElement | null, i: number) => void) => refs.forEach((el, i) => setTimeout(() => f(el, i), i * 60));

  return (
    <Panel title="모션 — 유체적 연속성" meta={`motion.duration · motion.ease · motion.spring (${density})`}>
      <div className="mb-1.5 flex items-center justify-between">
        <span className="text-[12px] font-semibold tracking-[0.02em] text-text-subtle uppercase">시간</span>
        <PlayButton label="시간 전부 재생" onClick={() => playAll(durRefs.current, (el, i) => play(el, motion.duration[DURATIONS[i]![0]], ease('standard'), reducedMotion))} />
      </div>
      <div className="divide-y divide-border">
        {DURATIONS.map(([k, use], i) => (
          <div key={k} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 py-2.5 md:grid-cols-[200px_60px_1fr_auto]">
            <span className="text-[12px]">
              <span className="font-mono font-semibold">motion.duration.{k}</span>
              <span className="block text-text-muted">{use}</span>
            </span>
            <span className="font-mono text-[12px] text-text-subtle max-md:hidden">{motion.duration[k]}ms</span>
            <div className="max-md:col-span-2 max-md:row-start-2">
              <Track refs={durRefs} i={i} />
            </div>
            <PlayButton label={`${k} 재생`} onClick={() => play(durRefs.current[i]!, motion.duration[k], ease('standard'), reducedMotion)} />
          </div>
        ))}
      </div>

      <div className="mt-7 mb-3 flex items-center justify-between">
        <span className="text-[12px] font-semibold tracking-[0.02em] text-text-subtle uppercase">곡선 (cubic-bezier) · 데모 600ms</span>
        <PlayButton label="곡선 전부 재생" onClick={() => playAll(easeRefs.current, (el, i) => play(el, 600, ease(EASES[i]![0]), reducedMotion))} />
      </div>
      <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        {EASES.map(([k, use], i) => (
          <div key={k} className="rounded-lg border border-border p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="block font-mono text-[12px] font-semibold">{k}</span>
                <span className="block font-mono text-[10.5px] text-text-subtle">{motion.ease[k].join(', ')}</span>
              </div>
              <PlayButton label={`${k} 재생`} onClick={() => play(easeRefs.current[i]!, 600, ease(k), reducedMotion)} />
            </div>
            <Plot d={bezierPath(motion.ease[k])} />
            <Track refs={easeRefs} i={i} shape="box" />
            <span className="mt-2 block text-[12px] text-text-muted">{use}</span>
          </div>
        ))}
      </div>

      <div className="mt-7 mb-3 flex items-center justify-between">
        <span className="text-[12px] font-semibold tracking-[0.02em] text-text-subtle uppercase">스프링 (response · dampingFraction → linear())</span>
        <PlayButton label="스프링 전부 재생" onClick={() => playAll(springRefs.current, (el, i) => { const s = springs[SPRINGS[i]![0]]; play(el, s.css.durationMs, s.css.easing, reducedMotion); })} />
      </div>
      <div className="grid gap-3.5 lg:grid-cols-3">
        {SPRINGS.map(([k, use], i) => {
          const s = springs[k];
          return (
            <div key={k} className="rounded-lg border border-border p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="block font-mono text-[12px] font-semibold">spring.{k}</span>
                  <span className="block font-mono text-[10.5px] leading-[15px] text-text-subtle">
                    response {s.response} · damping {s.dampingFraction}
                    <br />
                    stiffness {s.stiffness} · {s.css.durationMs}ms
                  </span>
                </div>
                <PlayButton label={`${k} 재생`} onClick={() => play(springRefs.current[i]!, s.css.durationMs, s.css.easing, reducedMotion)} />
              </div>
              <Plot d={linearPath(s.css.easing)} target />
              <Track refs={springRefs} i={i} shape="box" />
              <span className="mt-2 block text-[12px] text-text-muted">{use}</span>
            </div>
          );
        })}
      </div>

      <Table label="플랫폼별 스프링" density="compact" className="mt-6 [&_table]:min-w-[620px]">
        <TableHead>
          <TableRow>
            <TableHeaderCell>플랫폼</TableHeaderCell>
            {SPRINGS.map(([k]) => (
              <TableHeaderCell key={k}>{k}</TableHeaderCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {PLATFORM_ROWS.map(([name, cell]) => (
            <TableRow key={name}>
              <TableHeaderCell scope="row" className="text-caption">
                <span className="text-text-subtle">{name}</span>
              </TableHeaderCell>
              {SPRINGS.map(([k]) => (
                <TableCell key={k} className="font-mono text-caption">
                  {cell(springs[k], k)}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Panel>
  );
}
