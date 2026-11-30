import { Button } from '@tenseigo/ui/actions/Button';
import { Countdown } from '@tenseigo/ui/data-display/Countdown';
import contract from '@tenseigo/ui/data-display/Countdown.contract.json';
import { toast } from '@tenseigo/ui/feedback/Toast';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'Countdown',
  category: 'data-display',
  order: 26,
  description: '끝나는 때까지 남은 시간 (시간 제한 문제 · 이벤트 종료). 서버 그림은 서버 시각 기준이고(없으면 「--:--」), 화면이 뜬 뒤 초 경계에 맞춰 째깍입니다. 0 이 되면 한 번 알립니다.',
  status: 'beta',
};

// 미리보기 날짜는 고정 — 이벤트 끝은 늘 먼 미래로 둔다
const EVENT_END = '2099-12-31T15:00:00Z';

function Quiz() {
  // 지금 시각은 누를 때만 읽는다 (그림에 쓰지 않는다)
  const [target, setTarget] = useState<number | null>(null);
  return (
    <div className="flex flex-col items-center gap-3">
      <p className="text-title">{target === null ? <span className="tabular-nums text-text-subtle">00:30</span> : <Countdown target={target} label="남은 시간" onComplete={() => toast('시간이 끝났어요', { id: 'countdown' })} />}</p>
      <Button size="sm" onClick={() => setTarget(Date.now() + 30_000)}>
        30초 문제 시작
      </Button>
    </div>
  );
}

export default function CountdownPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { Countdown } from '@tenseigo/ui/data-display/Countdown';" />

      <Section title="예제">
        <Example
          title="시간 제한 문제"
          description="clock 꼴(분:초). 0 이 되는 순간 onComplete 를 한 번 부릅니다 — 끝났다는 알림은 거기서 띄웁니다."
          code={{
            web: `<Countdown target={startedAt + 30_000} label="남은 시간" onComplete={() => toast('시간이 끝났어요')} />`,
            swift: `TCountdown(target: startedAt.addingTimeInterval(30), label: "남은 시간") { showToast("시간이 끝났어요") }`,
            kotlin: `TCountdown(target = startedAt + 30_000, label = "남은 시간", onComplete = { toast("시간이 끝났어요") })`,
          }}
        >
          <Quiz />
        </Example>
        <Example
          title="이벤트 끝까지"
          description="long 꼴은 큰 단위 둘(「2일 3시간」 · 「4분 5초」). 서버에서 그리는 화면은 serverNow 를 넘겨야 첫 화면에 시간이 보입니다."
          code={{
            web: `<Countdown target="2026-12-31T15:00:00Z" serverNow={renderedAt} format="long" />`,
            swift: `TCountdown(target: eventEnd, format: .long)`,
            kotlin: `TCountdown(target = eventEnd, format = CountdownFormat.Long)`,
          }}
        >
          <p className="text-headline">
            <Countdown target={EVENT_END} format="long" />
          </p>
        </Example>
      </Section>

      <Section title="변형과 상태" description="서버 그림 — serverNow 를 주면 그 시각 기준, 없으면 자리 글자.">
        <VariantGrid columns={3}>
          <Variant label="serverNow 없음" note="첫 화면 「--:--」">
            <span className="text-title">
              <Countdown target={EVENT_END} pauseWhenHidden />
            </span>
          </Variant>
          <Variant label="끝남" note="00:00 에서 멈춤">
            <span className="text-title">
              <Countdown target={0} serverNow={0} />
            </span>
          </Variant>
          <Variant label="format=long" note="1분 미만은 초만">
            <span className="text-title">
              <Countdown target={0} serverNow={0} format="long" />
            </span>
          </Variant>
        </VariantGrid>
      </Section>

      <Section title="접근성">
        <ul className="list-disc space-y-1 pl-5 text-[15px] leading-[24px] text-text-muted">
          <li>role="timer" 라 매초 읽어 주지 않습니다. 끝났음은 onComplete 에서 알림으로 알립니다.</li>
          <li>label 은 화면에 보이지 않고 시간 앞에 읽힙니다 (「남은 시간 00:28」).</li>
          <li>초는 올림이라 00:00 은 정말 끝났을 때만 보입니다.</li>
        </ul>
      </Section>

      <Section title="속성">
        <PropsTable props={contract.props} />
      </Section>

      <Section title="플랫폼 계약" description="웹 구현이 아니라 이 계약이 기준입니다 (web/ui/src/data-display/Countdown.contract.json).">
        <ContractPanel contract={contract} />
      </Section>
    </>
  );
}
