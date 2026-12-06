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

// 낱말과 문장이 섞인 「배운 말」 — 앞 칸에 두면 표현 폭이 줄마다 달라 뜻 칸이 들쭉날쭉해진다
const MIXED: WordData[] = [
  { word: '{今日|きょう}', meaning: '오늘', pos: '명사', audioSrc: asset('/audio/otsukaresama.mp3'), firstScene: '입학식' },
  { word: 'よろしくお{願|ねが}いします', meaning: '잘 부탁합니다', pos: '문장', audioSrc: asset('/audio/otsukaresama.mp3'), firstScene: '입학식' },
  { word: '{一緒|いっしょ}に{帰|かえ}りませんか', meaning: '같이 돌아가지 않을래요?', pos: '문장', firstScene: '첫 쉬는 시간' },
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

// 영어 학습 앱의 「익힌 표현」 — 낱말보다 구 · 문장이 많다
const PHRASES = [
  { id: 'commit', word: "I'd have to check with my team before I could commit to that.", meaning: '팀과 확인해 봐야 약속드릴 수 있을 것 같아요.', pos: '문장', example: 'Let me get back to you by Friday.' },
  { id: 'ice', word: 'break the ice', meaning: '어색한 분위기를 깨다', pos: '관용구', pron: '[브레이크 디 아이스]', example: 'He told a joke to break the ice.' },
];

function PhraseDemo() {
  const [playing, setPlaying] = useState<{ id: string; p: AudioPlayback }>({ id: '', p: false });
  return (
    <List header={`표현 ${PHRASES.length}개`} className="w-full max-w-md">
      {PHRASES.map(({ id, example, ...p }, i) => (
        <WordEntry
          key={id}
          {...p}
          lang="en"
          playing={playing.id === id ? playing.p : false}
          onPlayingChange={(next) => setPlaying({ id, p: next })}
          badge={i === 0 ? <Badge tone="accent">새 표현</Badge> : undefined}
          footer={
            <span lang="en" className="block">
              {example}
            </span>
          }
        />
      ))}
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
            swift: `TList(header: "이번 학기") {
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
          title="일본어가 아닌 표현 — 영어 구 · 문장"
          description="lang 에 표현의 언어(예: en)를 주면 후리가나 표기를 읽지 않고 글자 그대로 그립니다. 표현 아래에 뜻과 설명이 쌓여, 한 줄을 넘는 문장도 뜻을 밀어내지 않습니다. 새 표시와 품사는 표현 위 한 줄로 옮기고 뒤에는 듣기 버튼만 남겨, 좁은 폰에서도 글 칸이 좁아지지 않습니다. 예문은 footer 에 그 언어를 달아 넣습니다. 음성 합성으로 읽을 때는 부르는 쪽이 같은 언어 목소리를 고릅니다."
          code={{
            web: `<List header={\`표현 \${cards.length}개\`}>
  {cards.map((c) => (
    <WordEntry key={c.id} lang="en" word={c.front} meaning={c.back} pos={c.pos}
      playing={speech.stateOf(c.id)} onPlayingChange={(p) => (p ? speech.play(c.id, c.front, p, 'en-US') : speech.stop())}
      footer={c.example && <span lang="en" className="block">{c.example}</span>} />
  ))}
</List>`,
            swift: `// 표현 · 예문의 VoiceOver 언어는 AttributedString 의 languageIdentifier 로 단다 (.environment(\\.locale) 로는 바뀌지 않는다)
func english(_ s: String) -> AttributedString { var a = AttributedString(s); a.languageIdentifier = "en"; return a }

TList(header: "표현 \\(cards.count)개") {
  ForEach(cards) { c in
    TWordEntry(word: c.front, meaning: c.back, pos: c.pos, lang: "en",
      playing: Binding(get: { speech.state(of: c.id) }, set: { speech.play(c.id, c.front, $0, voice: "en-US") }),
      footer: { if let e = c.example { Text(english(e)) } })
  }
}`,
            kotlin: `TList(header = "표현 \${cards.size}개") {
  cards.forEach { c ->
    TWordEntry(word = c.front, meaning = c.back, pos = c.pos, lang = "en",
      playing = speech.stateOf(c.id), onPlayingChange = { speech.play(c.id, c.front, it, Locale.US) },
      footer = { c.example?.let { Text(buildAnnotatedString { withStyle(SpanStyle(localeList = LocaleList("en"))) { append(it) } }) } })
  }
}`,
          }}
        >
          <PhraseDemo />
        </Example>
        <Example
          title="낱말과 문장을 섞은 목록 — 일본어도 쌓기"
          description="일본어 표현은 기본으로 앞 칸에 글자 폭 그대로 놓여, 낱말과 문장이 섞이면 뜻이 시작하는 자리와 줄 사이 선이 줄마다 달라집니다. 목록의 모든 줄에 layout=&quot;stacked&quot; 를 주면 후리가나가 붙은 표현을 글 칸 맨 위에 두고(긴 문장은 칸 폭에서 줄을 바꿈) 그 아래에 뜻과 장면을 쌓아, 줄마다 같은 자리에서 시작합니다. 품사는 표현 위 한 줄로 옮기고 뒤에는 듣기 버튼만 남깁니다."
          code={{
            web: `<List header="배운 말">
  {words.map((w) => <WordEntry key={w.id} {...w} layout="stacked" />)}
</List>`,
            swift: `TList(header: "배운 말") {
  ForEach(words) { TWordEntry($0, layout: .stacked) }
}`,
            kotlin: `TList(header = "배운 말") {
  words.forEach { TWordEntry(it, layout = WordEntryLayout.Stacked) }
}`,
          }}
        >
          <List header="배운 말" className="w-full max-w-md">
            {MIXED.map((w) => (
              <WordEntry key={w.word} {...w} layout="stacked" />
            ))}
          </List>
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
            '일본어가 아닌 표현은 표현 칸에 lang 이 붙어, 화면 읽기가 표현 칸을 읽을 때 그 언어로 읽을 수 있습니다.',
            '듣기 버튼 이름은 일본어 줄과 같은 「break the ice 듣기」 문구이고, 문서 언어로 읽힙니다.',
            '예문처럼 footer 에 넣는 다른 언어 글에는 부르는 쪽이 lang 을 답니다.',
            'layout="stacked" 면 화면 읽기는 표시 · 품사, 표현(일본어), 발음, 뜻, 장면 차례로 읽고(가로 모양은 품사를 맨 나중에), 후리가나는 읽지 않습니다.',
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
