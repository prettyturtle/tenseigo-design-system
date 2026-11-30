import { Button } from '@tenseigo/ui/actions/Button';
import { schoolStamps, SchoolStamp, type SchoolStampKind } from '@tenseigo/ui/stamps/SchoolStamp';
import contract from '@tenseigo/ui/stamps/SchoolStamp.contract.json';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';
import { FamilyDemo, SizeToneGrid } from './StampKit.tsx';

export const meta: PageMeta = {
  title: 'SchoolStamp',
  category: 'stamps',
  order: 1,
  description: '선생님 도장 — よくできました · たいへんよくできました · がんばりました · もうすこし. 꽃·동그라미 테두리 안에 손글씨 히라가나가 오른쪽 줄부터 세로로 써집니다.',
  status: 'beta',
};

const GRADE: { kind: SchoolStampKind; score: string }[] = [
  { kind: 'taihenYokudekimashita', score: '10 / 10' },
  { kind: 'yokudekimashita', score: '8 / 10' },
  { kind: 'ganbarimashita', score: '6 / 10' },
  { kind: 'mousukoshi', score: '3 / 10' },
];

/** 받아쓰기 공책 — 제출하면 점수에 맞는 도장이 귀퉁이에 찍힌다 */
function NotebookDemo() {
  const [i, setI] = useState<number | null>(null);
  const [round, setRound] = useState(0);
  const g = i === null ? null : GRADE[i]!;
  return (
    <div className="flex w-full flex-col items-center gap-4">
      <div className="relative w-full max-w-md rounded-lg border border-border bg-bg p-5">
        <p className="text-caption text-text-subtle">かきとり · 받아쓰기 5회</p>
        <p className="jp mt-2 text-ja-line text-text">きょうは いい てんき です。</p>
        <p className="jp mt-1 text-ja-line text-text">がっこうへ いきます。</p>
        <p className="mt-3 text-label text-text-muted tabular-nums" aria-live="polite">
          {g ? `점수 ${g.score}` : '아직 채점 전'}
        </p>
        {/* 도장 자리는 공책 위에 겹친다 — 찍혀도 글줄이 움직이지 않는다 */}
        <div className="absolute top-2 right-2 size-24">{g && <SchoolStamp key={round} kind={g.kind} size={96} />}</div>
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        {GRADE.map((x, k) => (
          <Button
            key={x.kind}
            variant={i === k ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => {
              setI(k);
              setRound((r) => r + 1);
            }}
          >
            {x.score}
          </Button>
        ))}
      </div>
    </div>
  );
}

export default function SchoolStampPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { SchoolStamp, schoolStamps } from '@tenseigo/ui/stamps/SchoolStamp';" />

      <Section title="예제">
        <FamilyDemo
          stamps={Object.values(schoolStamps)}
          code={{
            web: `<SchoolStamp kind="yokudekimashita" />
<SchoolStamp kind="taihenYokudekimashita" delay={160} />
<SchoolStamp kind="ganbarimashita" size={64} />
<SchoolStamp kind="mousukoshi" />   // 꾸중이 아니라 격려 — 차분한 먹색

// 정의만 꺼내 learning/Stamp 에 넘겨도 같다
<Stamp stamp={schoolStamps.yokudekimashita} />`,
            swift: `TSchoolStamp(kind: .yokudekimashita)
TSchoolStamp(kind: .taihenYokudekimashita, delay: 160)
TSchoolStamp(kind: .ganbarimashita, size: 64)
TSchoolStamp(kind: .mousukoshi)   // 꾸중이 아니라 격려 — 차분한 먹색

// 정의만 꺼내 TStamp 에 넘겨도 같다
TStamp(stamp: .yokudekimashita)`,
            kotlin: `TSchoolStamp(kind = TSchoolStampKind.Yokudekimashita)
TSchoolStamp(kind = TSchoolStampKind.TaihenYokudekimashita, delay = 160)
TSchoolStamp(kind = TSchoolStampKind.Ganbarimashita, size = 64.dp)
TSchoolStamp(kind = TSchoolStampKind.Mousukoshi)   // 꾸중이 아니라 격려 — 차분한 먹색

// 정의만 꺼내 TStamp 에 넘겨도 같다
TStamp(stamp = TStamps.Yokudekimashita)`,
          }}
        />
        <Example
          title="채점 공책"
          description="점수를 누르면 그에 맞는 도장이 공책 귀퉁이에 찍힙니다. 도장은 글 위에 겹쳐 찍혀 글줄이 움직이지 않습니다."
          code={{
            web: `<div className="relative …">
  …공책…
  <div className="absolute top-2 right-2 size-24">
    {graded && <SchoolStamp key={round} kind={kind} size={96} />}
  </div>
</div>`,
            swift: `ZStack(alignment: .topTrailing) {
  // …공책…
  if graded {
    TSchoolStamp(kind: kind, size: 96)
      .id(round)
      .padding(TenseigoSpace.s2)
  }
}`,
            kotlin: `Box {
  // …공책…
  if (graded) {
    key(round) {
      TSchoolStamp(kind = kind, size = 96.dp, modifier = Modifier.align(Alignment.TopEnd).padding(TenseigoSpace.s2))
    }
  }
}`,
          }}
        >
          <NotebookDemo />
        </Example>
      </Section>

      <Section title="크기와 색">
        <SizeToneGrid stamp={schoolStamps.yokudekimashita} />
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
