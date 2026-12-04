import { MicButton } from '@tenseigo/ui/learning/MicButton';
import contract from '@tenseigo/ui/learning/MicButton.contract.json';
import { useEffect, useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'MicButton',
  category: 'learning',
  order: 10,
  description: '말하기 녹음 버튼. 누르고 있는 동안 듣고, 짧게 누르면 켜고 다시 눌러 끕니다(길게 누르기의 대체). 듣는 동안 고리가 소리 크기에 맞춰 커집니다.',
  status: 'stable',
};

/** 시연용 소리 크기 — 말하는 듯 오르내리는 값을 만든다. 실제 앱은 마이크 입력의 세기를 넘긴다 */
function useFakeLevel(on: boolean) {
  const [level, setLevel] = useState(0);
  useEffect(() => {
    if (!on) {
      setLevel(0);
      return;
    }
    let t = 0;
    const id = setInterval(() => {
      t += 1;
      const syllable = Math.abs(Math.sin(t * 0.9)) * 0.7 + Math.abs(Math.sin(t * 0.37)) * 0.3;
      setLevel(t % 9 < 2 ? 0.05 : Math.min(1, syllable));
    }, 120);
    return () => clearInterval(id);
  }, [on]);
  return level;
}

function LiveDemo({ size }: { size?: 'sm' | 'md' | 'lg' }) {
  const [listening, setListening] = useState(false);
  const level = useFakeLevel(listening);
  return (
    <div className="flex flex-col items-center gap-4">
      <MicButton size={size} listening={listening} onListeningChange={setListening} level={level} />
      <p aria-live="polite" className="text-caption text-text-muted tabular-nums">
        {listening ? `듣는 중 · 소리 크기 ${level.toFixed(2)}` : '멈춤'}
      </p>
    </div>
  );
}

export default function MicButtonPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { MicButton } from '@tenseigo/ui/learning/MicButton';" />

      <Section title="예제">
        <Example
          description="길게 누르고 있으면 듣다가 떼면 멈춥니다. 짧게 한 번 누르면 켜진 채로 있고, 다시 누르면 꺼집니다. 이 예제의 소리 크기는 시연용으로 만든 값입니다."
          code={{
            web: `const [listening, setListening] = useState(false);
const level = useMicLevel(listening); // 0–1, 마이크 입력 세기

<MicButton listening={listening} onListeningChange={setListening} level={level} />`,
            swift: `// snippet: partial
@State private var listening = false
@State private var mic = MicLevel() // level: 0–1, 마이크 입력 세기

TMicButton(listening: $listening, level: mic.level)
  .onChange(of: listening) { mic.isRunning = listening }`,
            kotlin: `var listening by remember { mutableStateOf(false) }
val level by rememberMicLevel(listening) // 0–1, 마이크 입력 세기

TMicButton(listening = listening, onListeningChange = { listening = it }, level = level)`,
          }}
        >
          <LiveDemo />
        </Example>
      </Section>

      <Section title="크기" description="size 로 지름을 고릅니다. 지름이 바뀌면 고리 둘레에 비워 두는 자리, 아이콘, 안내 글자까지의 간격이 함께 바뀌고 고리 배율과 길게 누르기는 그대로입니다. sm 은 보이는 원이 40 이어도 누를 수 있는 영역은 44 입니다.">
        <Example
          title="화면 아래 줄 — md"
          description="화면 가운데에 큰 상태 표시가 있으면 녹음 버튼은 md 로 줄여 시선이 갈리지 않게 합니다. 카드나 목록 안에서는 sm 을 씁니다."
          code={{
            web: `<MicButton size="md" listening={listening} onListeningChange={setListening} level={level} />`,
            swift: `TMicButton(listening: $listening, level: level, size: .md) // level: 마이크 입력 세기 0–1`,
            kotlin: `TMicButton(listening = listening, onListeningChange = { listening = it }, level = level, size = TMicButtonSize.Md)`,
          }}
        >
          <LiveDemo size="md" />
        </Example>
        <VariantGrid columns={3}>
          <Variant label="sm · 듣는 중 · level 1" note="micButton.sizeSm 40 · 누르는 영역 44">
            <MicButton size="sm" listening onListeningChange={() => {}} level={1} data-smoke-mic="sm" />
          </Variant>
          <Variant label="md · 듣는 중 · level 1" note="micButton.sizeMd 56">
            <MicButton size="md" listening onListeningChange={() => {}} level={1} data-smoke-mic="md" />
          </Variant>
          <Variant label="lg · 듣는 중 · level 1" note="micButton.size 72 (기본)">
            <MicButton listening onListeningChange={() => {}} level={1} data-smoke-mic="lg" />
          </Variant>
        </VariantGrid>
      </Section>

      <Section title="상태" description="고리는 transform 으로만 커지므로 옆 요소가 움직이지 않습니다. 안내 글자는 두 문구를 겹쳐 두어 크기가 같습니다.">
        <VariantGrid columns={4}>
          <Variant label="멈춤" note="color.primary">
            <MicButton listening={false} onListeningChange={() => {}} />
          </Variant>
          <Variant label="듣는 중 · level 0.2" note="고리 1.1배">
            <MicButton listening onListeningChange={() => {}} level={0.2} />
          </Variant>
          <Variant label="듣는 중 · level 1" note="micButton.ringScale 1.5배">
            <MicButton listening onListeningChange={() => {}} level={1} />
          </Variant>
          <Variant label="disabled" note="state.disabled">
            <MicButton listening={false} onListeningChange={() => {}} disabled />
          </Variant>
        </VariantGrid>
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
