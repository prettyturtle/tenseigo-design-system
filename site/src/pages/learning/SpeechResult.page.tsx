import { MicButton } from '@tenseigo/ui/learning/MicButton';
import { SpeechResult, type SpeechWord } from '@tenseigo/ui/learning/SpeechResult';
import contract from '@tenseigo/ui/learning/SpeechResult.contract.json';
import { useEffect, useRef, useState } from 'react';
import { A11yNotes } from '../backoffice/AdminKit.tsx';
import { asset, ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'SpeechResult',
  category: 'learning',
  order: 31,
  description: '말하기 결과입니다. 알아들은 문장을 낱말마다 판정 색으로 보여 주고, 점수와 내 녹음 · 대사 다시 듣기를 둡니다. 말하는 동안은 받아 적는 중인 글을 옅게 잇습니다.',
  status: 'beta',
};

// 미리보기용 판정 — 실제 낱말 나누기 · 판정 · 점수는 음성 인식 서버가 준다. 녹음 주소는 MicButton 으로 받은 녹음(웹은 MediaRecorder)
const RESULT: SpeechWord[] = [
  { text: 'お{疲|つか}れ', judge: 'correct' },
  { text: '{様|さま}', judge: 'close' },
  { text: 'です', judge: 'wrong' },
];
const SAMPLE = asset('/audio/otsukaresama.mp3');

// 「받아 적는 중」 흉내 — 실제로는 음성 인식의 중간 결과가 들어온다
const STEPS = [{ words: [], interim: 'お' }, { words: [], interim: 'おつか' }, { words: [{ text: 'お{疲|つか}れ' }], interim: 'さま' }, { words: [{ text: 'お{疲|つか}れ' }, { text: '{様|さま}' }], interim: 'で' }];

function LiveDemo() {
  const [listening, setListening] = useState(false);
  const [step, setStep] = useState(-1);
  const timer = useRef<ReturnType<typeof setInterval>>(undefined);
  useEffect(() => {
    clearInterval(timer.current);
    if (!listening) return;
    setStep(0);
    let n = 0;
    timer.current = setInterval(() => {
      n += 1;
      if (n >= STEPS.length) {
        clearInterval(timer.current);
        setListening(false);
      } else setStep(n);
    }, 600);
    return () => clearInterval(timer.current);
  }, [listening]);
  const done = step >= 0 && !listening;
  return (
    <div className="flex w-full max-w-md flex-col items-center gap-5">
      <div className="min-h-16 w-full">
        {step >= 0 && (done ? <SpeechResult words={RESULT} score={72} recordingSrc={SAMPLE} modelSrc={SAMPLE} /> : <SpeechResult words={STEPS[step]!.words} interim={STEPS[step]!.interim} />)}
      </div>
      <MicButton listening={listening} onListeningChange={setListening} />
    </div>
  );
}

export default function SpeechResultPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { SpeechResult } from '@tenseigo/ui/learning/SpeechResult';" />

      <Section title="예제">
        <Example
          title="말하고 결과 보기"
          description="마이크를 누르면 받아 적는 중인 글이 옅게 이어지고, 끝나면 낱말마다 판정 · 점수 · 다시 듣기가 나옵니다. 정답과 오답은 WordTile 의 채점 색, 비슷함은 정답 색 점선입니다."
          code={{
            web: `<SpeechResult
  words={[{ text: 'お{疲|つか}れ', judge: 'correct' }, { text: '{様|さま}', judge: 'close' }, { text: 'です', judge: 'wrong' }]}
  score={72}
  recordingSrc={myRecordingUrl}
  modelSrc="/audio/otsukaresama.mp3"
/>`,
            swift: `TSpeechResult(
  words: [.init("お{疲|つか}れ", judge: .correct), .init("{様|さま}", judge: .close), .init("です", judge: .wrong)],
  score: 72, recordingSrc: myRecordingURL, modelSrc: lineURL
)`,
            kotlin: `TSpeechResult(
  words = listOf(SpeechWord("お{疲|つか}れ", SpeechJudge.Correct), SpeechWord("{様|さま}", SpeechJudge.Close), SpeechWord("です", SpeechJudge.Wrong)),
  score = 72, recordingSrc = myRecordingUri, modelSrc = lineUri,
)`,
          }}
        >
          <LiveDemo />
        </Example>
      </Section>

      <Section title="상태">
        <VariantGrid columns={2}>
          <Variant label="받아 적는 중" note="interim 은 color.textSubtle">
            <SpeechResult words={[{ text: 'お{疲|つか}れ' }]} interim="さまで" />
          </Variant>
          <Variant label="판정" note="correct · close · wrong">
            <SpeechResult words={RESULT} />
          </Variant>
          <Variant label="점수 + 다시 듣기" note="score · recordingSrc · modelSrc">
            <SpeechResult words={RESULT.map((w) => ({ ...w, judge: 'correct' as const }))} score={100} recordingSrc={SAMPLE} modelSrc={SAMPLE} />
          </Variant>
        </VariantGrid>
      </Section>

      <Section title="접근성">
        <A11yNotes
          items={[
            '낱말마다 판정을 뒤에 글자로 읽어 줍니다(「お疲れ, 정답」). 비슷함은 색뿐 아니라 점선으로도 구분됩니다.',
            '점수는 「발음 점수 — 100점 만점에 72점」으로 읽습니다.',
            '받아 적는 중인 글은 바뀔 때마다 읽지 않습니다. 결과가 확정되면 부모가 words 로 넘깁니다.',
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
