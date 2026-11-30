import { PageHeader, Section, type PageMeta, CodeTabs } from '../../kit';
import { useRootVars } from './modeVars.ts';

export const meta: PageMeta = {
  title: 'Radius',
  category: 'foundations',
  order: 4,
  description: '모서리 다섯 단계. 작은 것일수록 작은 모서리, 화면 가장자리에 붙는 시트는 가장 큰 모서리, 알약·얼굴은 full.',
  status: 'stable',
};

const R: { k: 'sm' | 'md' | 'lg' | 'xl' | 'full'; use: string; cls: string }[] = [
  { k: 'sm', use: '키 표시, 작은 칩 안 요소, 작은 버튼', cls: 'rounded-sm' },
  { k: 'md', use: '버튼, 입력칸, 목록 고른 줄', cls: 'rounded-md' },
  { k: 'lg', use: '카드, 목록 묶음, 버튼(크게)', cls: 'rounded-lg' },
  { k: 'xl', use: '시트, 대화 상자, 큰 패널', cls: 'rounded-xl' },
  { k: 'full', use: '칩, 태그, 탭 알약, 아바타', cls: 'rounded-full' },
];

export default function RadiusPage() {
  const v = useRootVars(R.map((r) => `--radius-${r.k}`));
  return (
    <>
      <PageHeader meta={meta} importLine="rounded-sm · rounded-md · rounded-lg · rounded-xl · rounded-full" />

      <Section title="단계">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {R.map((r) => (
            <div key={r.k} className="flex flex-col gap-3 rounded-xl border border-border bg-surface p-4">
              <span className={`block h-20 border-2 border-text bg-accent-soft ${r.cls}`} />
              <span>
                <span className="block font-mono text-[12.5px] font-semibold">
                  radius.{r.k} <span className="font-normal text-text-subtle">{v[`--radius-${r.k}`]}</span>
                </span>
                <span className="mt-1 block text-[13px] leading-[19px] text-text-muted">{r.use}</span>
              </span>
            </div>
          ))}
        </div>
      </Section>

      <Section title="겹친 모서리" description="면 안에 면을 넣을 때는 안쪽 모서리 = 바깥 모서리 − 안쪽 여백이 되도록 한 단계 작은 것을 고릅니다 (lg 카드 안의 md 버튼).">
        <div className="flex justify-center rounded-xl border border-border bg-bg p-8">
          <div className="w-full max-w-xs rounded-xl bg-surface p-2 shadow-2">
            <div className="rounded-lg bg-surface-2 p-2">
              <div className="grid h-12 place-items-center rounded-md bg-primary text-[15px] font-semibold text-on-primary">xl › lg › md</div>
            </div>
          </div>
        </div>
      </Section>

      <Section title="쓰는 법">
        <CodeTabs
          items={[
            { id: 'web', label: '웹 (React · Tailwind)', lang: 'tsx', code: `<div className="rounded-lg">카드</div>` },
            { id: 'swift', label: 'SwiftUI', lang: 'swift', code: `.clipShape(RoundedRectangle(cornerRadius: TenseigoRadius.lg, style: .continuous))` },
            { id: 'kotlin', label: 'Compose', lang: 'kotlin', code: `Modifier.clip(RoundedCornerShape(TenseigoRadius.lg))` },
          ]}
        />
      </Section>
    </>
  );
}
