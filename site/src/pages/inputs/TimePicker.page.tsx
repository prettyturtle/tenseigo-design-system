import { formatTimeLabel, TimePicker } from '@tenseigo/ui/inputs/TimePicker';
import contract from '@tenseigo/ui/inputs/TimePicker.contract.json';
import { UI_TEXT } from '@tenseigo/ui/lib/uiText';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';
import { A11yNotes } from '../backoffice/AdminKit';

export const meta: PageMeta = {
  title: 'TimePicker',
  category: 'inputs',
  order: 21,
  description: '시각 고르기 — 입력칸 모양 버튼을 누르면 칸에 붙어 바퀴(오전·오후 · 시 · 분)가 열립니다. 값은 하루 안의 HH:mm 입니다.',
  status: 'beta',
};

function ReminderDemo() {
  const [time, setTime] = useState('19:30');
  return (
    <div className="w-full max-w-sm">
      <TimePicker label="매일 학습 알림" value={time} onValueChange={setTime} minuteStep={5} help={time ? `매일 ${formatTimeLabel(time, UI_TEXT.ko)}에 알려 드려요` : '알림을 받을 시간을 골라요'} />
    </div>
  );
}

export default function TimePickerPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { TimePicker } from '@tenseigo/ui/inputs/TimePicker';" />
      <Section title="예제">
        <Example
          title="매일 학습 알림"
          description="5분 간격. 바퀴가 멈추면 바로 값이 바뀌고, 「확인」 · 바깥 누름 · Esc 로 닫습니다."
          code={{
            web: `const [time, setTime] = useState('19:30');
<TimePicker label="매일 학습 알림" value={time} onValueChange={setTime} minuteStep={5} />`,
            swift: `@State private var time = "19:30"

TTimePicker("매일 학습 알림", value: $time, minuteStep: 5)`,
            kotlin: `var time by remember { mutableStateOf("19:30") }

TTimePicker(label = "매일 학습 알림", value = time, onValueChange = { time = it }, minuteStep = 5)`,
          }}
        >
          <ReminderDemo />
        </Example>
        <Example
          title="24시간"
          code={{
            web: `<TimePicker label="점검 시작" hourCycle={24} defaultValue="02:00" minuteStep={10} />`,
            swift: `TTimePicker("점검 시작", value: $time, hourCycle: .h24, minuteStep: 10)`,
            kotlin: `TTimePicker(label = "점검 시작", value = time, onValueChange = { time = it }, hourCycle = HourCycle.H24, minuteStep = 10)`,
          }}
        >
          <div className="w-full max-w-sm">
            <TimePicker label="점검 시작" hourCycle={24} defaultValue="02:00" minuteStep={10} />
          </div>
        </Example>
        <Example
          title="칸 id — 오류 요약 · 바깥 label 에서 이 칸으로"
          description="id 를 주면 칸(버튼)에 그대로 붙습니다. 오류 요약(ErrorSummary)의 링크나 바깥 label 이 이 칸으로 포커스를 옮길 수 있습니다. 주지 않으면 지금처럼 자동 id 입니다."
          code={{
            web: `<ErrorSummary errors={[{ id: 'remind-at', message: '알림 시간을 선택해 주세요' }]} />
<TimePicker id="remind-at" label="알림 시간" status="error" help="알림 시간을 선택해 주세요" />`,
            swift: `// snippet: partial
TTimePicker("알림 시간", value: $time)
  .focused($focus, equals: .remindAt)`,
            kotlin: `TTimePicker(label = "알림 시간", value = time, onValueChange = { time = it }, modifier = Modifier.focusRequester(timeFocus))`,
          }}
        >
          <TimePicker className="w-64" id="doc-time-remind" label="알림 시간" status="error" help="알림 시간을 선택해 주세요" />
        </Example>
      </Section>
      <Section title="상태">
        <VariantGrid columns={3}>
          <Variant label="default">
            <TimePicker className="w-full" label="알림 시간" help="안 골랐을 때" />
          </Variant>
          <Variant label="selected">
            <TimePicker className="w-full" label="알림 시간" defaultValue="07:30" help="고른 시각" />
          </Variant>
          <Variant label="focused">
            <TimePicker className="w-full" label="알림 시간" focusVisual help="포커스 고리" />
          </Variant>
          <Variant label="error">
            <TimePicker className="w-full" label="알림 시간" status="error" help="시간을 선택해 주세요" />
          </Variant>
          <Variant label="disabled">
            <TimePicker className="w-full" label="알림 시간" defaultValue="21:00" disabled help="알림이 꺼져 있어요" />
          </Variant>
        </VariantGrid>
      </Section>
      <Section title="속성">
        <PropsTable props={contract.props} />
      </Section>
      <Section title="접근성 · 키보드">
        <A11yNotes
          items={[
            '칸은 "매일 학습 알림 오후 7:30" 처럼 라벨과 고른 시각을 함께 읽습니다. ↓ 로 열면 첫 열(오전·오후)에 포커스가 갑니다.',
            '열마다 스핀 버튼입니다 — ↑ ↓ 로 바꾸면 바로 반영되고, Tab 으로 다음 열 · 「확인」, Esc 로 닫고 칸으로 돌아옵니다.',
            '휴대폰도 같은 겹침이 칸에 붙어 열립니다(모바일 전용 부품을 따로 두지 않습니다 — DESIGN.md 6장).',
          ]}
        />
      </Section>
      <Section title="플랫폼 계약">
        <ContractPanel contract={contract} />
      </Section>
    </>
  );
}
