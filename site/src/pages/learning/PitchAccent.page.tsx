import { PitchAccent } from '@tenseigo/ui/learning/PitchAccent';
import contract from '@tenseigo/ui/learning/PitchAccent.contract.json';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'PitchAccent',
  category: 'learning',
  order: 41,
  description: '높낮이 줄. 가나 위에 박마다 높음·낮음을 선으로 잇고 내려가는 자리에 꺾인 내림 표시를 둡니다. 악센트 번호나 박마다 높낮이를 받습니다.',
  status: 'beta',
};

// 문서용 예시 — 실제 악센트 번호는 장면 데이터(어휘)에 함께 적어 넘긴다
const WORDS = [
  { kana: 'さくら', accent: 0, note: '0 평판 — 낮게 시작해 높게 이어짐' },
  { kana: 'はし', accent: 1, note: '1 머리 높음 — 箸(젓가락)' },
  { kana: 'たまご', accent: 2, note: '2 — 둘째 박 뒤에서 내려감' },
  { kana: 'はし', accent: 2, note: '2 끝 높음 — 橋(다리). 높낮이는 평판과 같고 끝에 내림 표시' },
];

export default function PitchAccentPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { PitchAccent } from '@tenseigo/ui/learning/PitchAccent';" />

      <Section title="예제">
        <Example
          title="악센트 번호로"
          description="0 은 평판, n 은 n 번째 박 뒤에서 내려갑니다. 작은 ゃゅょ 는 앞 박에 붙고 っ · ん · ー 는 한 박입니다. 화면 읽기 프로그램은 「はし, 높낮이: 높고 낮고」처럼 읽습니다."
          code={{
            web: `<p className="text-ja-line">
  <PitchAccent kana="はし" accent={1} />
</p>`,
            swift: `TPitchAccent(kana: "はし", accent: 1)
  .tenseigoText(ts.type.jaLine, family: .jp)`,
            kotlin: `ProvideTextStyle(Tenseigo.type.jaLine) {
  TPitchAccent(kana = "はし", accent = 1)
}`,
          }}
        >
          <p className="text-ja-line">
            <PitchAccent kana="はし" accent={1} />
          </p>
        </Example>
        <Example
          title="높낮이를 직접"
          description="박마다 'H' · 'L' 을 넘기면 그대로 그립니다. 내림 표시는 처음 높음 → 낮음 자리에 붙습니다."
          code={{
            web: `<PitchAccent kana="きょうしつ" levels={['L', 'H', 'H', 'L']} />`,
            swift: `TPitchAccent(kana: "きょうしつ", levels: [.low, .high, .high, .low])`,
            kotlin: `TPitchAccent(kana = "きょうしつ", levels = listOf(Pitch.L, Pitch.H, Pitch.H, Pitch.L))`,
          }}
        >
          <p className="text-ja-line">
            <PitchAccent kana="きょうしつ" levels={['L', 'H', 'H', 'L']} />
          </p>
        </Example>
      </Section>

      <Section title="악센트 종류">
        <VariantGrid columns={4}>
          {WORDS.map((w, i) => (
            <Variant key={i} label={`accent={${w.accent}}`} note={w.note}>
              <p className="text-ja-line">
                <PitchAccent kana={w.kana} accent={w.accent} />
              </p>
            </Variant>
          ))}
        </VariantGrid>
      </Section>

      <Section title="데이터">
        <p className="text-body text-text-muted">부품 안에는 악센트 사전이 없습니다. 악센트 번호는 어휘 데이터에 함께 적어 넘깁니다. 출판된 악센트 사전의 데이터를 옮겨 쓸 때는 사용 허락을 먼저 확인합니다.</p>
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
