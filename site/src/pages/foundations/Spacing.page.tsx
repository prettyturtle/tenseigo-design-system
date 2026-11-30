import { PageHeader, Section, type PageMeta, CodeTabs } from '../../kit';
import { useRootVars } from './modeVars.ts';

export const meta: PageMeta = {
  title: 'Spacing',
  category: 'foundations',
  order: 3,
  description: '4 단위 간격 눈금. 여백과 사이 간격은 space.1~16 중에서만 고릅니다 — 눈금 밖 값은 lint 가 막고, 부품 고유 크기는 컴포넌트 토큰으로 둡니다.',
  status: 'stable',
};

const STEPS = [1, 2, 3, 4, 5, 6, 8, 10, 12, 16];
const USE: Record<number, string> = {
  1: '아이콘과 글자 사이, 촘촘한 묶음',
  2: '칩 사이, 작은 버튼 묶음',
  3: '목록 줄 위아래, 카드 머리 칸 사이',
  4: '카드 안 여백(작게), 화면 좌우 여백',
  5: '카드 안 여백(보통)',
  6: '카드 안 여백(크게), 섹션 안 묶음 사이',
  8: '섹션 사이(앱)',
  10: '큰 묶음 사이',
  12: '섹션 사이(사이트)',
  16: '사이트 첫 화면 위아래',
};

export default function SpacingPage() {
  const v = useRootVars(STEPS.map((n) => `--space-${n}`));
  return (
    <>
      <PageHeader meta={meta} importLine="p-4 = space.4 = 16 · gap-2 = space.2 = 8  (--spacing: 4px)" />

      <Section title="눈금">
        <div className="divide-y divide-border rounded-xl border border-border bg-surface px-5">
          {STEPS.map((n) => (
            <div key={n} className="grid grid-cols-[80px_44px_minmax(0,1fr)] items-center gap-4 py-3 sm:grid-cols-[90px_44px_200px_minmax(0,1fr)]">
              <span className="font-mono text-[12.5px] font-semibold">space.{n}</span>
              <span className="font-mono text-[12px] text-text-subtle tabular-nums">{v[`--space-${n}`]}</span>
              <span className="block h-4 rounded-sm bg-accent" style={{ width: `var(--space-${n})` }} />
              <span className="text-[13px] text-text-muted max-sm:col-span-3">{USE[n]}</span>
            </div>
          ))}
        </div>
      </Section>

      <Section title="카드 하나에 쓰인 간격" description="안쪽 여백 space.5, 머리 칸 사이 space.3, 제목과 설명 사이 space.1. 점선이 간격입니다.">
        <div className="flex justify-center rounded-xl border border-border bg-bg p-8">
          <div className="relative w-full max-w-xs rounded-lg bg-surface p-5 shadow-[inset_0_0_0_1px_var(--color-border)]">
            <span aria-hidden className="pointer-events-none absolute inset-0 rounded-lg border-[20px] border-accent-soft opacity-70" />
            <div className="relative flex items-start gap-3">
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-accent-soft font-bold text-accent-strong jp">大</span>
              <span className="min-w-0">
                <span className="block text-headline">다이치 선배</span>
                <span className="mt-1 block text-body text-text-muted">배구부 2학년</span>
              </span>
            </div>
            <div className="relative mt-3 text-[13px] text-text-subtle">인연 3/5 · 마지막 대화 어제</div>
          </div>
        </div>
        <p className="mt-3 text-[13px] text-text-subtle">옅은 테두리 = 안쪽 여백 space.5 (20)</p>
      </Section>

      <Section title="밀도와 간격" description="간격 눈금은 화면 종류와 상관없이 같습니다. 백오피스(admin)는 글자와 컨트롤 높이(size.control 48 → 36)가 작아질 뿐, 같은 눈금에서 더 작은 칸을 고릅니다.">
        <CodeTabs
          items={[
            { id: 'web', label: '웹 (React · Tailwind)', lang: 'tsx', code: `<div className="flex flex-col gap-3 p-5">…</div>` },
            { id: 'swift', label: 'SwiftUI', lang: 'swift', code: `VStack(spacing: TenseigoSpace.s3) { … }.padding(TenseigoSpace.s5)` },
            { id: 'kotlin', label: 'Compose', lang: 'kotlin', code: `Column(Modifier.padding(TenseigoSpace.s5), verticalArrangement = Arrangement.spacedBy(TenseigoSpace.s3)) { … }` },
          ]}
        />
      </Section>
    </>
  );
}
