import { AudioButton } from '@tenseigo/ui/learning/AudioButton';
import { BondHearts } from '@tenseigo/ui/learning/BondHearts';
import { SpeakerBubble } from '@tenseigo/ui/learning/SpeakerBubble';
import contract from '@tenseigo/ui/learning/SpeakerBubble.contract.json';
import { useState } from 'react';
import { useSpeech } from './speech.ts';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'SpeakerBubble',
  category: 'learning',
  order: 2,
  description: '인물 얼굴(Avatar) + 말풍선. 기본은 대사를 가리고 "글자로 보기" 로 엽니다. 가린 줄과 대사가 같은 칸에 겹쳐 있어 열고 닫아도 높이가 그대로입니다.',
  status: 'stable',
};

function LiveDemo() {
  const [revealed, setRevealed] = useState(false);
  const line = 'では、{教科書|きょうかしょ}の{十|じゅっ}ページを{開|ひら}いてください。';
  const [playing, setPlaying] = useSpeech(line);
  return (
    <div className="flex w-full max-w-lg flex-col gap-4">
      <SpeakerBubble
        name="다나카 선생님"
        role="담임"
        avatarText="田"
        tone="neutral"
        line={line}
        pron="[데와, 쿄-카쇼노 줏페-지오 히라이테 쿠다사이]"
        meaning="그럼, 교과서 10쪽을 펴 주세요."
        revealed={revealed}
        onRevealedChange={setRevealed}
        footer={<AudioButton size="sm" slow={false} playing={playing} onPlayingChange={setPlaying} />}
      />
      <SpeakerBubble
        name="사쿠라"
        role="소꿉친구"
        avatarText="桜"
        line="{一緒|いっしょ}に{帰|かえ}ろう！"
        pron="[잇쇼니 카에로-]"
        meaning="같이 집에 가자!"
        revealable={false}
        badge={<BondHearts value={4} size="sm" />}
      />
    </div>
  );
}

export default function SpeakerBubblePage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { SpeakerBubble } from '@tenseigo/ui/learning/SpeakerBubble';" />

      <Section title="예제">
        <Example
          description="'글자로 보기' 를 눌러 보세요. 대사 → 발음 → 뜻 순서로 올라오고, 말풍선 높이와 아래 말풍선 위치는 그대로입니다. 버튼 이름이 바뀌어도 폭이 같습니다."
          code={{
            web: `const [revealed, setRevealed] = useState(false);

<SpeakerBubble
  name="다나카 선생님" role="담임" avatarText="田" tone="neutral"
  line="では、{教科書|きょうかしょ}の{十|じゅっ}ページを{開|ひら}いてください。"
  pron="[데와, 쿄-카쇼노 줏페-지오 히라이테 쿠다사이]"
  meaning="그럼, 교과서 10쪽을 펴 주세요."
  revealed={revealed}
  onRevealedChange={setRevealed}
  footer={<AudioButton size="sm" slow={false} src="/audio/line.mp3" />}
/>`,
            swift: `@State private var revealed = false

TSpeakerBubble(
  name: "다나카 선생님", role: "담임", avatarText: "田", tone: .neutral,
  line: "では、{教科書|きょうかしょ}の{十|じゅっ}ページを{開|ひら}いてください。",
  pron: "[데와, 쿄-카쇼노 줏페-지오 히라이테 쿠다사이]",
  meaning: "그럼, 교과서 10쪽을 펴 주세요.",
  revealed: $revealed,
  footer: { TAudioButton(src: Bundle.main.url(forResource: "line", withExtension: "mp3"), size: .sm, slow: false) }
)`,
            kotlin: `var revealed by remember { mutableStateOf(false) }

TSpeakerBubble(
  name = "다나카 선생님", role = "담임", avatarText = "田", tone = TSpeakerBubbleTone.Neutral,
  line = "では、{教科書|きょうかしょ}の{十|じゅっ}ページを{開|ひら}いてください。",
  pron = "[데와, 쿄-카쇼노 줏페-지오 히라이테 쿠다사이]",
  meaning = "그럼, 교과서 10쪽을 펴 주세요.",
  revealed = revealed,
  onRevealedChange = { revealed = it },
  footer = { TAudioButton(src = "/audio/line.mp3", size = TAudioButtonSize.Sm, slow = false) },
)`,
          }}
        >
          <LiveDemo />
        </Example>
        <Example
          title='내 말풍선 — side="me"'
          description="새로 더한 변형입니다. 좌우를 뒤집어 얼굴과 이름이 오른쪽에, 꼬리 모서리는 오른쪽 위에 오고 바탕은 color.accentSoft 입니다. 회화 연습(ChatThread)의 내 말에 씁니다. 빼면 지금 모양(상대) 그대로입니다."
          code={{
            web: `<SpeakerBubble side="me" name="나" avatarText="나" tone="neutral"
  line="{元気|げんき}です！" pron="[겡키데스!]" meaning="잘 지내요!" revealable={false} />`,
            swift: `TSpeakerBubble(
  name: "나", avatarText: "나", tone: .neutral, side: .me,
  line: "{元気|げんき}です！", pron: "[겡키데스!]", meaning: "잘 지내요!", revealable: false
)`,
            kotlin: `TSpeakerBubble(
  name = "나", avatarText = "나", tone = TSpeakerBubbleTone.Neutral, side = TSpeakerBubbleSide.Me,
  line = "{元気|げんき}です！", pron = "[겡키데스!]", meaning = "잘 지내요!", revealable = false,
)`,
          }}
        >
          <div className="flex w-full max-w-lg flex-col gap-4">
            <SpeakerBubble name="사쿠라" avatarText="桜" line="{元気|げんき}？" pron="[겡키?]" meaning="잘 지내?" revealable={false} />
            <SpeakerBubble side="me" name="나" avatarText="나" tone="neutral" line="{元気|げんき}です！" pron="[겡키데스!]" meaning="잘 지내요!" revealable={false} />
          </div>
        </Example>

        <Example
          title="말한 글자 강조 — progress"
          description="소리를 재생하는 동안 말한 비율(0..1)을 넘기면 대사에서 이미 말한 글자가 강조 색으로 바뀝니다(RubyText 의 progress 그대로). 소리 먼저 모양(emphasis=&quot;sound&quot;)의 작은 일본어 줄도 같습니다. 안 주면 예전 그대로입니다."
          code={{
            web: `<SpeakerBubble name="사쿠라" avatarText="桜" line="{今日|きょう}もお{疲|つか}れ。"
  pron="[쿄-모 오츠카레]" revealable={false} progress={playedRatio} />`,
            swift: `TSpeakerBubble(
  name: "사쿠라", avatarText: "桜", line: "{今日|きょう}もお{疲|つか}れ。",
  pron: "[쿄-모 오츠카레]", revealable: false, progress: playedRatio
)`,
            kotlin: `TSpeakerBubble(
  name = "사쿠라", avatarText = "桜", line = "{今日|きょう}もお{疲|つか}れ。",
  pron = "[쿄-모 오츠카레]", revealable = false, progress = playedRatio,
)`,
          }}
        >
          <div className="flex w-full max-w-lg flex-col gap-4">
            <SpeakerBubble name="사쿠라" avatarText="桜" line="{今日|きょう}もお{疲|つか}れ。" pron="[쿄-모 오츠카레]" revealable={false} progress={0.5} />
          </div>
        </Example>

        <Example
          title="일반 채팅 글 · 답장 인용 — plain · quote"
          description="plain 을 주면 대사를 후리가나 표기로 풀지 않고 쓴 글 그대로 보여 줍니다(본문 크기, 줄바꿈 유지). 한국어로 주고받는 일반 채팅에 씁니다. quote 는 대사 칸 맨 위 자리로, 답장할 때 앞 말을 인용하는 모양은 부르는 쪽(ChatThread)이 만듭니다."
          code={{
            web: `<SpeakerBubble name="민지" avatarText="민" plain revealable={false}
  quote={<p className="mb-2 text-caption text-text-muted">「내일 몇 시에 만나?」에 답장</p>}
  line={'3시 어때?\\n역 앞에서 봐요'} />`,
            swift: `TSpeakerBubble(
  name: "민지", avatarText: "민", line: "3시 어때?\\n역 앞에서 봐요",
  revealable: false, plain: true,
  quote: { Text("「내일 몇 시에 만나?」에 답장").tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted).padding(.bottom, TenseigoSpace.s2) }
)`,
            kotlin: `TSpeakerBubble(
  name = "민지", avatarText = "민", line = "3시 어때?\\n역 앞에서 봐요",
  revealable = false, plain = true,
  quote = { Text("「내일 몇 시에 만나?」에 답장", style = Tenseigo.type.caption, color = Tenseigo.colors.textMuted, modifier = Modifier.padding(bottom = TenseigoSpace.s2)) },
)`,
          }}
        >
          <div className="flex w-full max-w-lg flex-col gap-4">
            <SpeakerBubble
              name="민지"
              avatarText="민"
              plain
              revealable={false}
              quote={<p className="mb-2 text-caption text-text-muted">「내일 몇 시에 만나?」에 답장</p>}
              line={'3시 어때?\n역 앞에서 봐요'}
            />
          </div>
        </Example>

        <Example
          title="한국어 글 안의 후리가나 — plainRuby"
          description="plain 과 함께 plainRuby 를 주면 글 그대로인 대사 안의 {漢字|かんじ} 만 후리가나로 그립니다. 글자 크기와 줄바꿈은 plain 그대로이고, 일본어로 읽히는 것은 후리가나가 붙은 낱말뿐입니다. 한국어 설명에 일본어 낱말을 섞을 때 씁니다. 빼면 plain 처럼 { } 를 쓴 글 그대로 보여 줍니다."
          code={{
            web: `<SpeakerBubble name="튜터" avatarText="튜" plain plainRuby revealable={false}
  line={'「{名前|なまえ}」는 이름이라는 뜻이에요.\\n「お{名前|なまえ}は？」 하고 물어봐요.'} />`,
            swift: `TSpeakerBubble(
  name: "튜터", avatarText: "튜", line: "「{名前|なまえ}」는 이름이라는 뜻이에요.\\n「お{名前|なまえ}は？」 하고 물어봐요.",
  revealable: false, plain: true, plainRuby: true
)`,
            kotlin: `TSpeakerBubble(
  name = "튜터", avatarText = "튜", line = "「{名前|なまえ}」는 이름이라는 뜻이에요.\\n「お{名前|なまえ}は？」 하고 물어봐요.",
  revealable = false, plain = true, plainRuby = true,
)`,
          }}
        >
          <div data-smoke-plain-ruby className="flex w-full max-w-lg flex-col gap-4">
            <SpeakerBubble name="튜터" avatarText="튜" plain plainRuby revealable={false} line={'「{名前|なまえ}」는 이름이라는 뜻이에요.\n「お{名前|なまえ}は？」 하고 물어봐요.'} />
          </div>
        </Example>

        <Example
          title="이어 말하기 · 이름과 얼굴 숨기기 — identity"
          description="같은 사람이 이어 말하면 두 번째 말풍선부터 identity=&quot;continued&quot; 로 얼굴 자리를 비우고 이름 줄과 꼬리 모서리를 뺍니다. 얼굴 자리는 같은 크기 빈 칸이라 말풍선 줄이 맞습니다. identity=&quot;hidden&quot; 은 얼굴과 이름 줄을 그리지 않습니다(이름이 위 막대에 있는 화면의 내 말 등). 읽어 주는 이름 「…의 대사」는 둘 다 그대로이고, 빼면 지금 모양(show) 그대로입니다."
          code={{
            web: `<SpeakerBubble name="사쿠라" avatarText="桜" line="{明日|あした}ね！" revealable={false} />
<SpeakerBubble name="사쿠라" identity="continued" line="{遅|おく}れないでよ。" revealable={false} />
<SpeakerBubble side="me" name="나" identity="hidden" line="うん！" revealable={false} />`,
            swift: `TSpeakerBubble(name: "사쿠라", avatarText: "桜", line: "{明日|あした}ね！", revealable: false)
TSpeakerBubble(name: "사쿠라", line: "{遅|おく}れないでよ。", revealable: false, identity: .continued)
TSpeakerBubble(name: "나", side: .me, line: "うん！", revealable: false, identity: .hidden)`,
            kotlin: `TSpeakerBubble(name = "사쿠라", avatarText = "桜", line = "{明日|あした}ね！", revealable = false)
TSpeakerBubble(name = "사쿠라", line = "{遅|おく}れないでよ。", revealable = false, identity = TSpeakerBubbleIdentity.Continued)
TSpeakerBubble(name = "나", side = TSpeakerBubbleSide.Me, line = "うん！", revealable = false, identity = TSpeakerBubbleIdentity.Hidden)`,
          }}
        >
          <div className="flex w-full max-w-lg flex-col gap-2">
            <SpeakerBubble name="사쿠라" avatarText="桜" line="{明日|あした}ね！" revealable={false} />
            <SpeakerBubble name="사쿠라" identity="continued" line="{遅|おく}れないでよ。" revealable={false} />
            <SpeakerBubble side="me" name="나" identity="hidden" line="うん！" revealable={false} className="mt-2" />
          </div>
        </Example>

        <Example
          title="확정 전 — faded"
          description="보내는 중이거나 음성 입력으로 받아 적는 중인 말은 faded 로 말풍선 바탕과 대사 글자만 옅게 둡니다. 얼굴 · 이름 · 후리가나 · 발음 · 뜻은 제 색 그대로라 옅은 동안에도 읽기 어렵지 않습니다. 확정되면 faded={false} 로 바꿔 색이 스르륵 돌아오게 합니다. 옅은 것만으로는 상태를 알 수 없으니 화면 읽기용 글은 쓰는 쪽이 따로 둡니다(ChatThread 의 pending 이 「보내는 중」 · 「듣는 중」을 숨은 글자로 둡니다)."
          code={{
            web: `<SpeakerBubble side="me" name="나" line="{明日|あした}は{図書館|としょかん}で" meaning="내일은 도서관에서" revealable={false} faded={sending} />`,
            swift: `TSpeakerBubble(name: "나", side: .me, line: "{明日|あした}は{図書館|としょかん}で", meaning: "내일은 도서관에서", revealable: false, faded: sending)`,
            kotlin: `TSpeakerBubble(name = "나", side = TSpeakerBubbleSide.Me, line = "{明日|あした}は{図書館|としょかん}で", meaning = "내일은 도서관에서", revealable = false, faded = sending)`,
          }}
        >
          <div className="flex w-full max-w-lg flex-col gap-2">
            <SpeakerBubble side="me" name="나" line="{明日|あした}は{図書館|としょかん}で" meaning="내일은 도서관에서" revealable={false} faded />
            <SpeakerBubble name="하루" avatarText="春" line="いいね、{一緒|いっしょ}に{行|い}こう！" pron="[이이네, 잇쇼니 이코-]" meaning="좋아, 같이 가자!" revealable={false} faded />
          </div>
        </Example>
      </Section>

      <Section title="변형과 상태" description="가림과 펼침은 같은 높이입니다. 학생·친구는 accent 얼굴, 어른은 neutral 얼굴을 씁니다. 내 말은 side=&quot;me&quot; 로 좌우를 뒤집습니다.">
        <VariantGrid columns={2}>
          <Variant label="revealed=false" note="가림 — 회색 줄 3개">
            <SpeakerBubble className="w-full" name="다이치 선배" role="배구부 2학년" avatarText="大" line="おう、{1年|いちねん}。{今日|きょう}からよろしくな。" pron="[오-, 이치넨. 쿄-카라 요로시쿠나]" meaning="어이, 1학년. 오늘부터 잘 부탁해." defaultRevealed={false} />
          </Variant>
          <Variant label="revealed=true" note="펼침 — 같은 높이">
            <SpeakerBubble className="w-full" name="다이치 선배" role="배구부 2학년" avatarText="大" line="おう、{1年|いちねん}。{今日|きょう}からよろしくな。" pron="[오-, 이치넨. 쿄-카라 요로시쿠나]" meaning="어이, 1학년. 오늘부터 잘 부탁해." defaultRevealed />
          </Variant>
          <Variant label="tone=neutral" note="color.surface2 얼굴">
            <SpeakerBubble className="w-full" name="엄마" avatarText="母" tone="neutral" line="{行|い}ってらっしゃい！" pron="[잇테랏샤이]" revealable={false} />
          </Variant>
          <Variant label="revealable=false" note="늘 보이는 대사 · badge">
            <SpeakerBubble className="w-full" name="켄타" role="같은 반" avatarText="健" line="{宿題|しゅくだい}やった？" pron="[슈쿠다이 얏타?]" meaning="숙제 했어?" revealable={false} badge={<BondHearts value={2} size="sm" />} />
          </Variant>
          <Variant label='emphasis="sound"' note="아기 단계 — 한글 발음이 크게, 일본어는 작은 히라가나">
            <SpeakerBubble className="w-full" name="엄마" avatarText="母" tone="neutral" line="ハル、かわいいね。" pron="[하루, 카와이이네]" meaning="하루, 귀엽네." emphasis="sound" revealable={false} />
          </Variant>
          <Variant label="좁은 폭" note="소리 단추와 「글자로 보기」가 한 줄에 안 들어가면 버튼이 다음 줄 오른쪽으로 — 320 폭 휴대폰">
            <SpeakerBubble className="w-full max-w-72" name="켄타" avatarText="健" line="{宿題|しゅくだい}やった？" pron="[슈쿠다이 얏타?]" meaning="숙제 했어?" footer={<AudioButton size="sm" />} />
          </Variant>
          <Variant label='emphasis="sound" · 좁은 폭' note="아기 단계의 큰 소리 단추(파형 포함)도 같은 줄 바꿈">
            <SpeakerBubble className="w-full max-w-80" name="아빠" avatarText="父" tone="neutral" line="わあ、かわいい！" pron="[와아, 카와이이!]" meaning="와, 귀엽다!" emphasis="sound" defaultRevealed footer={<AudioButton size="md" />} />
          </Variant>
          <Variant label='side="me"' note="새로 더함 — 내 말풍선. 좌우를 뒤집어 얼굴이 오른쪽, 바탕은 color.accentSoft (ChatThread 의 내 말)">
            <SpeakerBubble className="w-full" side="me" name="나" avatarText="나" tone="neutral" line="{元気|げんき}です！" pron="[겡키데스!]" meaning="잘 지내요!" revealable={false} />
          </Variant>
        </VariantGrid>
      </Section>

      <Section title="속성">
        <PropsTable props={contract.props} />
      </Section>

      <Section title="플랫폼 계약" description="가린 층과 펼친 층을 겹치는 구조가 계약입니다 — SwiftUI ZStack · Compose Box 로 그대로 옮겨집니다.">
        <ContractPanel contract={contract} />
      </Section>
    </>
  );
}
