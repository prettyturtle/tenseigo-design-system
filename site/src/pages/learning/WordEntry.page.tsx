import { List } from '@tenseigo/ui/data-display/List';
import { Badge } from '@tenseigo/ui/feedback/Badge';
import type { AudioPlayback } from '@tenseigo/ui/learning/AudioButton';
import { useState } from 'react';
import { RubyText } from '@tenseigo/ui/learning/RubyText';
import { WordEntry, WordPopover, type WordData } from '@tenseigo/ui/learning/WordEntry';
import contract from '@tenseigo/ui/learning/WordEntry.contract.json';
import { A11yNotes } from '../backoffice/AdminKit.tsx';
import { asset, ContractPanel, Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'WordEntry',
  category: 'learning',
  order: 32,
  description: '단어장의 어휘 하나입니다. 글자(후리가나) · 뜻 · 품사 · 발음 듣기 · 처음 만난 장면을 같은 자료로 목록 한 줄(WordEntry)과 문장 속 낱말 팝오버(WordPopover)로 보여 줍니다.',
  status: 'beta',
};

// 미리보기용 어휘 세 개 — 실제 자료는 어휘 목록(백오피스 「어휘」)과 학습 기록에서 온다
const WORDS: WordData[] = [
  { word: '{今日|きょう}', meaning: '오늘', pos: '명사', audioSrc: asset('/audio/otsukaresama.mp3'), firstScene: '입학식' },
  { word: '{一緒|いっしょ}', meaning: '함께', pos: '명사', firstScene: '첫 쉬는 시간' },
  { word: '{行|い}く', meaning: '가다', pos: '동사', audioSrc: asset('/audio/otsukaresama.mp3') },
];

function LearnedDemo() {
  const [playing, setPlaying] = useState<AudioPlayback>(false);
  return (
    <List className="w-full max-w-md">
      <WordEntry
        word="{一緒|いっしょ}"
        meaning="함께"
        pron="[잇쇼]"
        playing={playing}
        onPlayingChange={setPlaying}
        badge={<Badge tone="accent">새 어휘</Badge>}
        footer={<span className="block">친구에게 같이 가자고 할 때 써요.</span>}
      />
      <WordEntry word="{行|い}く" meaning="가다" pron="[이쿠]" onPlayingChange={() => {}} footer={<span className="block text-accent-strong">전에 배운 말이 이렇게 자랐어요: 行く</span>} />
    </List>
  );
}

export default function WordEntryPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { WordEntry, WordPopover } from '@tenseigo/ui/learning/WordEntry';" />

      <Section title="예제">
        <Example
          title="단어장 목록"
          description="List 안에 WordEntry 를 줄마다 둡니다. 줄 자체는 누르지 않고, 뒤의 듣기 버튼만 누릅니다. 없는 칸(품사 · 음성 · 장면)은 그리지 않습니다."
          code={{
            web: `<List header="이번 학기">
  {words.map((w) => <WordEntry key={w.id} {...w} />)}
</List>`,
            swift: `// snippet: partial
TList(header: "이번 학기") {
  ForEach(words) { TWordEntry($0) }
}`,
            kotlin: `TList(header = "이번 학기") {
  words.forEach { TWordEntry(it) }
}`,
          }}
        >
          <List header="이번 학기" className="w-full max-w-md">
            {WORDS.map((w) => (
              <WordEntry key={w.word} {...w} />
            ))}
          </List>
        </Example>
        <Example
          title="배운 말 목록 — 부모가 재생 · 새 표시 · 덧붙는 줄"
          description="소리 파일이 없어 부르는 쪽이 음성 합성으로 읽을 때는 audioSrc 대신 playing 과 onPlayingChange 를 줍니다(버튼은 상태만 그림). badge 는 뒤 칸 맨 앞, pron 은 글자 아래 발음 줄, footer 는 처음 만난 장면 아래에 팁 · 자라난 말 같은 줄을 덧붙입니다."
          code={{
            web: `<WordEntry word="{一緒|いっしょ}" meaning="함께" pron="[잇쇼]"
  playing={speech.stateOf(id)} onPlayingChange={(p) => (p ? speech.play(id, 'いっしょ', p) : speech.stop())}
  badge={<Badge tone="accent">새 어휘</Badge>}
  footer={<span className="block">친구에게 같이 가자고 할 때 써요.</span>} />`,
            swift: `TWordEntry(word: "{一緒|いっしょ}", meaning: "함께", pron: "[잇쇼]",
  playing: Binding(get: { speech.state(of: id) }, set: { speech.play(id, "いっしょ", $0) }),
  badge: { TBadge("새 어휘", tone: .accent) },
  footer: { Text("친구에게 같이 가자고 할 때 써요.") })`,
            kotlin: `TWordEntry(word = "{一緒|いっしょ}", meaning = "함께", pron = "[잇쇼]",
  playing = speech.stateOf(id), onPlayingChange = { speech.play(id, "いっしょ", it) },
  badge = { TBadge("새 어휘", tone = TBadgeTone.Accent) },
  footer = { Text("친구에게 같이 가자고 할 때 써요.") })`,
          }}
        >
          <LearnedDemo />
        </Example>
        <Example
          title="문장 속 낱말"
          description="점선 밑줄이 있는 낱말을 누르면 그 자리에 뜻이 열립니다. Esc 나 바깥을 누르면 닫힙니다."
          code={{
            web: `// 뜻 창은 낱말 옆 DOM 에 열리므로 <p> 가 아니라 <div> 로 감싼다 (<p> 안에는 <div> 를 둘 수 없다)
<div className="text-ja-line">
  <WordPopover {...today} />から<WordPopover {...together} />に<WordPopover {...go} />こう。
</div>`,
            swift: `HStack(spacing: 0) {
  TWordPopover(today); Text("から"); TWordPopover(together); Text("に"); TWordPopover(go); Text("こう。")
}`,
            kotlin: `FlowRow {
  TWordPopover(today); Text("から"); TWordPopover(together); Text("に"); TWordPopover(go); Text("こう。")
}`,
          }}
        >
          <div lang="ja" className="jp text-ja-line">
            <WordPopover {...WORDS[0]!} />
            から
            <WordPopover {...WORDS[1]!} />
            に
            <WordPopover {...WORDS[2]!}>
              <RubyText>{'{行|い}'}</RubyText>
            </WordPopover>
            こう。
          </div>
        </Example>
      </Section>

      <Section title="접근성">
        <A11yNotes
          items={[
            '낱말 버튼은 「今日 뜻 보기」로 읽히고, 대화상자를 연다는 것(aria-haspopup)과 열림 상태를 알립니다. 패널 제목은 그 낱말입니다.',
            '듣기 버튼은 「今日 듣기」처럼 낱말 이름을 붙여 읽습니다.',
            '문장 속 낱말 버튼은 글자 흐름을 깨지 않도록 글자 크기 그대로 둡니다(문장 속 링크와 같은 예외).',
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
