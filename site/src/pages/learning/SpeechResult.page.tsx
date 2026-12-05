import { Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow } from '@tenseigo/ui/data-display/Table';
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
  description: '말하기 결과입니다. 알아들은 문장을 낱말마다 판정 색으로 보여 주고, 점수와 내 녹음 · 대사 다시 듣기를 둡니다. 말하는 동안은 받아 적는 중인 글을 옅게 잇습니다. 표 칸에는 글자만 모양을 씁니다.',
  status: 'beta',
};

// 미리보기용 판정 — 실제 낱말 나누기 · 판정 · 점수는 음성 인식 서버가 준다. 녹음 주소는 MicButton 으로 받은 녹음(웹은 MediaRecorder)
const RESULT: SpeechWord[] = [
  { text: 'お{疲|つか}れ', judge: 'correct' },
  { text: '{様|さま}', judge: 'close' },
  { text: 'です', judge: 'wrong' },
];
const SAMPLE = asset('/audio/otsukaresama.mp3');

// 본보기 「お疲れ様です」 중 「様」를 말하지 않음
const MISSED: SpeechWord[] = [
  { text: 'お{疲|つか}れ', judge: 'correct' },
  { text: '{様|さま}', judge: 'missing' },
  { text: 'です', judge: 'correct' },
];

// 영어 학습 앱 — 본보기 「How are you today?」
const ENGLISH: SpeechWord[] = [
  { text: 'How', judge: 'correct' },
  { text: 'are', judge: 'close' },
  { text: 'you', judge: 'wrong' },
  { text: 'today?', judge: 'missing' },
];

// 관리 화면 「학습자 녹음」 표의 줄 — 인식 결과가 없는 줄은 빈 상태로
const ROWS: { who: string; words: SpeechWord[]; score?: number }[] = [
  { who: '김민지', words: [{ text: 'お{疲|つか}れ', judge: 'correct' }, { text: '{様|さま}', judge: 'close' }, { text: 'です', judge: 'wrong' }], score: 72 },
  {
    who: '이도윤',
    words: [
      { text: '{今日|きょう}は', judge: 'correct' },
      { text: 'いい', judge: 'correct' },
      { text: '{天気|てんき}', judge: 'close' },
      { text: 'です', judge: 'missing' },
      { text: 'ね', judge: 'wrong' },
      { text: '{散歩|さんぽ}に', judge: 'correct' },
      { text: '{行|い}きましょう', judge: 'missing' },
    ],
    score: 58,
  },
  { who: '박서준', words: [] },
];

function RecordingTable() {
  return (
    <Table caption="학습자 녹음" hideCaption density="compact" className="max-w-xl">
      <TableHead>
        <TableRow>
          <TableHeaderCell>학습자</TableHeaderCell>
          <TableHeaderCell>인식 결과</TableHeaderCell>
          <TableHeaderCell numeric>발음 점수</TableHeaderCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {ROWS.map((r) => (
          <TableRow key={r.who}>
            <TableHeaderCell scope="row" className="whitespace-nowrap">
              {r.who}
            </TableHeaderCell>
            <TableCell data-smoke-speech-cell>
              <SpeechResult variant="compact" words={r.words} label="인식 결과" />
            </TableCell>
            <TableCell numeric>{r.score ?? '—'}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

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

      <Section title="누락과 글자만 모양">
        <Example
          title="빠뜨린 낱말 — 누락"
          description="본보기 문장에 있는데 말하지 않은 낱말은 missing 으로 넘깁니다. 바탕을 칠하지 않고 짧은 점선과 옅은 글자로 빈자리를 보이며, 화면 읽기는 「様, 누락」으로 읽습니다."
          code={{
            web: `<SpeechResult
  words={[{ text: 'お{疲|つか}れ', judge: 'correct' }, { text: '{様|さま}', judge: 'missing' }, { text: 'です', judge: 'correct' }]}
/>`,
            swift: `TSpeechResult(
  words: [.init("お{疲|つか}れ", judge: .correct), .init("{様|さま}", judge: .missing), .init("です", judge: .correct)]
)`,
            kotlin: `TSpeechResult(
  words = listOf(SpeechWord("お{疲|つか}れ", SpeechJudge.Correct), SpeechWord("{様|さま}", SpeechJudge.Missing), SpeechWord("です", SpeechJudge.Correct)),
)`,
          }}
        >
          <SpeechResult words={MISSED} />
        </Example>
        <Example
          title="표 칸 안에 — 글자만 모양"
          description="variant 를 compact 로 주면 점수 · 듣기 버튼 · 낱말 상자 없이 판정 바탕과 밑줄만 칠한 글이 칸 폭에서 줄을 바꾸며 흐릅니다. 비슷함은 긴 점선, 오답은 실선, 누락은 짧은 점선 밑줄입니다. 글 크기는 놓인 칸을 따르고, 인식된 말이 없으면 「인식된 말 없음」을 보입니다. 관리 화면 표에서는 label 을 「인식 결과」처럼 꼭 넘깁니다. 기본 이름 「내가 말한 문장」은 학습자가 보는 화면의 말이라, 운영자가 화면 읽기로 표를 훑을 때 맞지 않습니다."
          align="stretch"
          code={{
            web: `<TableCell>
  <SpeechResult variant="compact" words={row.words} label="인식 결과" />
</TableCell>`,
            swift: `TSpeechResult(words: row.words, variant: .compact, label: "인식 결과")`,
            kotlin: `TSpeechResult(
  words = row.words,
  variant = SpeechResultVariant.Compact,
  label = "인식 결과",
)`,
          }}
        >
          <RecordingTable />
        </Example>
      </Section>

      <Section title="일본어가 아닌 문장">
        <Example
          title="영어 문장 — 낱말의 언어(wordLang)"
          description="일본어가 아닌 문장은 wordLang 에 언어를 넘깁니다(예: en). 낱말과 받아 적는 중인 글에만 그 언어가 붙어 화면 읽기가 영어 발음으로 읽고, 「, 정답」 같은 판정 글자와 「인식된 말 없음」은 화면 언어 그대로 읽습니다. 후리가나 표기는 읽지 않고 글자 그대로 기본 글꼴로 그립니다. 묶음 전체에 lang 을 주면 판정 글자까지 영어로 읽히므로 쓰지 않습니다."
          code={{
            web: `<SpeechResult
  wordLang="en"
  words={[{ text: 'How', judge: 'correct' }, { text: 'are', judge: 'close' }, { text: 'you', judge: 'wrong' }, { text: 'today?', judge: 'missing' }]}
  score={64}
/>

// 표 칸 안에
<SpeechResult variant="compact" wordLang="en" words={row.words} label="인식 결과" />`,
            swift: `TSpeechResult(
  words: [.init("How", judge: .correct), .init("are", judge: .close), .init("you", judge: .wrong), .init("today?", judge: .missing)],
  score: 64, wordLang: "en"
)

// 표 칸 안에
TSpeechResult(words: row.words, variant: .compact, label: "인식 결과", wordLang: "en")`,
            kotlin: `TSpeechResult(
  words = listOf(SpeechWord("How", SpeechJudge.Correct), SpeechWord("are", SpeechJudge.Close), SpeechWord("you", SpeechJudge.Wrong), SpeechWord("today?", SpeechJudge.Missing)),
  score = 64,
  wordLang = "en",
)

// 표 칸 안에
TSpeechResult(
  words = row.words,
  variant = SpeechResultVariant.Compact,
  label = "인식 결과",
  wordLang = "en",
)`,
          }}
        >
          <div data-smoke-word-lang className="flex w-full max-w-md flex-col gap-6">
            <SpeechResult wordLang="en" words={ENGLISH} score={64} />
            <SpeechResult variant="compact" wordLang="en" words={ENGLISH} label="인식 결과" />
          </div>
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
          <Variant label="누락" note="missing — 칠 없이 짧은 점선">
            <SpeechResult words={MISSED} />
          </Variant>
          <Variant label="글자만 모양" note="variant=compact">
            <SpeechResult variant="compact" words={[...RESULT, { text: 'ね', judge: 'missing' }]} />
          </Variant>
          <Variant label="글자만 모양 · 빈 상태" note="words · interim 없음">
            <SpeechResult variant="compact" />
          </Variant>
          <Variant label="점수 + 다시 듣기" note="score · recordingSrc · modelSrc">
            <SpeechResult words={RESULT.map((w) => ({ ...w, judge: 'correct' as const }))} score={100} recordingSrc={SAMPLE} modelSrc={SAMPLE} />
          </Variant>
        </VariantGrid>
      </Section>

      <Section title="접근성">
        <A11yNotes
          items={[
            '낱말마다 판정을 뒤에 글자로 읽어 줍니다(「お疲れ, 정답」 · 「様, 누락」). 비슷함은 색뿐 아니라 긴 점선으로도, 누락은 칠하지 않은 바탕과 짧은 점선으로도 구분됩니다.',
            '글자만 모양은 글자 색을 본문 색 그대로 둡니다. 정답 색 글자는 밝은 바탕에서 읽기 대비가 모자라서, 판정 색은 바탕과 밑줄에만 씁니다. 정답만 밑줄이 없어 오답(실선)과 선 모양으로도 갈립니다.',
            '점수는 「발음 점수 — 100점 만점에 72점」으로 읽습니다.',
            '받아 적는 중인 글은 바뀔 때마다 읽지 않습니다. 결과가 확정되면 부모가 words 로 넘깁니다.',
            '낱말과 받아 적는 중인 글은 wordLang(기본 일본어)의 언어로 읽고, 판정 글자 · 빈 상태 · 묶음 이름은 화면 언어로 읽습니다.',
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
