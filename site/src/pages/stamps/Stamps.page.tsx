import { check, hanamaru, maru, type StampDefinition } from '@tenseigo/ui/learning/Stamp';
import { nameSealFrame } from '@tenseigo/ui/stamps/NameSeal';
import { radioStamps } from '@tenseigo/ui/stamps/RadioTaisoCard';
import { schoolStamps, stampToSvg } from '@tenseigo/ui/stamps/SchoolStamp';
import { sealStamps } from '@tenseigo/ui/stamps/SealStamp';
import { seasonStamps } from '@tenseigo/ui/stamps/SeasonStamp';
import { rallyStamps } from '@tenseigo/ui/stamps/StampRally';
import { teacherMarks } from '@tenseigo/ui/stamps/TeacherMarks';
import { useState } from 'react';
import { CodeBlock, Example, PageHeader, Section, type PageMeta } from '../../kit';
import { Choice, ReplayButton, SIZES, StampTile, useReplay } from './StampKit.tsx';

export const meta: PageMeta = {
  title: 'Stamps',
  category: 'stamps',
  order: 0,
  description: '손으로 찍은 도장 전체 모음 — 채점 표시(빨간 펜), 학교 도장, 한자 인, 이름 인감, 라디오 체조, 계절, 스탬프 랠리. 테두리의 출렁임·마른 붓 겹획·잉크 점까지 전부 SVG path 하나에 들어 있어 웹·iOS·Android 가 같은 원본을 씁니다.',
  status: 'beta',
};

const FAMILIES: { title: string; note: string; stamps: StampDefinition[] }[] = [
  { title: '기본 (learning/Stamp)', note: '정답 · 오답 · 만점', stamps: [maru, check, hanamaru] },
  { title: '채점 표시 (선생님 빨간 펜)', note: '◎ · △ · ☆ · 큰 하나마루 · くるくる · 물결 · 화살표 · 「」 — 테두리 없는 펜 자국', stamps: Object.values(teacherMarks) },
  { title: '학교 도장', note: '꽃·동그라미 테두리 + 세로쓰기 히라가나', stamps: Object.values(schoolStamps) },
  { title: '한자 인', note: '원 · 네모 · 꽃 테두리 + 붓 한자', stamps: Object.values(sealStamps) },
  { title: '이름 인감 · 라디오 체조', note: '테두리 (이름은 NameSeal 이 얹음) · 출석 도장', stamps: [nameSealFrame('round'), nameSealFrame('square'), ...Object.values(radioStamps)] },
  { title: '계절 · 명소', note: '계절 이벤트 · 스탬프 랠리 칸', stamps: [...Object.values(seasonStamps), ...Object.values(rallyStamps)] },
];

export default function StampsPage() {
  const [round, replayAll] = useReplay();
  const [size, setSize] = useState(96);
  const [picked, setPicked] = useState<StampDefinition>(schoolStamps.yokudekimashita);
  const count = FAMILIES.slice(1).reduce((n, f) => n + f.stamps.length, 0);

  return (
    <>
      <PageHeader meta={meta} importLine="import { SchoolStamp } from '@tenseigo/ui/stamps/SchoolStamp';" />

      <Section
        title="모두 보기"
        description={`기본 3개 + 확장 ${count}개. 칸을 누르면 그 도장만 다시 찍고, 아래 SVG 원본이 그 도장으로 바뀝니다. 색은 토큰(stamp.correct · stamp.wrong · color.accentStrong)이라 다크 모드·계절을 그대로 따릅니다.`}
      >
        <Example
          align="stretch"
          code={{
            web: `import { Stamp } from '@tenseigo/ui/learning/Stamp';
import { schoolStamps } from '@tenseigo/ui/stamps/SchoolStamp';
import { sealStamps } from '@tenseigo/ui/stamps/SealStamp';

<Stamp stamp={schoolStamps.yokudekimashita} size={96} />
<Stamp stamp={sealStamps.goukaku} size={96} delay={140} />

// 다시 찍기: key 를 바꾼다
<Stamp key={round} stamp={schoolStamps.yokudekimashita} size={96} />`,
            swift: `TSchoolStamp(kind: .yokudekimashita, size: 96)
TSealStamp(kind: .goukaku, size: 96, delay: 140)

// 다시 찍기: id 를 바꾼다
TSchoolStamp(kind: .yokudekimashita, size: 96).id(round)`,
            kotlin: `TSchoolStamp(kind = TSchoolStampKind.Yokudekimashita, size = 96.dp)
TSealStamp(kind = TSealStampKind.Goukaku, size = 96.dp, delay = 140)

// 다시 찍기: key 를 바꾼다
key(round) { TSchoolStamp(kind = TSchoolStampKind.Yokudekimashita, size = 96.dp) }`,
          }}
        >
          <div className="flex flex-wrap items-center gap-3">
            <Choice label="도장 크기" value={size} options={SIZES} onChange={setSize} />
            <span className="flex-1" />
            <ReplayButton onClick={replayAll} label="모두 다시 찍기" />
          </div>
          {FAMILIES.map((f) => (
            <div key={f.title} className="mt-2">
              <h3 className="text-label text-text">
                {f.title} <span className="font-normal text-text-subtle">· {f.note}</span>
              </h3>
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
                {f.stamps.map((s, i) => (
                  <StampTile key={s.id} stamp={s} size={size} round={round} delay={i * 140} selected={picked.id === s.id} onSelect={() => setPicked(s)} />
                ))}
              </div>
            </div>
          ))}
        </Example>
      </Section>

      <Section
        title="SVG 원본 (세 플랫폼 공용)"
        description="stampToSvg(정의) 가 만드는 독립 SVG 입니다. 획마다 path 하나, 순서·시간·지연은 data-* 로 함께 실려 iOS(Path.trim)·Android(PathMeasure) 자산 생성기가 그대로 읽습니다. filter·blend 는 쓰지 않습니다."
      >
        <CodeBlock lang="svg" code={stampToSvg(picked)} />
      </Section>

      <Section title="손맛 규칙" description="새 도장을 만들 때 지키는 것 — 전부 path 로 표현합니다.">
        <ul className="grid gap-2 text-body text-text-muted">
          <li>테두리는 반지름이 천천히 출렁이는 원(ring), 꽃잎 테두리(scallop), 한 획으로 돈 둥근 네모(squareFrame) 중 하나 — 끝이 시작을 살짝 지나칩니다.</li>
          <li>잉크 질감은 원 안쪽의 얇은 마른 붓 겹획과 테두리 밖 잉크 점(speck) 두어 개로 냅니다.</li>
          <li>글자는 글꼴이 아니라 획 path (stamps/glyphs.ts) — 글자마다 기울기·크기·위치가 조금씩 다르고, 곧은 선도 가운데가 살짝 휩니다 (wobble).</li>
          <li>흔들림은 도장 id 를 씨앗으로 한 의사 난수라 매번 같은 모양이 나옵니다. 다 찍히기까지 2.2초 이하.</li>
        </ul>
      </Section>
    </>
  );
}
