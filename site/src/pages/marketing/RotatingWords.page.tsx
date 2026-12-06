import { Button } from '@tenseigo/ui/actions/Button';
import { RotatingWords } from '@tenseigo/ui/marketing/RotatingWords';
import contract from '@tenseigo/ui/marketing/RotatingWords.contract.json';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';
import { A11yNotes } from '../backoffice/AdminKit.tsx';

export const meta: PageMeta = {
  title: 'RotatingWords',
  category: 'marketing',
  order: 14,
  description: '문장 속 한 낱말이 차례로 바뀝니다(「일본어로 ___ 하기」). 서버 그림과 동작 줄이기는 첫 낱말에 멈춰 있고, 화면 읽기 프로그램은 바뀌지 않는 한 문장만 읽습니다.',
  status: 'beta',
};

const WORDS = ['주문', '길 묻기', '자기소개', '인사'];

/** 한 바퀴 돌고 멈추는 예제 — 지나간 뒤에도 다시 볼 수 있게 key 를 바꿔 처음부터 돌린다 */
function OneRound() {
  const [round, setRound] = useState(0);
  return (
    <div className="flex flex-col items-center gap-3">
      <p data-smoke-rotating="current" className="text-title text-text">
        <RotatingWords key={round} before="일본어로 " words={WORDS} after=" 하기" />
      </p>
      <Button size="sm" variant="secondary" onClick={() => setRound((n) => n + 1)}>
        다시 보기
      </Button>
    </div>
  );
}

export default function RotatingWordsPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { RotatingWords } from '@tenseigo/ui/marketing/RotatingWords';" />

      <Section title="예제">
        <Example
          title="첫 화면 제목"
          description="바뀌는 자리는 지금 낱말의 폭만 차지합니다. 낱말이 바뀌면 자리 폭이 부드럽게 늘거나 줄어, 뒤 글이 건너뛰지 않고 따라 움직입니다. 기본은 한 바퀴 돈 뒤 첫 낱말에서 멈춥니다. 「다시 보기」를 누르면 처음부터 다시 돕니다."
          code={{
            web: `<h1 className="text-display">
  <RotatingWords before="일본어로 " words={['주문', '길 묻기', '자기소개', '인사']} after=" 하기" />
</h1>`,
            swift: `TRotatingWords(before: "일본어로 ", words: ["주문", "길 묻기", "자기소개", "인사"], after: " 하기")
  .tenseigoText(ts.type.display)`,
            kotlin: `TRotatingWords(before = "일본어로 ", words = listOf("주문", "길 묻기", "자기소개", "인사"), after = " 하기",
  style = Tenseigo.type.display)`,
          }}
        >
          <OneRound />
        </Example>

        <Example
          title="계속 돌기 · 빠르게"
          description="rounds 를 0 으로 주면 멈추지 않습니다. 5초 넘게 움직이면 멈출 방법이 있어야 하므로, 멈추지 않는 띠는 짧은 문구에만 씁니다."
          code={{
            web: `<RotatingWords words={['봄', '여름', '가을', '겨울']} after="에도 매일 한 장면" interval={1600} rounds={0} />`,
            swift: `TRotatingWords(words: ["봄", "여름", "가을", "겨울"], after: "에도 매일 한 장면", interval: 1.6, rounds: 0)`,
            kotlin: `TRotatingWords(words = listOf("봄", "여름", "가을", "겨울"), after = "에도 매일 한 장면", interval = 1600, rounds = 0)`,
          }}
        >
          <p className="text-headline text-text">
            <RotatingWords words={['봄', '여름', '가을', '겨울']} after="에도 매일 한 장면" interval={1600} rounds={0} />
          </p>
        </Example>

        <Example
          title="가운데 맞춘 제목 — slotWidth"
          description={'가운데 맞춘 제목은 낱말 폭이 바뀌면 줄 전체가 좌우로 흔들립니다. slotWidth="longest" 를 주면 자리를 가장 긴 낱말 폭에 고정해 앞뒤 글이 움직이지 않습니다. 문장이 여러 줄로 접히는 곳에서 줄바꿈 자리가 바뀌면 안 될 때도 씁니다.'}
          code={{
            web: `<h1 className="text-center text-display">
  <RotatingWords slotWidth="longest" before="일본어로 " words={['주문', '길 묻기', '자기소개', '인사']} after=" 하기" />
</h1>`,
            swift: `TRotatingWords(before: "일본어로 ", words: ["주문", "길 묻기", "자기소개", "인사"], after: " 하기", slotWidth: .longest)
  .tenseigoText(ts.type.display)
  .frame(maxWidth: .infinity)`,
            kotlin: `Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.Center) {
  TRotatingWords(before = "일본어로 ", words = listOf("주문", "길 묻기", "자기소개", "인사"), after = " 하기",
    slotWidth = TRotatingWordsSlotWidth.Longest, style = Tenseigo.type.display)
}`,
          }}
        >
          <p data-smoke-rotating="longest" className="w-full text-center text-title text-text">
            <RotatingWords slotWidth="longest" before="일본어로 " words={WORDS} after=" 하기" />
          </p>
        </Example>
      </Section>

      <Section title="접근성">
        <A11yNotes
          items={[
            '보이는 부분은 aria-hidden 이고, 화면 읽기 프로그램은 「일본어로 주문 하기」 같은 한 문장만 읽습니다. 다른 문장이 필요하면 label 로 줍니다.',
            '동작 줄이기에서는 바뀌지 않고 첫 낱말에 멈춥니다. 자리 폭도 첫 낱말 그대로라 뒤 글이 움직이지 않습니다. 서버 그림도 첫 낱말이라 하이드레이션 차이가 없습니다.',
            '기본은 한 바퀴 뒤 멈춥니다 — 5초 넘게 저절로 움직이는 내용에는 멈출 방법이 있어야 합니다(WCAG 2.2.2).',
          ]}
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
