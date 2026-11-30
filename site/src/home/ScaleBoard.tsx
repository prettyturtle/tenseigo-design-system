import { Panel } from './Panel.tsx';

const SPACE = [1, 2, 3, 4, 5, 6, 8, 10, 12, 16];
const RADIUS = ['sm', 'md', 'lg', 'xl', 'full'] as const;
const RADIUS_PX = { sm: 8, md: 12, lg: 16, xl: 24, full: 999 };

export function ScaleBoard() {
  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <Panel title="간격" meta="space.* · 4pt">
        <div className="grid gap-1">
          {SPACE.map((n) => (
            <div key={n} className="grid grid-cols-[72px_32px_1fr] items-center gap-3 text-[12px]">
              <span className="font-mono">space.{n}</span>
              <span className="font-mono text-text-subtle">{n * 4}</span>
              <b className="block h-3 max-w-full rounded-[3px] bg-accent" style={{ width: `calc(var(--space-${n}) * 2)` }} />
            </div>
          ))}
        </div>
      </Panel>
      <Panel title="모서리" meta="radius.*">
        <div className="grid grid-cols-5 gap-2.5">
          {RADIUS.map((r) => (
            <div key={r} className="text-center text-[11px]">
              <i className="mb-2 block aspect-square border-[1.5px] border-text bg-accent-soft" style={{ borderRadius: `var(--radius-${r})` }} />
              <span className="font-mono">{r}</span>
              <br />
              <span className="text-text-subtle">{RADIUS_PX[r]}</span>
            </div>
          ))}
        </div>
        <p className="mt-3.5 text-[12px] leading-[18px] text-text-subtle">면은 lg(16), 시트·패널은 xl(24), 칩·알약은 full.</p>
      </Panel>
      <Panel title="그림자" meta="elevation.* · y · blur · 투명도">
        <div className="grid grid-cols-2 gap-4">
          {[
            ['0', '없음 · 선만', 'none'],
            ['1', 'y1 · blur3 · 6%', 'var(--elevation-1)'],
            ['2', 'y6 · blur16 · 8%', 'var(--elevation-2)'],
            ['3', 'y16 · blur40 · 14%', 'var(--elevation-3)'],
          ].map(([n, d, sh]) => (
            <div
              key={n}
              className="flex h-24 flex-col justify-end rounded-lg bg-surface-raised p-3 text-[11px]"
              style={{ boxShadow: n === '0' ? 'inset 0 0 0 1px var(--color-border)' : `${sh}, inset 0 0 0 1px var(--color-border)` }}
            >
              <span className="font-mono">elevation.{n}</span>
              <span className="text-text-subtle">{d}</span>
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
}
