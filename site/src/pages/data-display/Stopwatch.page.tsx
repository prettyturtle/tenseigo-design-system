import { Button } from '@tenseigo/ui/actions/Button';
import { Stopwatch } from '@tenseigo/ui/data-display/Stopwatch';
import contract from '@tenseigo/ui/data-display/Stopwatch.contract.json';
import { useState } from 'react';
import { A11yNotes } from '../backoffice/AdminKit.tsx';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'Stopwatch',
  category: 'data-display',
  order: 26.5,
  description: '세어 올라가는 시간입니다. 시작 · 일시 정지 · 초기화가 있고, 분:초 또는 십분의 일초까지 보입니다. 서버가 그린 첫 화면은 늘 00:00 이고 화면이 뜬 뒤에만 째깍입니다.',
  status: 'beta',
};

function Controlled() {
  const [running, setRunning] = useState(false);
  return (
    <div className="flex flex-col items-center gap-3">
      <span className="text-title">
        <Stopwatch running={running} onRunningChange={setRunning} format="tenths" controls={false} label="말한 시간" />
      </span>
      <Button size="sm" variant={running ? 'secondary' : 'primary'} onClick={() => setRunning(!running)}>
        {/* 두 글자를 같은 칸에 겹쳐 두어 바뀌어도 버튼 폭이 그대로다 */}
        <span className="grid">
          <span className={running ? 'invisible [grid-area:1/1]' : '[grid-area:1/1]'}>말하기 시작</span>
          <span className={running ? '[grid-area:1/1]' : 'invisible [grid-area:1/1]'}>말하기 끝</span>
        </span>
      </Button>
    </div>
  );
}

export default function StopwatchPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { Stopwatch } from '@tenseigo/ui/data-display/Stopwatch';" />

      <Section title="예제">
        <Example
          title="기본"
          description="시작을 누르면 세기 시작하고, 같은 버튼이 「일시 정지」로 바뀝니다. 0 이 아니면 초기화를 누를 수 있습니다. 글자 크기는 감싸는 요소에서 정합니다."
          code={{
            web: `<p className="text-title"><Stopwatch /></p>`,
            swift: `TStopwatch().tenseigoText(ts.type.title)`,
            kotlin: `ProvideTextStyle(Tenseigo.type.title) { TStopwatch() }`,
          }}
        >
          <p className="text-title">
            <Stopwatch />
          </p>
        </Example>
        <Example
          title="부모가 조절 · 십분의 일초"
          description="running 을 넘기면 부모가 상태를 가집니다. controls={false} 면 시간만 보이고, 말하기 연습처럼 다른 버튼이 시작 · 끝을 정합니다."
          code={{
            web: `<Stopwatch running={speaking} onRunningChange={setSpeaking} format="tenths" controls={false} label="말한 시간" />`,
            swift: `TStopwatch(running: $speaking, format: .tenths, controls: false, label: "말한 시간")`,
            kotlin: `TStopwatch(running = speaking, onRunningChange = { speaking = it }, format = StopwatchFormat.Tenths, controls = false, label = "말한 시간")`,
          }}
        >
          <Controlled />
        </Example>
      </Section>

      <Section title="변형" description="서버 그림은 기기 시계를 읽지 않아 늘 0 입니다.">
        <VariantGrid columns={2}>
          <Variant label="format=clock" note="00:00 · 한 시간 넘으면 1:02:05">
            <span className="text-headline">
              <Stopwatch controls={false} />
            </span>
          </Variant>
          <Variant label="format=tenths" note="00:00.0">
            <span className="text-headline">
              <Stopwatch controls={false} format="tenths" />
            </span>
          </Variant>
        </VariantGrid>
      </Section>

      <Section title="접근성">
        <A11yNotes
          items={[
            '시간은 role="timer" 라 째깍일 때마다 읽지 않습니다. label 을 주면 시간 앞에 읽어 줍니다.',
            '시작 · 일시 정지는 한 버튼의 이름이 바뀝니다. 고정 폭 숫자라 째깍여도 버튼이 옆으로 흔들리지 않습니다.',
            '지난 시간은 기기 시계가 아니라 화면이 뜬 뒤의 경과로 세어, 탭이 가려졌다 돌아와도 맞습니다.',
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
