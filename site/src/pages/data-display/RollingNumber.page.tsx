import { Button } from '@tenseigo/ui/actions/Button';
import { RollingNumber } from '@tenseigo/ui/data-display/RollingNumber';
import contract from '@tenseigo/ui/data-display/RollingNumber.contract.json';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'RollingNumber',
  category: 'data-display',
  order: 25,
  description: '값이 바뀌면 자리마다 숫자 띠가 새 값까지 굴러가는 숫자 (경험치가 오를 때). 성적 숫자 패턴 — deliberate + standard. 서버 그림은 마지막 값이고, 동작 줄이기면 바로 바뀝니다.',
  status: 'beta',
};

function Xp() {
  const [xp, setXp] = useState(1280);
  return (
    <div className="flex flex-col items-center gap-4">
      <p className="text-title">
        <RollingNumber value={xp} /> <span className="text-label text-text-muted">XP</span>
      </p>
      <div className="flex flex-wrap justify-center gap-2">
        <Button size="sm" onClick={() => setXp((v) => v + 15)}>
          +15
        </Button>
        <Button size="sm" variant="secondary" onClick={() => setXp((v) => v + 250)}>
          +250
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setXp(1280)}>
          처음 값으로
        </Button>
      </div>
    </div>
  );
}

/** 결과 화면처럼 처음 뜰 때 0 에서 굴러간다 — 「다시 보기」는 새로 붙여 처음 뜨는 순간을 되풀이한다 */
function FromZero() {
  const [n, setN] = useState(0);
  return (
    <div className="flex flex-col items-center gap-4">
      <p className="text-title">
        <RollingNumber key={n} from={0} value={120} /> <span className="text-label text-text-muted">XP</span>
      </p>
      <Button size="sm" variant="secondary" onClick={() => setN(n + 1)}>
        다시 보기
      </Button>
    </div>
  );
}

export default function RollingNumberPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { RollingNumber } from '@tenseigo/ui/data-display/RollingNumber';" />

      <Section title="예제">
        <Example
          title="경험치"
          description="바뀐 자리만 굴러갑니다. 고정 폭 숫자라 굴러도 옆 글자가 밀리지 않고, 글자 크기 · 굵기는 감싼 글을 따릅니다."
          code={{
            web: `<p className="text-title"><RollingNumber value={xp} /> XP</p>`,
            swift: `// snippet: partial
Text(xp, format: .number).monospacedDigit().contentTransition(.numericText(value: Double(xp)))
  .tenseigoText(ts.type.title) // 값을 바꿀 때 withAnimation(ts.reduceMotion ? nil : TenseigoEase.standard(TenseigoDuration.deliberate))`,
            kotlin: `TRollingNumber(value = xp, style = Tenseigo.type.title)`,
          }}
        >
          <Xp />
        </Example>

        <Example
          title="처음 뜰 때 0 에서"
          description="from 을 주면 처음 뜰 때 그 값에서 value 까지 굴러갑니다. 서버와 브라우저의 첫 그림이 둘 다 from 이라 하이드레이션이 같고, 화면이 뜬 뒤 굴러갑니다. 읽어 주는 값은 처음부터 마지막 값(120) 하나입니다."
          code={{
            web: `<RollingNumber from={0} value={earned} />`,
            swift: `@State var shown = 0
Text(shown, format: .number).monospacedDigit().contentTransition(.numericText(value: Double(shown)))
  .onAppear { withAnimation(ts.reduceMotion ? nil : TenseigoEase.standard(TenseigoDuration.deliberate)) { shown = earned } }`,
            kotlin: `TRollingNumber(value = earned, from = 0)`,
          }}
        >
          <FromZero />
        </Example>
      </Section>

      <Section title="접근성">
        <ul className="list-disc space-y-1 pl-5 text-[15px] leading-[24px] text-text-muted">
          <li>화면 읽기 프로그램은 마지막 값 하나(「1,295」)만 읽고, 굴러가는 띠는 읽지 않습니다.</li>
          <li>바뀐 값을 알려야 하면 감싸는 쪽에 알림(라이브 영역)을 둡니다.</li>
          <li>동작 줄이기면 굴리지 않고 바로 새 값을 보여 줍니다.</li>
        </ul>
      </Section>

      <Section title="속성">
        <PropsTable props={contract.props} />
      </Section>

      <Section title="플랫폼 계약" description="웹 구현이 아니라 이 계약이 기준입니다 (web/ui/src/data-display/RollingNumber.contract.json).">
        <ContractPanel contract={contract} />
      </Section>
    </>
  );
}
