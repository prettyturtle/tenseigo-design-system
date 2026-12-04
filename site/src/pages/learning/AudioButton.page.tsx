import { AudioButton, type AudioPlayback } from '@tenseigo/ui/learning/AudioButton';
import contract from '@tenseigo/ui/learning/AudioButton.contract.json';
import { UiTextProvider } from '@tenseigo/ui/theme/UiTextProvider';
import { useState } from 'react';
import { asset, ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';
import { useSpeech } from './speech.ts';

export const meta: PageMeta = {
  title: 'AudioButton',
  category: 'learning',
  order: 3,
  description: '▶ 재생 + 천천히 + 파형. 상태는 playing 하나이고 음성은 src(파일 주소)로 받습니다. 재생 중엔 파형이 움직이고, 천천히일 때는 더 느리게 움직입니다.',
  status: 'stable',
};

function FileDemo() {
  const [playing, setPlaying] = useState<AudioPlayback>(false);
  return (
    <div className="flex flex-col items-center gap-3">
      <AudioButton src={asset('/audio/otsukaresama.mp3')} playing={playing} onPlayingChange={setPlaying} />
      <p aria-live="polite" className="text-caption text-text-muted">
        playing = {playing === false ? 'false' : `'${playing}'`}
      </p>
    </div>
  );
}

function ParentDemo() {
  const [playing, setPlaying] = useSpeech('{一緒|いっしょ}に{帰|かえ}ろう！');
  return <AudioButton size="md" playing={playing} onPlayingChange={setPlaying} />;
}

function LoadingDemo() {
  const [playing, setPlaying] = useState<AudioPlayback>(false);
  const [loading, setLoading] = useState(false);
  return (
    <AudioButton
      size="md"
      slow={false}
      label="느린 연결에서 듣기"
      playing={playing}
      loading={loading}
      onPlayingChange={(next) => {
        setPlaying(next);
        if (!next) return setLoading(false);
        // 시연: 소리를 1.2초 동안 받는 척한 뒤 재생, 2초 뒤 끝
        setLoading(true);
        setTimeout(() => setLoading(false), 1200);
        setTimeout(() => setPlaying(false), 3200);
      }}
    />
  );
}

export default function AudioButtonPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { AudioButton } from '@tenseigo/ui/learning/AudioButton';" />

      <Section title="예제">
        <Example
          title="파일 재생 — src"
          description="お疲れ様です。를 재생합니다. 「천천히」는 같은 파일을 0.7배로 재생하고(slowSrc 를 주면 그 파일), 끝나면 멈춤으로 돌아옵니다."
          code={{
            web: `const [playing, setPlaying] = useState<AudioPlayback>(false);
<AudioButton src="/audio/otsukaresama.mp3" playing={playing} onPlayingChange={setPlaying} />`,
            swift: `@State private var playing: TAudioButtonPlaying = .stopped

TAudioButton(src: Bundle.main.url(forResource: "otsukaresama", withExtension: "mp3"), playing: $playing)`,
            kotlin: `var playing by remember { mutableStateOf(TAudioButtonPlaying.Stopped) }

TAudioButton(src = "/audio/otsukaresama.mp3", playing = playing, onPlayingChange = { playing = it })`,
          }}
        >
          <FileDemo />
        </Example>
        <Example
          title="부모가 재생 — src 없이"
          description="src 를 주지 않으면 부품은 playing 만 그립니다. 이 예제는 브라우저 음성 합성으로 읽는 시연이고, 실제 앱은 음성 파일을 씁니다."
          code={{
            web: `<AudioButton size="md" playing={playing} onPlayingChange={(next) => player.play(next)} />`,
            swift: `TAudioButton(playing: Binding(get: { playing }, set: { player.play($0) }), size: .md)`,
            kotlin: `TAudioButton(playing = playing, onPlayingChange = { player.play(it) }, size = TAudioButtonSize.Md)`,
          }}
        >
          <ParentDemo />
        </Example>

        <Example
          title="불러오는 중 · 불러오지 못함"
          description="누른 뒤 0.15초 넘게 소리가 안 나면 아이콘 자리에 스피너가 돌고 파형은 멈춥니다(캐시된 소리는 깜빡이지 않음). 스피너 중에 다시 누르면 취소입니다. 파일을 못 불러오면 ↻ 와 빨간 고리로 바뀌고, 다음 누름이 다시 시도합니다. 오른쪽은 일부러 없는 파일을 가리킵니다."
          code={{
            web: `// src 를 주면 부품이 직접 판단 — 받는 중이면 스피너, 실패하면 다시 듣기
<AudioButton src={line.audioUrl} onError={() => report(line.id)} />

// 부모가 재생하면 loading 을 넘긴다
<AudioButton playing={playing} loading={player.buffering} onPlayingChange={player.play} />`,
            swift: `// src 를 주면 부품이 직접 판단 — 받는 중이면 스피너, 실패하면 다시 듣기
TAudioButton(src: line.audioURL, onError: { report(line.id) })

// 부모가 재생하면 loading 을 넘긴다
TAudioButton(playing: Binding(get: { player.playing }, set: { player.play($0) }), loading: player.buffering)`,
            kotlin: `// src 를 주면 부품이 직접 판단 — 받는 중이면 스피너, 실패하면 다시 듣기
TAudioButton(src = line.audioUrl, onError = { report(line.id) })

// 부모가 재생하면 loading 을 넘긴다
TAudioButton(playing = player.playing, onPlayingChange = { player.play(it) }, loading = player.buffering)`,
          }}
        >
          <LoadingDemo />
          <AudioButton size="md" slow={false} label="없는 파일 듣기" src={asset('/audio/does-not-exist.mp3')} />
        </Example>
        <Example
          title="천천히 글자는 화면 언어"
          description="천천히 버튼의 글자와 읽어 주는 이름은 문구 사전을 따릅니다. 한국어 화면은 「천천히」, 일본어 화면(UiTextProvider locale=ja)은 「ゆっくり」입니다. 글자의 언어(lang)는 글자가 내장 사전 글자와 같으면 그 사전 언어(ko · ja), 앱이 넘긴 글자면 화면 언어 태그입니다. 사전에 없는 언어는 messages 의 learn.audioSlow 로 넘깁니다. 한국어 화면에서 「ゆっくり」로 덮으면 예전처럼 일본어 글꼴과 lang=ja 가 붙습니다."
          code={{
            web: `<AudioButton src={src} />  {/* 천천히 */}

<UiTextProvider locale="ja">
  <AudioButton src={src} />  {/* ゆっくり */}
</UiTextProvider>`,
            swift: `// 글자는 화면 언어의 사전(ts.messages.learn.audioSlow) — 한국어 「천천히」 · 일본어 「ゆっくり」
TAudioButton(src: src, playing: $playing)`,
            kotlin: `// 글자는 화면 언어의 사전(audioSlow) — 한국어 「천천히」 · 일본어 「ゆっくり」
TAudioButton(src = src, playing = playing, onPlayingChange = { playing = it })`,
          }}
        >
          <AudioButton size="md" wave={false} playing="slow" onPlayingChange={() => {}} />
          <UiTextProvider locale="ja">
            <AudioButton size="md" wave={false} playing="slow" onPlayingChange={() => {}} />
          </UiTextProvider>
        </Example>
      </Section>

      <Section title="크기와 상태" description="누를 수 있는 영역은 모든 크기에서 44 이상입니다. 파형은 막대 높이를 transform 으로 바꿔 옆이 움직이지 않습니다.">
        <VariantGrid columns={3}>
          <Variant label="lg · 멈춤" note="audioButton.size.lg 56">
            <AudioButton src={asset('/audio/otsukaresama.mp3')} />
          </Variant>
          <Variant label="lg · normal" note="파형 deliberate 주기">
            <AudioButton playing="normal" onPlayingChange={() => {}} />
          </Variant>
          <Variant label="lg · slow" note="천천히 켜짐 · 주기 2배">
            <AudioButton playing="slow" onPlayingChange={() => {}} />
          </Variant>
          <Variant label="md" note="40 · 막대 5">
            <AudioButton size="md" slow={false} src={asset('/audio/otsukaresama.mp3')} />
          </Variant>
          <Variant label="sm" note="32 · 말풍선 안">
            <AudioButton size="sm" slow={false} src={asset('/audio/otsukaresama.mp3')} />
          </Variant>
          <Variant label="disabled" note="state.disabled">
            <AudioButton disabled />
          </Variant>
        </VariantGrid>
      </Section>

      <Section title="속성">
        <PropsTable props={contract.props} />
      </Section>

      <Section title="플랫폼 계약" description="소리는 브라우저 기능이 아니라 src(파일 주소) 속성입니다 — 웹 <audio> · iOS AVPlayer · Android ExoPlayer 가 같은 playing 상태를 따릅니다.">
        <ContractPanel contract={contract} />
      </Section>
    </>
  );
}
