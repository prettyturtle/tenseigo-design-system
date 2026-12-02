import { useTheme } from '@tenseigo/ui/theme/ThemeProvider';
import { useEffect, useState } from 'react';
import { PageHeader, Section, type PageMeta, CodeTabs } from '../../kit';

export const meta: PageMeta = {
  title: 'Elevation',
  category: 'foundations',
  order: 5,
  description: '그림자 세 단계. 세 플랫폼에서 똑같이 그릴 수 있게 “y 거리 · 흐림 · 투명도” 세 값만 씁니다. 면 사이는 먼저 선으로 나누고, 떠 있는 것에만 그림자.',
  status: 'stable',
};

const LEVELS = [
  { n: 0, use: '바탕에 붙은 면 — 카드, 목록. 그림자 없이 선(border)만', cls: 'shadow-[inset_0_0_0_1px_var(--color-border)]' },
  { n: 1, use: '살짝 뜬 것 — 세그먼트 손잡이, 눌리는 카드 올림', cls: 'shadow-1' },
  { n: 2, use: '떠 있는 카드, 팝오버, 메뉴', cls: 'shadow-2' },
  { n: 3, use: '토스트, 시트, 대화 상자', cls: 'shadow-3' },
];

/** 지금 밝기의 그림자 값을 읽는다 (다크는 투명도가 더 크다) */
function useShadowValues() {
  const { theme } = useTheme();
  const [vals, setVals] = useState<string[]>([]);
  useEffect(() => {
    const cs = getComputedStyle(document.documentElement);
    setVals([1, 2, 3].map((n) => cs.getPropertyValue(`--elevation-${n}`).trim()));
  }, [theme]);
  return vals;
}

const parse = (v?: string) => {
  const m = /0 (\d+)px (\d+)px 0 rgba?\([^)]*?([\d.]+)\)$/.exec(v ?? '');
  return m ? `y ${m[1]} · 흐림 ${m[2]} · 투명도 ${Math.round(Number(m[3]) * 100)}%` : '';
};

export default function ElevationPage() {
  const vals = useShadowValues();
  return (
    <>
      <PageHeader meta={meta} importLine="shadow-1 · shadow-2 · shadow-3  (var(--elevation-1…3))" />

      <Section title="단계" description="값은 지금 밝기 기준입니다. 다크에서는 같은 높이라도 투명도를 올려 보이게 합니다.">
        <div className="grid grid-cols-1 gap-6 rounded-xl border border-border bg-bg p-6 sm:grid-cols-2 lg:grid-cols-4 sm:p-8">
          {LEVELS.map((l) => (
            <div key={l.n} className={`flex min-h-36 flex-col justify-end rounded-lg bg-surface-raised p-4 ${l.cls}`}>
              <span className="font-mono text-[13px] font-semibold">elevation.{l.n}</span>
              <span className="mt-0.5 font-mono text-[11px] text-text-subtle">{l.n === 0 ? '선 1 · color.border' : parse(vals[l.n - 1])}</span>
              <span className="mt-2 text-[13px] leading-[19px] text-text-muted">{l.use}</span>
            </div>
          ))}
        </div>
      </Section>

      <Section title="한 화면에서" description="그림자는 위로 갈수록 크고 흐립니다. 한 화면에 3단계가 둘 이상 겹치지 않게 합니다 (시트 위 토스트처럼 잠깐이면 괜찮음).">
        <div aria-hidden className="relative h-72 overflow-hidden rounded-xl border border-border bg-bg p-5">
          <div className="flex items-center gap-3 rounded-lg bg-surface p-4 shadow-[inset_0_0_0_1px_var(--color-border)]">
            <span className="size-10 shrink-0 rounded-md bg-accent-soft" />
            <span className="min-w-0">
              <span className="block text-[15px] font-semibold">카드 · 0</span>
              <span className="block text-[13px] text-text-muted">선배에게 인사하기 · 3과</span>
            </span>
          </div>
          <div className="absolute top-20 right-6 w-44 rounded-lg bg-surface-raised p-1.5 text-[14px] shadow-2">
            <span className="block px-2.5 pt-1 pb-1.5 text-[12px] text-text-subtle">메뉴 · 2</span>
            <span className="block rounded-sm bg-surface-2 px-2.5 py-1.5">복사</span>
            <span className="block px-2.5 py-1.5 text-danger">기록 지우기</span>
          </div>
          <div className="absolute inset-x-0 bottom-0 rounded-t-xl bg-surface-raised px-5 pt-2.5 pb-5 shadow-3">
            <span className="mx-auto block h-1 w-9 rounded-full bg-border-strong" />
            <span className="mt-3 block text-[15px] font-semibold">시트 · 3</span>
            <span className="mt-1 block text-[13px] text-text-muted">맨 위 한 장만 가장 큰 그림자</span>
          </div>
        </div>
      </Section>

      <Section title="쓰는 법">
        <CodeTabs
          items={[
            { id: 'web', label: '웹 (React · Tailwind)', lang: 'tsx', code: `<div className="shadow-2">…</div>` },
            { id: 'swift', label: 'SwiftUI', lang: 'swift', code: `// snippet: partial
@Environment(\\.tenseigo) private var ts

// shadow-1 · 2 · 3 = ts.elevation[0] · [1] · [2] — y · 흐림 · 투명도 그대로
let e2 = ts.elevation[1]
.shadow(color: .black.opacity(e2.opacity), radius: e2.blur / 2, y: e2.y)` },
            { id: 'kotlin', label: 'Compose', lang: 'kotlin', code: `// shadow-1 · 2 · 3 = Tenseigo.elevation[0] · [1] · [2]
val e2 = Tenseigo.elevation[1]
Modifier.shadow(elevation = e2.blur / 2, shape = RoundedCornerShape(TenseigoRadius.lg), ambientColor = Color.Black.copy(alpha = e2.opacity), spotColor = Color.Black.copy(alpha = e2.opacity))` },
          ]}
        />
      </Section>
    </>
  );
}
