import { sealStamps } from '@tenseigo/ui/stamps/SealStamp';
import contract from '@tenseigo/ui/stamps/SealStamp.contract.json';
import { CodeBlock, ContractPanel, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';
import { FamilyDemo, SizeToneGrid } from './StampKit.tsx';

export const meta: PageMeta = {
  title: 'SealStamp',
  category: 'stamps',
  order: 2,
  description: '한자 인 — 済(완료) · 検(검사필) · 初(처음) · 祝(축하) · 皆勤(개근) · 合格(합격) · 秀(아주 잘함). 원·네모·꽃 테두리에 붓으로 쓴 한자가 획 순서대로 그어집니다.',
  status: 'beta',
};

export default function SealStampPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { SealStamp, sealStamps } from '@tenseigo/ui/stamps/SealStamp';" />

      <Section title="예제">
        <FamilyDemo
          stamps={Object.values(sealStamps)}
          code={{
            web: `<SealStamp kind="sumi" />      // 済 — 복습을 끝낸 장면
<SealStamp kind="ken" />       // 検 — 검사필
<SealStamp kind="hatsu" />     // 初 — 처음 해 본 일
<SealStamp kind="iwai" />      // 祝 — 생일 · 진급
<SealStamp kind="kaikin" />    // 皆勤 — 개근
<SealStamp kind="goukaku" />   // 合格 — 시험 통과
<SealStamp kind="shu" />       // 秀 — 아주 잘함`,
            swift: `TSealStamp(kind: .sumi)      // 済 — 복습을 끝낸 장면
TSealStamp(kind: .ken)       // 検 — 검사필
TSealStamp(kind: .hatsu)     // 初 — 처음 해 본 일
TSealStamp(kind: .iwai)      // 祝 — 생일 · 진급
TSealStamp(kind: .kaikin)    // 皆勤 — 개근
TSealStamp(kind: .goukaku)   // 合格 — 시험 통과
TSealStamp(kind: .shu)       // 秀 — 아주 잘함`,
            kotlin: `TSealStamp(kind = TSealStampKind.Sumi)      // 済 — 복습을 끝낸 장면
TSealStamp(kind = TSealStampKind.Ken)       // 検 — 검사필
TSealStamp(kind = TSealStampKind.Hatsu)     // 初 — 처음 해 본 일
TSealStamp(kind = TSealStampKind.Iwai)      // 祝 — 생일 · 진급
TSealStamp(kind = TSealStampKind.Kaikin)    // 皆勤 — 개근
TSealStamp(kind = TSealStampKind.Goukaku)   // 合格 — 시험 통과
TSealStamp(kind = TSealStampKind.Shu)       // 秀 — 아주 잘함`,
          }}
        />
      </Section>

      <Section title="크기와 색">
        <SizeToneGrid stamp={sealStamps.sumi} />
      </Section>

      <Section
        title="새 한자 더하기"
        description="글꼴을 쓰지 않습니다 — 100×100 칸에 획 순서대로 path 를 적어 stamps/glyphs.ts 에 더하고, kanjiSeal() 로 테두리와 묶습니다. 손 떨림·기울기는 write() 가 도장 id 를 씨앗으로 더합니다."
      >
        <CodeBlock
          code={`// web/ui/src/stamps/glyphs.ts — 획 순서대로
出: ['M50 4 L50 90', 'M22 16 L22 46 L78 46 L78 16', 'M14 56 L14 92 L86 92 L86 56'],

// web/ui/src/stamps/sets.ts
const shusseki = kanjiSeal('shusseki', '出 · 출석', 5, 'round', '出', 54, 5.2);
//                       id          label       tilt  테두리  글자  크기 굵기`}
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
