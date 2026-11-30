import { Button } from '@tenseigo/ui/actions/Button';
import { check, hanamaru, maru, Stamp } from '@tenseigo/ui/learning/Stamp';
import contract from '@tenseigo/ui/learning/Stamp.contract.json';
import { schoolStamps } from '@tenseigo/ui/stamps/SchoolStamp';
import { sealStamps } from '@tenseigo/ui/stamps/SealStamp';
import { seasonStamps } from '@tenseigo/ui/stamps/SeasonStamp';
import { teacherMarks } from '@tenseigo/ui/stamps/TeacherMarks';
import { Link } from '@tanstack/react-router';
import { RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { CodeBlock, ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';
import { ReplayButton, StampTile, useReplay } from '../stamps/StampKit.tsx';

export const meta: PageMeta = {
  title: 'Stamp',
  category: 'learning',
  order: 7,
  description: '손으로 찍은 듯한 도장. 1.3배에서 내려앉으며 획이 순서대로 그어집니다. ○ 정답 · ✓ 오답 · 💮 하나마루가 기본이고, 확장 도장은 같은 정의 모양으로 더합니다.',
  status: 'stable',
};

function ReplayDemo() {
  const [k, setK] = useState(0);
  return (
    <div className="flex w-full flex-col items-center gap-5">
      <div className="grid w-full grid-cols-3 gap-3">
        {[maru, check, hanamaru].map((s, i) => (
          <div key={s.id} className="flex aspect-[1.1] flex-col items-center justify-center gap-2.5 rounded-lg bg-bg">
            <Stamp key={k} stamp={s} delay={i * 180} />
            <span className="text-[13px] text-text-muted">{s.label}</span>
          </div>
        ))}
      </div>
      <Button variant="secondary" size="sm" leadingIcon={RotateCcw} onClick={() => setK(k + 1)}>
        다시 찍기
      </Button>
    </div>
  );
}

/** 기본 세 개와 같은 정의 모양의 확장 도장 맛보기 — 빨간 펜 채점 표시 넷 + 확장 도장 넷 */
const MORE = [
  teacherMarks.nijuumaru,
  teacherMarks.sankaku,
  teacherMarks.hoshi,
  teacherMarks.oohanamaru,
  schoolStamps.yokudekimashita,
  sealStamps.goukaku,
  sealStamps.sumi,
  seasonStamps.sakura,
];

const MORE_LINKS = [
  { slug: 'stamps', label: '도장 전체 모음' },
  { slug: 'teacher-marks', label: '채점 표시 (빨간 펜)' },
  { slug: 'school-stamp', label: '학교 도장' },
  { slug: 'seal-stamp', label: '한자 인' },
  { slug: 'season-stamp', label: '계절 도장' },
];

function MoreStamps() {
  const [round, replay] = useReplay();
  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        {MORE_LINKS.map((l) => (
          <Link
            key={l.slug}
            to="/$category/$slug"
            params={{ category: 'stamps', slug: l.slug }}
            className="inline-flex min-h-8 items-center rounded-full border border-border bg-surface px-3 text-caption font-semibold text-text outline-offset-2 hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-focus"
          >
            {l.label} →
          </Link>
        ))}
        <span className="flex-1" />
        <ReplayButton onClick={replay} label="모두 다시 찍기" />
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {MORE.map((s, i) => (
          <StampTile key={s.id} stamp={s} size={84} round={round} delay={i * 120} />
        ))}
      </div>
    </>
  );
}

export default function StampPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { Stamp, maru, check, hanamaru } from '@tenseigo/ui/learning/Stamp';" />

      <Section title="예제">
        <Example
          description="다시 찍기를 누르면 처음부터 다시 그립니다 (key 를 바꿔 새로 그림 — 이전 상태를 즉시 비우고 다시 채운다). 동작 줄이기를 켜면 다 그려진 모양이 페이드로만 나타납니다."
          code={{
            web: `<Stamp stamp={maru} />
<Stamp stamp={check} delay={180} />
<Stamp stamp={hanamaru} delay={360} />

// 다시 찍기: key 를 바꾼다
<Stamp key={round} stamp={maru} />`,
            swift: `TStamp(stamp: .maru)
TStamp(stamp: .check, delay: 180)
TStamp(stamp: .hanamaru, delay: 360)

// 다시 찍기: id 를 바꾼다
TStamp(stamp: .maru).id(round)`,
            kotlin: `TStamp(stamp = TStamps.Maru)
TStamp(stamp = TStamps.Check, delay = 180)
TStamp(stamp = TStamps.Hanamaru, delay = 360)

// 다시 찍기: key 를 바꾼다
key(round) { TStamp(stamp = TStamps.Maru) }`,
          }}
        >
          <ReplayDemo />
        </Example>
      </Section>

      <Section
        title="더 많은 도장"
        description="기본 세 개와 같은 손맛으로 그은 도장이 stamps 분류에 더 있습니다 — ◎ △ ☆ 같은 빨간 펜 채점 표시, よくできました 학교 도장, 한자 인, 계절 도장. 칸을 누르면 그 도장만 다시 찍고, 위 링크로 가족별 페이지에 갑니다."
      >
        <Example
          align="stretch"
          code={{
            web: `import { TeacherMarks } from '@tenseigo/ui/stamps/TeacherMarks';
import { SchoolStamp } from '@tenseigo/ui/stamps/SchoolStamp';

<TeacherMarks kind="nijuumaru" />          // ◎ 아주 잘함
<SchoolStamp kind="yokudekimashita" />     // よくできました`,
            swift: `TStamp(stamp: .nijuumaru)          // ◎ 아주 잘함
TSchoolStamp(kind: .yokudekimashita)   // よくできました`,
            kotlin: `TStamp(stamp = TStamps.Nijuumaru)                         // ◎ 아주 잘함
TSchoolStamp(kind = TSchoolStampKind.Yokudekimashita)     // よくできました`,
          }}
        >
          <MoreStamps />
        </Example>
      </Section>

      <Section title="크기와 색">
        <VariantGrid columns={4}>
          <Variant label="size 48" note="ChoiceCard 안 표시">
            <Stamp stamp={maru} size={48} animate={false} />
          </Variant>
          <Variant label="size 84" note="기본">
            <Stamp stamp={maru} animate={false} />
          </Variant>
          <Variant label="tone accent" note="계절 포인트">
            <Stamp stamp={hanamaru} tone="accent" animate={false} />
          </Variant>
          <Variant label="tone text" note="먹색">
            <Stamp stamp={check} tone="text" animate={false} />
          </Variant>
        </VariantGrid>
      </Section>

      <Section
        title="새 도장 더하기"
        description="확장 도장(よくできました, 済, 계절 도장 …)은 web/ui/src/stamps/ 에 정의 하나씩 만듭니다. 100×100 좌표의 SVG path 는 iOS·Android 가 그대로 씁니다."
      >
        <CodeBlock
          code={`// web/ui/src/stamps/Sumi.tsx — 済 (완료)
import { Stamp, type StampDefinition, type StampProps } from '../learning/Stamp.tsx';

export const sumi: StampDefinition = {
  id: 'sumi',
  label: '완료',
  tone: 'correct',
  tilt: -6,
  strokes: [
    { d: 'M50 6A44 44 0 1 1 49.9 6', weight: 'fine', duration: 520 },   // 테두리 원
    { d: 'M30 34 L44 34 …', duration: 300, delay: 420 },                 // 획 순서대로 (굵기 기본 stamp.stroke)
  ],
};

export function Sumi(props: Omit<StampProps, 'stamp'>) {
  return <Stamp stamp={sumi} {...props} />;
}`}
        />
      </Section>

      <Section title="속성">
        <PropsTable props={contract.props} />
      </Section>

      <Section title="플랫폼 계약">
        <ContractPanel contract={contract} />
      </Section>
    </>
  );
}
