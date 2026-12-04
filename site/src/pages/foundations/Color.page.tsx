import { combos, contrast, tokens } from '@tenseigo/design-tokens';
import { Button } from '@tenseigo/ui/actions/Button';
import { cn } from '@tenseigo/ui/lib/cn';
import { useTheme } from '@tenseigo/ui/theme/ThemeProvider';
import { useEffect, useState } from 'react';
import { PrimitivePalette } from '../../home/ColorBoard.tsx';
import { Example, PageHeader, Section, type PageMeta, CodeTabs } from '../../kit';
import { SEASON_INFO } from './modeVars.ts';

export const meta: PageMeta = {
  title: 'Color',
  category: 'foundations',
  order: 1,
  description: '의미 색 토큰 — 역할 이름으로 고르고 값은 모드(밝기 · 계절 · 화면 종류)가 정합니다. 모든 글자 쌍은 4.5, UI 쌍은 3 이상을 빌드가 검사합니다.',
  status: 'stable',
};

const GROUPS: { title: string; note: string; keys: string[] }[] = [
  { title: '바탕과 면', note: '화면 바탕 위에 카드·시트 같은 면을 올립니다. 면 사이는 그림자보다 선(border)으로 나눕니다.', keys: ['color.bg', 'color.surface', 'color.surfaceRaised', 'color.surface2', 'color.scrim'] },
  { title: '글자', note: '본문 · 보조 설명 · 힌트 세 단계. 후리가나와 발음 줄은 보조 설명 색을 씁니다.', keys: ['color.text', 'color.textMuted', 'color.textSubtle', 'color.furigana', 'color.pron'] },
  { title: '주요와 포인트 (계절)', note: 'primary 는 먹색 하나, accent 계열만 계절마다 바뀝니다. accent 는 그래픽·채움(3:1), accentStrong 은 글자·포커스(4.5:1).', keys: ['color.primary', 'color.onPrimary', 'color.accent', 'color.accentStrong', 'color.accentSoft', 'color.wash', 'color.onAccent', 'color.focus', 'color.selection'] },
  { title: '정답과 오답', note: '정답은 도장 빨강, 오답은 겁주지 않는 회청색.', keys: ['color.correct', 'color.correctSoft', 'color.onCorrect', 'color.wrong', 'color.wrongSoft', 'color.onWrong'] },
  { title: '상태', note: '일반 UI 의 성공·주의·위험. 정답 빨강과 섞어 쓰지 않습니다.', keys: ['color.success', 'color.successSoft', 'color.warning', 'color.warningSoft', 'color.danger', 'color.dangerSoft', 'color.onDanger'] },
  { title: '선', note: '머리카락 같은 구분선과 입력칸 테두리.', keys: ['color.border', 'color.borderStrong', 'color.borderInput'] },
];

const valueOf = (theme: 'light' | 'dark', season: string, key: string) =>
  String(combos.find((c) => c.theme === theme && c.season === season && c.density === 'app')?.values[key] ?? '');

function Swatch({ k }: { k: string }) {
  const { season } = useTheme();
  const info = tokens[k];
  if (!info) return null;
  return (
    <div className="flex min-w-0 items-center gap-3 py-2.5">
      <span className="grid size-11 shrink-0 grid-cols-2 overflow-hidden rounded-md shadow-[inset_0_0_0_1px_var(--color-border)]" aria-hidden>
        <span style={{ background: valueOf('light', season, k) }} />
        <span style={{ background: valueOf('dark', season, k) }} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-mono text-[12.5px] font-semibold">{k}</span>
        <span className="block truncate text-[13px] text-text-muted">{info.description ?? (info.ref ? `= ${info.ref}` : '')}</span>
      </span>
      <span className="hidden shrink-0 text-right font-mono text-[11px] leading-[16px] text-text-subtle sm:block">
        {valueOf('light', season, k)}
        <br />
        {valueOf('dark', season, k)}
      </span>
    </div>
  );
}

const STATE_KEYS = ['state.hover', 'state.pressed', 'state.disabled', 'state.dimmed', 'state.pending'];

/** 비율 토큰은 모드마다 같은 숫자라 combos(색 값)에 없다 — 그려진 CSS 변수에서 읽는다 */
function useStateNumbers() {
  const [values, setValues] = useState<Record<string, string>>({});
  useEffect(() => {
    const css = getComputedStyle(document.documentElement);
    setValues(Object.fromEntries(STATE_KEYS.map((k) => [k, css.getPropertyValue(tokens[k]?.css ?? '').trim()])));
  }, []);
  return values;
}

/** 말하지 않는 사람 흐리게 — 학습 화면 무대처럼 한 사람이 말하면 나머지가 state.dimmed 만큼 어두워진다. 아무도 말하지 않으면 모두 그대로 */
function DimmedStage() {
  const people = ['사쿠라', '켄타', '선생님'];
  const [speaker, setSpeaker] = useState<string | null>('켄타');
  return (
    <div className="flex w-full flex-col items-center gap-4">
      <div className="flex w-full max-w-xs items-end justify-center gap-3 rounded-lg bg-wash px-4 pt-6">
        {people.map((p) => (
          <span
            key={p}
            className="flex h-28 flex-1 items-end justify-center rounded-t-full bg-accent-soft pb-3 text-label font-semibold text-accent-strong transition-[filter] duration-base ease-standard"
            style={speaker && speaker !== p ? { filter: 'brightness(calc(1 - var(--state-dimmed)))' } : undefined}
          >
            {p}
          </span>
        ))}
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        {[...people, null].map((p) => (
          <Button key={p ?? 'none'} size="sm" variant={speaker === p ? 'primary' : 'secondary'} onClick={() => setSpeaker(p)}>
            {p ? `${p} 말하기` : '아무도 말하지 않음'}
          </Button>
        ))}
      </div>
    </div>
  );
}

const PAIRS = [...new Map(contrast.filter((r) => r.density === 'app').map((r) => [`${r.fg}|${r.bg}`, r])).values()];

export default function ColorPage() {
  const { season } = useTheme();
  const numbers = useStateNumbers();
  return (
    <>
      <PageHeader meta={meta} importLine="bg-surface · text-text-muted · text-accent-strong · border-border  (CSS: var(--color-text-muted) · Swift: Color.textMuted · Kotlin: TenseigoTheme.colors.textMuted)" />

      <Section title="의미 색" description={`칸 왼쪽 절반은 라이트, 오른쪽 절반은 다크 값입니다. 계절 색은 지금 계절(${season}) 기준 — 위 막대에서 계절을 바꾸면 같이 바뀝니다.`}>
        <div className="grid gap-5 md:grid-cols-2">
          {GROUPS.map((g) => (
            <div key={g.title} className="min-w-0 rounded-xl border border-border bg-surface p-5">
              <h3 className="text-[16px] font-bold">{g.title}</h3>
              <p className="mt-1 text-[13px] leading-[20px] text-text-muted">{g.note}</p>
              <div className="mt-2 divide-y divide-border">
                {g.keys.map((k) => (
                  <Swatch key={k} k={k} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section title="대비 검사" description="빌드가 모든 모드 조합에서 검사하는 쌍입니다 (앱 밀도 · 라이트/다크 × 4계절). 새 색 쌍은 tokens/contrast.json 에 더합니다.">
        <div className="overflow-x-auto rounded-lg border border-border bg-surface">
          <table className="w-full min-w-[760px] border-collapse text-left text-[12px]">
            <thead>
              <tr className="text-text-subtle">
                <th className="px-3 py-2 font-semibold">글자·그래픽 / 바탕</th>
                <th className="px-2 py-2 font-semibold">기준</th>
                {(['light', 'dark'] as const).flatMap((th) =>
                  SEASON_INFO.map((s) => (
                    <th key={`${th}-${s.id}`} className="px-2 py-2 text-right font-semibold">
                      {th === 'light' ? '☀' : '☾'} {s.ko}
                    </th>
                  )),
                )}
              </tr>
            </thead>
            <tbody>
              {PAIRS.map((p) => (
                <tr key={`${p.fg}|${p.bg}`} className="border-t border-border">
                  <td className="px-3 py-1.5 font-mono">
                    {p.fg.replace('color.', '')} <span className="text-text-subtle">/ {p.bg.replace('color.', '')}</span>
                  </td>
                  <td className="px-2 py-1.5 text-text-muted">{p.kind === 'text' ? '글자 4.5' : 'UI 3'}</td>
                  {(['light', 'dark'] as const).flatMap((th) =>
                    SEASON_INFO.map((s) => {
                      const r = contrast.find((x) => x.theme === th && x.season === s.id && x.density === 'app' && x.fg === p.fg && x.bg === p.bg);
                      return (
                        <td key={`${th}-${s.id}`} className={cn('px-2 py-1.5 text-right font-mono tabular-nums', r && !r.pass ? 'font-bold text-danger' : 'text-text-muted')}>
                          {r ? r.ratio.toFixed(1) : '—'}
                        </td>
                      );
                    }),
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section title="상태 겹 · 흐리게" description="색이 아니라 비율 토큰입니다. 내용 색을 이 비율로 덮거나(누름·올림), 이 비율로 투명하게(비활성), 이 비율만큼 어둡게(말하지 않는 사람) 그립니다.">
        <div className="divide-y divide-border rounded-xl border border-border bg-surface px-5">
          {STATE_KEYS.map((k) => (
            <div key={k} className="flex min-w-0 items-center gap-3 py-2.5">
              <span className="min-w-0 flex-1">
                <span className="block font-mono text-[12.5px] font-semibold">{k}</span>
                <span className="block text-[13px] text-text-muted">{tokens[k]?.description}</span>
              </span>
              <span className="shrink-0 font-mono text-[11px] text-text-subtle">{numbers[k]}</span>
            </div>
          ))}
        </div>
        <Example
          title="말하지 않는 사람 흐리게 (state.dimmed)"
          description="학습 화면 무대에서 무대에 선 사람이 말하는 동안 나머지 사람을 밝기 1 − 0.22 로 어둡게 합니다. 아무도 말하지 않을 때·해설이나 화면 밖 사람이 말할 때는 흐리게 하지 않습니다. 바뀔 때는 motion.duration.base · ease.standard 로 스르륵 — 움직임이 아니라 밝기 변화라 동작 줄이기에서도 그대로입니다."
          code={{
            web: `<div
  className="transition-[filter] duration-base ease-standard"
  style={dimmed ? { filter: 'brightness(calc(1 - var(--state-dimmed)))' } : undefined}
/>`,
            // hako-debt: state.* 비율이 Tokens.swift·Tokens.kt 로 나오지 않아 0.22 를 값으로 적었다 — 네이티브 화면이 흐리게를 쓰게 되면 비율 토큰도 내보낸다
            swift: `// state.dimmed = 0.22 (네이티브 토큰 파일에는 아직 비율 토큰이 없음)
figure
  .colorMultiply(Color(white: dimmed ? 1 - 0.22 : 1))
  .animation(TenseigoEase.standard(TenseigoDuration.base), value: dimmed)`,
            kotlin: `// state.dimmed = 0.22 — 그린 그림 위에만(SrcAtop) 검정을 이 비율로 덮는다
val dim by animateFloatAsState(if (dimmed) 0.22f else 0f, tween(TenseigoDuration.base, easing = TenseigoEase.standard))
Modifier.drawWithContent {
  drawContent()
  drawRect(Color.Black.copy(alpha = dim), blendMode = BlendMode.SrcAtop)
}`,
          }}
        >
          <DimmedStage />
        </Example>
      </Section>

      <Section title="원시 팔레트" description="토큰 파일 안에서만 쓰는 1층 값입니다. 화면 코드는 위의 의미 색만 씁니다.">
        <PrimitivePalette />
      </Section>

      <Section title="쓰는 법">
        <CodeTabs
          items={[
            { id: 'web', label: '웹 (React · Tailwind)', lang: 'tsx', code: `// 값이 아니라 역할 이름
<p className="text-text-muted">보조 설명</p>
<div className="bg-accent-soft text-accent-strong">계절 포인트</div>` },
            { id: 'swift', label: 'SwiftUI', lang: 'swift', code: `@Environment(\\.tenseigo) private var ts

// 값이 아니라 역할 이름
Text("보조 설명").foregroundStyle(ts.colors.textMuted)
Text("계절 포인트").foregroundStyle(ts.colors.accentStrong).background(ts.colors.accentSoft)` },
            { id: 'kotlin', label: 'Compose', lang: 'kotlin', code: `// 값이 아니라 역할 이름
Text("보조 설명", color = Tenseigo.colors.textMuted)
Text("계절 포인트", color = Tenseigo.colors.accentStrong, modifier = Modifier.background(Tenseigo.colors.accentSoft))` },
          ]}
        />
      </Section>
    </>
  );
}
