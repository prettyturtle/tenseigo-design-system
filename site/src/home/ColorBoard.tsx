import { combos, contrast, primitives, tokens } from '@tenseigo/design-tokens';
import { Accordion } from '@tenseigo/ui/data-display/Accordion';
import { Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow } from '@tenseigo/ui/data-display/Table';
import { cn } from '@tenseigo/ui/lib/cn';
import { formatNumber } from '@tenseigo/ui/lib/format';
import { useTheme, type Season } from '@tenseigo/ui/theme/ThemeProvider';
import { Panel } from './Panel.tsx';

const ratio1 = (n?: number) => (n === undefined ? 'undefined' : formatNumber(n, { locale: 'ko-KR', minimumFractionDigits: 1, maximumFractionDigits: 1 }));

const SEASONS: { id: Season; ko: string; ja: string; months: string }[] = [
  { id: 'spring', ko: '봄', ja: '春', months: '3–5월' },
  { id: 'summer', ko: '여름', ja: '夏', months: '6–8월' },
  { id: 'autumn', ko: '가을', ja: '秋', months: '9–11월' },
  { id: 'winter', ko: '겨울', ja: '冬', months: '12–2월' },
];

const SEASONAL = new Set(['color.accent', 'color.accentStrong', 'color.accentSoft', 'color.wash', 'color.focus']);
const colorTokens = Object.entries(tokens).filter(([k]) => k.startsWith('color.'));

function useCombo() {
  const t = useTheme();
  const combo = combos.find((c) => c.theme === t.theme && c.season === t.season && c.density === t.density)!;
  return { t, combo };
}

const ratioOf = (theme: string, season: string, fg: string, bg: string) =>
  contrast.find((r) => r.theme === theme && r.season === season && r.density === 'app' && r.fg === fg && r.bg === bg);

export function SemanticColors() {
  const { t, combo } = useCombo();
  const pairs = contrast.filter((r) => r.theme === t.theme && r.season === t.season && r.density === t.density);
  return (
    <Panel title="색 — 의미 역할" meta={`${t.theme} · ${t.season} · ${t.density} · 값은 지금 모드`}>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
        {colorTokens.map(([path, info]) => (
          <div key={path} className="min-w-0 overflow-hidden rounded-md border border-border bg-surface">
            <div className={cn('relative h-14 border-b border-border')} style={{ background: `var(${info.css})` }}>
              {SEASONAL.has(path) && (
                <span className="absolute top-1.5 right-1.5 rounded-full bg-accent-strong px-1.5 text-[10px] leading-[16px] font-bold text-on-accent">계절</span>
              )}
            </div>
            <div className="px-2.5 pt-2 pb-2.5">
              <span className="block truncate font-mono text-[11px] font-semibold">{path}</span>
              <span className="block font-mono text-[11px] text-text-subtle">{String(combo.values[path] ?? '')}</span>
              {info.description && <span className="mt-0.5 block text-[11px] leading-[15px] text-text-muted">{info.description}</span>}
            </div>
          </div>
        ))}
      </div>

      <Accordion
        type="multiple"
        className="mt-6"
        items={[
          {
            id: 'contrast',
            title: `대비 검사 ${pairs.length}쌍 — 모두 ${pairs.every((p) => p.pass) ? '통과' : '확인 필요'} (글자 4.5 · UI 3 이상, 빌드할 때 24 조합 전부 검사)`,
            content: (
              <Table label="대비 검사" density="compact" className="[&_table]:min-w-[520px]">
                <TableHead>
                  <TableRow>
                    <TableHeaderCell>보기</TableHeaderCell>
                    <TableHeaderCell>글자·그래픽</TableHeaderCell>
                    <TableHeaderCell>바탕</TableHeaderCell>
                    <TableHeaderCell>종류</TableHeaderCell>
                    <TableHeaderCell numeric>대비</TableHeaderCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {pairs.map((p) => (
                    <TableRow key={`${p.fg}-${p.bg}`}>
                      <TableCell>
                        <span className="inline-grid h-6 w-10 place-items-center rounded font-semibold" style={{ background: `var(${tokens[p.bg]?.css})`, color: `var(${tokens[p.fg]?.css})` }}>
                          가
                        </span>
                      </TableCell>
                      <TableCell className="font-mono text-caption">{p.fg}</TableCell>
                      <TableCell className="font-mono text-caption">{p.bg}</TableCell>
                      <TableCell className="text-caption">
                        <span className="text-text-muted">{p.kind === 'text' ? '글자 ≥4.5' : 'UI ≥3'}</span>
                      </TableCell>
                      <TableCell numeric className="font-mono text-caption font-semibold">
                        <span className={p.pass ? 'text-success' : 'text-danger'}>{formatNumber(p.ratio, { locale: 'ko-KR', minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ),
          },
        ]}
      />
    </Panel>
  );
}

export function SeasonBoard() {
  const t = useTheme();
  return (
    <Panel title="계절 포인트 세트" meta="season.{spring|summer|autumn|winter} × light · dark">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {SEASONS.map((s) => {
          const on = t.season === s.id;
          return (
            <button
              key={s.id}
              type="button"
              aria-pressed={on}
              onClick={() => t.setSeason(s.id)}
              className={cn(
                'cursor-pointer rounded-lg border border-border bg-surface p-4 text-left transition-shadow duration-base ease-standard outline-offset-2 focus-visible:outline-2 focus-visible:outline-focus',
                on ? 'shadow-[0_0_0_2px_var(--color-accent-strong)]' : 'hover:shadow-2',
              )}
            >
              <span className="flex items-baseline gap-1.5 text-[16px] font-bold">
                {s.ko} <span className="jp text-[14px] font-medium text-text-subtle">{s.ja}</span>
                <span className="ml-auto text-[12px] font-normal text-text-subtle">{s.months}</span>
              </span>
              {(['light', 'dark'] as const).map((th) => {
                const v = combos.find((c) => c.theme === th && c.season === s.id && c.density === 'app')!.values;
                const strong = ratioOf(th, s.id, 'color.accentStrong', 'color.surface');
                const onAcc = ratioOf(th, s.id, 'color.onAccent', 'color.accentStrong');
                const acc = ratioOf(th, s.id, 'color.accent', 'color.bg');
                return (
                  <span key={th} className="mt-3 block">
                    <span className="flex gap-1.5">
                      {(['color.accent', 'color.accentStrong', 'color.accentSoft', 'color.wash'] as const).map((k) => (
                        <span key={k} title={`${th} ${k} ${v[k]}`} className="h-6 flex-1 rounded-[6px] shadow-[inset_0_0_0_1px_var(--color-border)]" style={{ background: String(v[k]) }} />
                      ))}
                    </span>
                    <span className="mt-1 block font-mono text-[10.5px] leading-[15px] text-text-subtle">
                      {th} · strong {ratio1(strong?.ratio)} · on {ratio1(onAcc?.ratio)} · accent {ratio1(acc?.ratio)}
                    </span>
                  </span>
                );
              })}
            </button>
          );
        })}
      </div>
      <p className="mt-3.5 text-[12px] leading-[18px] text-text-subtle">
        accent 는 그래픽·채움(3:1 이상), accentStrong 은 글자·포커스(4.5:1 이상). 숫자는 accentStrong/면 · onAccent/accentStrong · accent/바탕 대비입니다. 카드를 누르면 그 계절로 바뀝니다.
      </p>
    </Panel>
  );
}

/** 원시 팔레트 칸 위 숫자를 어두운 글자로 쓸지 */
const light = (hex: string) => {
  const m = /^#(..)(..)(..)/.exec(hex);
  if (!m) return true;
  const [r, g, b] = m.slice(1).map((h) => parseInt(h, 16));
  return 0.299 * r! + 0.587 * g! + 0.114 * b! > 150;
};

export function PrimitivePalette() {
  return (
    <Panel title="색 — 원시 팔레트" meta="primitive · 화면 코드에서 직접 쓰지 않음">
      <div className="grid grid-cols-[88px_1fr] items-center gap-x-4 gap-y-2.5">
        {Object.entries(primitives).map(([group, ramp]) => (
          <div key={group} className="contents">
            <span className="font-mono text-[12px] font-semibold">{group}</span>
            <div className="flex min-w-0 overflow-hidden rounded-md border border-border">
              {Object.entries(ramp).map(([step, hex]) => (
                <div key={step} title={`${group}.${step} ${hex}`} className="relative h-10 min-w-0 flex-1" style={{ background: hex }}>
                  <span className="absolute bottom-1 left-1 hidden font-mono text-[9.5px] leading-none opacity-80 sm:block" style={{ color: light(hex) ? primitives.neutral?.['950'] : primitives.neutral?.['0'] }}>
                    {step}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Panel>
  );
}
