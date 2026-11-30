import { Card } from '@tenseigo/ui/data-display/Card';
import { Truncate } from '@tenseigo/ui/data-display/Truncate';
import contract from '@tenseigo/ui/data-display/Truncate.contract.json';
import { Slider } from '@tenseigo/ui/inputs/Slider';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'Truncate',
  category: 'data-display',
  order: 23,
  description: '긴 글을 N 줄로 자르고 「더 보기 / 접기」 단추를 둡니다. 단추는 정말 넘칠 때만 보이고, 폭이 바뀌면 다시 잽니다. 서버 그림은 단추 없이 잘린 글이라 첫 화면이 같습니다.',
  status: 'beta',
};

const LONG =
  '봄 학기 첫날, 주인공은 새 교복을 입고 처음으로 혼자 등교합니다. 교문 앞에서 같은 반이 될 사쿠라를 만나 인사를 나누고, 담임 선생님의 자기소개를 들은 뒤 반 친구들 앞에서 자기 이름을 말해 봅니다. 이 장면에서는 はじめまして · よろしくお願いします 같은 첫인사와, 이름을 말하는 문형 「〜です」 를 익힙니다.';

/** 막대로 카드 폭을 바꿔, 넘칠 때만 「더 보기」가 나타나고 사라지는 것을 본다 */
function Resizable() {
  const [width, setWidth] = useState(448);
  return (
    <div className="flex w-full flex-col items-center gap-4">
      <div className="max-w-full" style={{ width }}>
        <Card>
          <Truncate lines={3} className="text-body">
            {LONG}
          </Truncate>
        </Card>
      </div>
      <Slider label="카드 폭" value={width} onValueChange={setWidth} min={280} max={840} step={8} format={(v) => `${v}px`} className="w-full max-w-xs" />
    </div>
  );
}

export default function TruncatePage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { Truncate } from '@tenseigo/ui/data-display/Truncate';" />

      <Section title="예제">
        <Example
          title="장면 소개"
          description="세 줄을 넘으면 「더 보기」 가 부드럽게 나타납니다. 막대로 카드 폭을 바꾸면 다시 재서, 넘치지 않으면 단추가 사라집니다."
          code={{
            web: `<Truncate lines={3}>{scene.summary}</Truncate>`,
            swift: `TTruncate(scene.summary, lines: 3)`,
            kotlin: `TTruncate(text = scene.summary, lines = 3)`,
          }}
        >
          <Resizable />
        </Example>
      </Section>

      <Section title="변형과 상태">
        <VariantGrid columns={2}>
          <Variant label="넘치지 않음" note="단추 없음">
            <Truncate lines={3} className="text-body">
              짧은 소개는 자르지 않아요.
            </Truncate>
          </Variant>
          <Variant label="lines=2 · defaultExpanded" note="펼친 채 시작 — 「접기」">
            <Truncate lines={2} defaultExpanded className="text-body">
              {LONG}
            </Truncate>
          </Variant>
        </VariantGrid>
      </Section>

      <Section title="접근성">
        <ul className="list-disc space-y-1 pl-5 text-[15px] leading-[24px] text-text-muted">
          <li>단추는 aria-expanded 로 펼침을 알리고, 자르는 글을 aria-controls 로 가리킵니다.</li>
          <li>잘린 뒷부분도 화면 읽기 프로그램은 끝까지 읽습니다 — 보이는 것만 자릅니다.</li>
          <li>단추는 화면이 뜬 뒤 넘침을 재고 나서 생깁니다. 서버와 첫 화면에는 단추가 없습니다.</li>
        </ul>
      </Section>

      <Section title="속성">
        <PropsTable props={contract.props} />
      </Section>

      <Section title="플랫폼 계약" description="웹 구현이 아니라 이 계약이 기준입니다 (web/ui/src/data-display/Truncate.contract.json).">
        <ContractPanel contract={contract} />
      </Section>
    </>
  );
}
