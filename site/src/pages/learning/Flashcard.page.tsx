import { AudioButton } from '@tenseigo/ui/learning/AudioButton';
import { Flashcard, type FlashcardAnswer } from '@tenseigo/ui/learning/Flashcard';
import contract from '@tenseigo/ui/learning/Flashcard.contract.json';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';
import { useSpeech } from './speech.ts';

export const meta: PageMeta = {
  title: 'Flashcard',
  category: 'learning',
  order: 17,
  description: '단어 카드. 누르면 뒤집혀 뜻과 예문이 나오고, 오른쪽으로 밀면 알아요 · 왼쪽으로 밀면 다시 볼래요. 밀기의 대체로 아래 버튼 세 개(Button)가 늘 있습니다.',
  status: 'stable',
};

const DECK = [
  { word: '{先輩|せんぱい}', pron: '[센파이]', meaning: '선배', example: '{先輩|せんぱい}、お{疲|つか}れ{様|さま}です！', exampleMeaning: '선배, 수고하셨습니다!' },
  { word: '{部活|ぶかつ}', pron: '[부카츠]', meaning: '부활동', example: '{部活|ぶかつ}に{行|い}きます。', exampleMeaning: '부활동에 갑니다.' },
  { word: '{教科書|きょうかしょ}', pron: '[쿄-카쇼]', meaning: '교과서', example: '{教科書|きょうかしょ}を{開|ひら}いてください。', exampleMeaning: '교과서를 펴 주세요.' },
];

function Say({ text }: { text: string }) {
  const [playing, setPlaying] = useSpeech(text);
  return <AudioButton size="sm" slow={false} wave={false} label="낱말 듣기" playing={playing} onPlayingChange={setPlaying} />;
}

function Deck({ swipeHint }: { swipeHint?: boolean }) {
  const [i, setI] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [log, setLog] = useState<FlashcardAnswer[]>([]);
  const card = DECK[i % DECK.length]!;
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <Flashcard
        {...card}
        flipped={flipped}
        onFlippedChange={setFlipped}
        onAnswer={(a) => {
          setLog([...log, a]);
          setFlipped(false);
          setI(i + 1);
        }}
        audio={<Say text={card.word} />}
        swipeHint={swipeHint}
      />
      <p aria-live="polite" className="min-h-5 text-center text-caption text-text-muted tabular-nums">
        알아요 {log.filter((a) => a === 'known').length} · 다시 {log.filter((a) => a === 'again').length}
      </p>
    </div>
  );
}

export default function FlashcardPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { Flashcard } from '@tenseigo/ui/learning/Flashcard';" />

      <Section title="예제">
        <Example
          description="카드를 누르면 뒤집힙니다. 터치 화면에서는 좌우로 밀어 넘기고, 어디서나 아래 버튼으로 같은 일을 할 수 있습니다. 두 면이 같은 칸에 겹쳐 높이가 그대로입니다."
          code={{
            web: `<Flashcard
  word="{先輩|せんぱい}" pron="[센파이]" meaning="선배"
  example="{先輩|せんぱい}、お{疲|つか}れ{様|さま}です！" exampleMeaning="선배, 수고하셨습니다!"
  flipped={flipped} onFlippedChange={setFlipped}
  onAnswer={(a) => next(a)}
  audio={<AudioButton size="sm" slow={false} wave={false} src={wordAudio} />}
/>`,
            swift: `TFlashcard(
  word: "{先輩|せんぱい}", pron: "[센파이]", meaning: "선배",
  example: "{先輩|せんぱい}、お{疲|つか}れ{様|さま}です！", exampleMeaning: "선배, 수고하셨습니다!",
  flipped: $flipped,
  onAnswer: { next($0) },
  audio: { TAudioButton(src: wordAudio, size: .sm, slow: false, wave: false) }
)`,
            kotlin: `TFlashcard(
  word = "{先輩|せんぱい}", pron = "[센파이]", meaning = "선배",
  example = "{先輩|せんぱい}、お{疲|つか}れ{様|さま}です！", exampleMeaning = "선배, 수고하셨습니다!",
  flipped = flipped, onFlippedChange = { flipped = it },
  onAnswer = { next(it) },
  audio = { TAudioButton(src = wordAudio, size = TAudioButtonSize.Sm, slow = false, wave = false) },
)`,
          }}
        >
          <Deck />
        </Example>
        <Example
          title="밀기 방향 안내"
          description="swipeHint 를 켜면 카드 아래에 어느 쪽으로 밀면 「다시」이고 어느 쪽이 「알아요」인지 늘 보입니다. 처음 쓰는 사람이 밀어 보기 전에 알 수 있습니다. 장식이라 읽지 않고(같은 일은 아래 버튼이 알립니다), 동작 줄이기에서는 밀기가 없으므로 안내도 없습니다."
          code={{
            web: `<Flashcard {...card} flipped={flipped} onFlippedChange={setFlipped} onAnswer={next} swipeHint />`,
            swift: `TFlashcard(word: card.word, meaning: card.meaning, flipped: $flipped, onAnswer: { next($0) }, swipeHint: true)`,
            kotlin: `TFlashcard(word = card.word, meaning = card.meaning, flipped = flipped, onFlippedChange = { flipped = it }, onAnswer = { next(it) }, swipeHint = true)`,
          }}
        >
          <Deck swipeHint />
        </Example>
      </Section>

      <Section title="면">
        <VariantGrid columns={2}>
          <Variant label="앞면" note="flipped=false">
            <Flashcard className="w-full" {...DECK[1]!} flipped={false} onFlippedChange={() => {}} />
          </Variant>
          <Variant label="뒷면" note="flipped=true">
            <Flashcard className="w-full" {...DECK[1]!} flipped onFlippedChange={() => {}} />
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
