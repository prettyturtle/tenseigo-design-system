import { ImagePlus, Languages, Lightbulb, Mic, Paperclip } from 'lucide-react';
import { Button } from '@tenseigo/ui/actions/Button';
import { IconButton } from '@tenseigo/ui/actions/IconButton';
import { List, ListItem } from '@tenseigo/ui/data-display/List';
import { SegmentedControl } from '@tenseigo/ui/inputs/SegmentedControl';
import { ChatComposer } from '@tenseigo/ui/learning/ChatComposer';
import contract from '@tenseigo/ui/learning/ChatComposer.contract.json';
import { useEffect, useState } from 'react';
import { A11yNotes } from '../backoffice/AdminKit.tsx';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'ChatComposer',
  category: 'learning',
  order: 30.2,
  description: 'AI 회화 연습의 입력 줄입니다. 위에 답변 예시 칩, 아래에 마이크 · 여러 줄 칸 · 보내기가 있습니다. Enter 로 보내고 Shift+Enter 로 줄을 바꾸며, 일본어 변환 중 Enter 는 보내지 않습니다. box 변형은 테두리 상자 하나가 도구와 주 버튼까지 품습니다.',
  status: 'beta',
};

// 미리보기용 답변 예시 — 실제로는 AI 회화 서버가 대화에 맞춰 준다
const SUGGESTIONS = ['楽しかった！', 'まあまあかな。', 'ちょっと疲れた…'];

function Demo() {
  const [draft, setDraft] = useState('');
  const [sent, setSent] = useState<string[]>([]);
  const [listening, setListening] = useState(false);
  return (
    <div className="flex w-full max-w-md flex-col overflow-hidden rounded-lg border border-border bg-bg">
      <ul className="flex min-h-24 flex-col items-end gap-2 p-4 text-body">
        {sent.length === 0 ? <li className="self-center text-caption text-text-subtle">보낸 말이 여기에 쌓여요</li> : sent.map((s, i) => <li key={i} lang="ja" className="jp rounded-lg bg-accent-soft px-3 py-2">{s}</li>)}
      </ul>
      <ChatComposer
        sticky={false}
        className="border-t border-border"
        value={draft}
        onValueChange={setDraft}
        onSend={(text) => setSent((cur) => [...cur, text])}
        placeholder="日本語で話してみよう"
        suggestions={SUGGESTIONS}
        mic={<IconButton label={listening ? '말하기 멈춤' : '말하기'} icon={Mic} size="lg" variant="tonal" pressed={listening} onPressedChange={setListening} />}
      />
    </div>
  );
}

/** 칩을 누르면 바로 위 목록에 쌓인다 — 칸에 쓰던 글은 남는다 */
function SendOnPick() {
  const [sent, setSent] = useState<string[]>([]);
  return (
    <div data-smoke-dynamic className="flex w-full max-w-md flex-col overflow-hidden rounded-lg border border-border bg-bg">
      <ul className="flex min-h-16 flex-col items-end gap-2 p-4 text-body">
        {sent.length === 0 ? <li className="self-center text-caption text-text-subtle">보낸 말이 여기에 쌓여요</li> : sent.map((s, i) => <li key={i} lang="ja" className="jp rounded-lg bg-accent-soft px-3 py-2">{s}</li>)}
      </ul>
      <ChatComposer sticky={false} className="border-t border-border" onSend={(text) => setSent((cur) => [...cur, text])} suggestions={['はい！', 'いいえ。']} pickMode="send" />
    </div>
  );
}

// 화면 폭 300 휴대폰에서 한 줄에 다 들어가지 않는 답변 예시. 옆으로 미는 줄에는 흐리지 않은 폭보다 긴 칩도 하나 둔다(Tab 으로 오면 줄 가운데로)
const MANY = ['楽しかった！', 'まあまあかな。', 'ちょっと疲れた…', 'また行きたい！'];
const WITH_LONG = ['楽しかった！', 'まあまあかな。', 'えっと、ちょっと考えさせて…', 'また行きたい！'];

/** 좁은 휴대폰 폭(300)의 칩 줄 — 기본은 옆으로 밀고 더 있는 쪽 끝을 흐리고, wrap 이면 줄을 바꿔 감는다 */
function NarrowStrip({ wrap = false }: { wrap?: boolean }) {
  const [draft, setDraft] = useState('');
  return (
    // 칩을 누르면 칸에 채워지고 긴 칩은 칸이 두 줄로 자란다 — 누를 때 들썩임 검사에서 뺀다(data-smoke-dynamic)
    <div data-smoke-dynamic data-smoke-strip={wrap ? 'wrap' : 'fog'} className="w-full max-w-75 overflow-hidden rounded-lg border border-border bg-bg">
      <ChatComposer sticky={false} value={draft} onValueChange={setDraft} onSend={() => setDraft('')} placeholder="日本語で話してみよう" suggestions={wrap ? MANY : WITH_LONG} wrapSuggestions={wrap} />
    </div>
  );
}

/** 보내면 상대가 1초 동안 답하고(칸 꺼짐), 답이 끝나면 칸에 다시 커서가 온다 — 마우스 화면에서만 */
function FocusDemo() {
  const [lines, setLines] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [finePointer, setFinePointer] = useState(false);
  // 포인터 판별은 화면이 뜬 뒤에 — 서버 그림과 첫 그림을 같게 둔다
  useEffect(() => setFinePointer(matchMedia('(pointer: fine)').matches), []);
  useEffect(() => {
    if (!busy || !finePointer) return;
    const id = setTimeout(() => {
      setBusy(false);
      setLines((cur) => [...cur, 'そうなんだ！']);
    }, 1000);
    return () => clearTimeout(id);
  }, [busy, finePointer]);
  return (
    <div data-smoke-dynamic className="flex w-full max-w-md flex-col overflow-hidden rounded-lg border border-border bg-bg">
      <div className="flex justify-end border-b border-border p-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            setLines([]);
            setBusy(false);
          }}
        >
          대화 삭제
        </Button>
      </div>
      <ul className="flex min-h-16 flex-col gap-2 p-4 text-body">
        {lines.length === 0 ? <li className="self-center text-caption text-text-subtle">보내면 상대가 답한 뒤 칸에 커서가 돌아와요</li> : lines.map((s, i) => <li key={i} lang="ja" className={`jp rounded-lg px-3 py-2 ${i % 2 ? 'self-start bg-surface-2' : 'self-end bg-accent-soft'}`}>{s}</li>)}
      </ul>
      <ChatComposer
        autoFocus={finePointer && lines.length > 0}
        sticky={false}
        className="border-t border-border"
        disabled={busy}
        placeholder="日本語で話してみよう"
        onSend={(text) => {
          setLines((cur) => [...cur, text]);
          if (finePointer) setBusy(true);
          else setLines((cur) => [...cur, 'そうなんだ！']);
        }}
      />
    </div>
  );
}

/** 보내면 칸에서 커서가 빠진다 — 휴대폰이면 키보드가 내려가 상대의 답이 보인다. 'auto' 는 마우스 화면에서만 칸으로 돌아온다 */
function RefocusDemo() {
  const [lines, setLines] = useState<string[]>([]);
  const [mode, setMode] = useState<'false' | 'auto'>('false');
  return (
    <div data-smoke-dynamic data-smoke-refocus className="flex w-full max-w-md flex-col overflow-hidden rounded-lg border border-border bg-bg">
      <div className="flex justify-center border-b border-border p-2">
        <SegmentedControl
          label="refocusOnSend"
          value={mode}
          onValueChange={(v) => setMode(v as 'false' | 'auto')}
          options={[
            { value: 'false', label: 'false' },
            { value: 'auto', label: "'auto'" },
          ]}
        />
      </div>
      <ul className="flex min-h-16 flex-col gap-2 p-4 text-body">
        {lines.length === 0 ? <li className="self-center text-caption text-text-subtle">보내면 칸에서 커서가 빠져요</li> : lines.map((s, i) => <li key={i} lang="ja" className={`jp rounded-lg px-3 py-2 ${i % 2 ? 'self-start bg-surface-2' : 'self-end bg-accent-soft'}`}>{s}</li>)}
      </ul>
      <ChatComposer
        refocusOnSend={mode === 'auto' ? 'auto' : false}
        suggestions={['はい', 'いいえ']}
        pickMode="send"
        lang="ja"
        sticky={false}
        className="border-t border-border"
        placeholder="日本語で話してみよう"
        onSend={(text) => setLines((cur) => [...cur, text, 'そうなんだ！'])}
      />
    </div>
  );
}

const noop = () => {};
const LONG = '昨日は友だちと新しくできたカフェに行って、抹茶のケーキを食べました。とてもおいしかったです！';
const attach = <IconButton label="사진 추가" icon={ImagePlus} />;
const micTool = <IconButton label="말하기" icon={Mic} />;

type Line = { who: 'me' | 'other' | 'note'; text: string };

/** 상자 모양 — 비어 있으면 주 버튼이 음성 모드(voice 일 때), 보내면 상대가 1.5초 답하는 동안 정지. 글이 줄을 바꾸면 위 칸 / 아래 도구 줄로 나뉜다 */
function BoxDemo({ voice = true }: { voice?: boolean }) {
  const [draft, setDraft] = useState('');
  const [lines, setLines] = useState<Line[]>([]);
  const [responding, setResponding] = useState(false);
  const [listening, setListening] = useState(false);
  useEffect(() => {
    if (!responding) return;
    const id = setTimeout(() => {
      setResponding(false);
      setLines((cur) => [...cur, { who: 'other', text: 'そうなんだ！' }]);
    }, 1500);
    return () => clearTimeout(id);
  }, [responding]);
  return (
    <div data-smoke-dynamic className="flex w-full max-w-md flex-col overflow-hidden rounded-lg border border-border bg-bg">
      <ul className="flex min-h-24 flex-col gap-2 p-4 text-body">
        {lines.length === 0 ? (
          <li className="self-center text-caption text-text-subtle">길게 쓰면 칸이 위로 올라가고 도구는 아래 줄로 내려가요</li>
        ) : (
          lines.map((l, i) =>
            l.who === 'note' ? (
              <li key={i} className="self-center text-caption text-text-subtle">
                {l.text}
              </li>
            ) : (
              <li key={i} lang="ja" className={`jp rounded-lg px-3 py-2 ${l.who === 'me' ? 'self-end bg-accent-soft' : 'self-start bg-surface-2'}`}>
                {l.text}
              </li>
            ),
          )
        )}
      </ul>
      <ChatComposer
        variant="box"
        sticky={false}
        className="border-t border-border"
        value={draft}
        onValueChange={setDraft}
        placeholder="日本語で話してみよう"
        leading={attach}
        mic={<IconButton label={listening ? '말하기 멈춤' : '말하기'} icon={Mic} pressed={listening} onPressedChange={setListening} />}
        responding={responding}
        onStop={() => setResponding(false)}
        onVoiceMode={voice ? () => setLines((cur) => [...cur, { who: 'note', text: '음성 모드로 넘어가요' }]) : undefined}
        onSend={(text) => {
          setLines((cur) => [...cur, { who: 'me', text }]);
          setResponding(true);
        }}
      />
    </div>
  );
}

/** 일반 댓글 입력 — 한국어 칸 · 「등록」 · 답변 예시 없음. 등록한 댓글은 위 목록 맨 아래에 붙는다 */
function CommentDemo() {
  const [comments, setComments] = useState([{ name: '지민', text: '저도 이 장면에서 많이 틀렸어요.' }]);
  return (
    <div className="flex w-full max-w-md flex-col overflow-hidden rounded-lg border border-border bg-bg pt-4">
      <List variant="plain" header={`댓글 ${comments.length}`}>
        {comments.map((c, i) => (
          <ListItem key={i} title={c.name} description={c.text} />
        ))}
      </List>
      <ChatComposer
        sticky={false}
        className="border-t border-border"
        lang="ko"
        label="댓글"
        placeholder="댓글을 입력해 주세요"
        sendLabel="등록"
        maxRows={4}
        onSend={(text) => setComments((cur) => [...cur, { name: '나', text }])}
      />
    </div>
  );
}

export default function ChatComposerPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { SegmentedControl } from '@tenseigo/ui/inputs/SegmentedControl';
import { ChatComposer } from '@tenseigo/ui/learning/ChatComposer';" />

      <Section title="예제">
        <Example
          title="답변 예시 · 마이크"
          description="칩을 누르면 칸에 채워지고(고쳐서 보낼 수 있음) 그 칩이 골라진 모양이 됩니다. 칸은 한 줄에서 다섯 줄까지 자라고, 비어 있으면 보내기가 꺼집니다. ChatThread 의 composer 자리에 그대로 넣습니다. 상대가 답하는 동안 보내기만 끄려면 앱은 sendDisabled 를 씁니다 — disabled 와 달리 칸과 키보드가 그대로입니다."
          code={{
            web: `<ChatComposer
  value={draft}
  onValueChange={setDraft}
  onSend={send}
  placeholder="日本語で話してみよう"
  suggestions={['楽しかった！', 'まあまあかな。']}
  mic={<IconButton label="말하기" icon={Mic} size="lg" variant="tonal" pressed={listening} onPressedChange={setListening} />}
/>`,
            swift: `TChatComposer(text: $draft, placeholder: "日本語で話してみよう", suggestions: ["楽しかった！", "まあまあかな。"], onSend: send) {
  TIconButton("말하기", icon: .mic, variant: .tonal, size: .lg, pressed: $listening)
}`,
            kotlin: `TChatComposer(
  value = draft,
  onValueChange = { draft = it },
  onSend = ::send,
  placeholder = "日本語で話してみよう",
  suggestions = listOf("楽しかった！", "まあまあかな。"),
  mic = { TIconButton(label = "말하기", icon = TIcons.Mic, size = IconButtonSize.Lg, pressed = listening, onPressedChange = { listening = it }) },
)`,
          }}
        >
          <Demo />
        </Example>
        <Example
          title="누르면 바로 보내기"
          description="pickMode 를 send 로 두면 칩을 누르는 순간 그 말이 보내지고, 칸에 쓰던 글은 그대로 남습니다. 처음 회화를 하는 학습자에게 알맞습니다."
          code={{
            web: `<ChatComposer onSend={send} suggestions={choices} pickMode="send" />`,
            swift: `TChatComposer(text: $draft, suggestions: choices, pickMode: .send, onSend: send)`,
            kotlin: `TChatComposer(value = draft, onValueChange = { draft = it }, onSend = ::send, suggestions = choices, pickMode = PickMode.Send)`,
          }}
        >
          <SendOnPick />
        </Example>
        <Example
          title="좁은 화면의 칩 줄 — 끝 흐림"
          description="칩이 한 줄에 다 들어가지 않으면 옆으로 밀어 봅니다. 이때 더 볼 칩이 있는 쪽 끝이 흐려집니다. 처음에는 오른쪽 끝만 흐리고, 끝까지 밀면 왼쪽 끝만 흐립니다. 흐림은 칩 글자까지 닿게 넓게 둬서, 마지막 칩이 잘린 게 아니라 더 이어진다는 것을 알 수 있습니다. 넘치지 않으면 흐림이 없고 모양은 그대로입니다. Tab 으로 칩을 옮기면 칩이 흐린 폭 안쪽에 멈추고, 흐리지 않은 폭보다 긴 칩은 줄 가운데로 옵니다. 이 예제는 폭 300 휴대폰 크기입니다."
          code={{
            web: `// 넘칠 때만 더 있는 쪽 끝이 흐려진다 — 따로 줄 속성은 없다
<ChatComposer onSend={send} suggestions={['楽しかった！', 'まあまあかな。', 'えっと、ちょっと考えさせて…', 'また行きたい！']} />`,
            swift: `TChatComposer(text: $draft, suggestions: ["楽しかった！", "まあまあかな。", "えっと、ちょっと考えさせて…", "また行きたい！"], onSend: send)`,
            kotlin: `TChatComposer(
  value = draft,
  onValueChange = { draft = it },
  onSend = ::send,
  suggestions = listOf("楽しかった！", "まあまあかな。", "えっと、ちょっと考えさせて…", "また行きたい！"),
)`,
          }}
        >
          <NarrowStrip />
        </Example>
        <Example
          title="칩을 줄 바꿔 감기 — wrapSuggestions"
          description="wrapSuggestions 를 켜면 칩을 옆으로 밀지 않고 줄을 바꿔 감습니다. 좁은 화면에서도 답변 예시를 한눈에 다 보여야 할 때 씁니다. 칩 줄이 늘어난 만큼 입력 줄이 높아지므로, 칩이 많으면 기본(옆으로 밀기)이 낫습니다."
          code={{
            web: `<ChatComposer onSend={send} suggestions={choices} wrapSuggestions />`,
            swift: `TChatComposer(text: $draft, suggestions: choices, wrapSuggestions: true, onSend: send)`,
            kotlin: `TChatComposer(value = draft, onValueChange = { draft = it }, onSend = ::send, suggestions = choices, wrapSuggestions = true)`,
          }}
        >
          <NarrowStrip wrap />
        </Example>
        <Example
          title="칸에 포커스 주기 — autoFocus · ref"
          description="autoFocus 를 켜면 처음 뜰 때 칸에 커서가 가고, disabled 가 풀릴 때도 포커스가 아무 데도 없으면 다시 갑니다. 화면은 스크롤하지 않고, 이미 다른 칸 · 버튼에 있는 포커스는 처음에도 가져오지 않습니다(브라우저 기본 autofocus 와 같음). 원하는 때에 직접 주려면 ref 로 칸(textarea)을 받아 focus({ preventScroll: true }) 를 부릅니다. 휴대폰은 키보드가 화면을 가리므로 마우스 화면에서만 켜고, 그 판별은 앱이 화면이 뜬 뒤에 합니다. 이 예제는 마우스 화면에서 보낸 뒤 상대가 답하는 동안 칸이 꺼졌다가, 답이 끝나면 커서가 돌아옵니다. 그사이 「대화 삭제」로 포커스를 옮겨 두면 그대로 둡니다."
          code={{
            web: `const [finePointer, setFinePointer] = useState(false);
useEffect(() => setFinePointer(matchMedia('(pointer: fine)').matches), []);

<ChatComposer autoFocus={finePointer} disabled={replying} onSend={send} />

// 원하는 때에 직접
const field = useRef<HTMLTextAreaElement>(null);
<ChatComposer ref={field} onSend={send} />
field.current?.focus({ preventScroll: true });`,
            swift: `TChatComposer(text: $draft, autoFocus: !isPhone, disabled: replying, onSend: send)

// 원하는 때에 직접
@FocusState private var composing: Bool
TChatComposer(text: $draft, focused: $composing, onSend: send)
  .onAppear { composing = true }`,
            kotlin: `TChatComposer(value = draft, onValueChange = { draft = it }, onSend = ::send, autoFocus = !isPhone, disabled = replying)

// 원하는 때에 직접
val composing = remember { FocusRequester() }
TChatComposer(value = draft, onValueChange = { draft = it }, onSend = ::send, focusRequester = composing)
composing.requestFocus()`,
          }}
        >
          <FocusDemo />
        </Example>
        <Example
          title="보낸 뒤 커서 빼기 — refocusOnSend"
          description="기본은 보낸 뒤 칸에 커서가 돌아와 이어서 칠 수 있습니다. 휴대폰에서는 키보드가 남아 상대의 답을 가리므로, refocusOnSend 를 false 로 두면 보낸 뒤 칸에서 커서를 빼 키보드를 내립니다. 'auto' 로 두면 마우스 화면에서는 돌려주고 휴대폰처럼 손가락으로 쓰는 화면에서만 뺍니다. 판별은 보내는 순간에 하므로 앱이 화면을 미리 알아낼 필요가 없습니다. 키보드로 보내기 버튼이나 칩을 눌러 보냈으면 어느 값이든 칸으로 돌아가고, 손가락이나 마우스로 칩을 눌렀으면 포커스는 그 자리에 둡니다. 앱이 onSend 에서 포커스를 다른 곳으로 옮겼으면 그대로 둡니다. 위에서 false 와 'auto' 를 바꿔 볼 수 있습니다."
          code={{
            web: `// 휴대폰처럼 손가락으로 쓰는 화면에서만 보낸 뒤 키보드를 내린다
<ChatComposer refocusOnSend="auto" onSend={send} />

// 어디서나 빼기 (이 예제)
<ChatComposer refocusOnSend={false} onSend={send} />`,
            swift: `// iPhone · iPad 에서만 보낸 뒤 키보드를 내린다 (Mac 은 돌려줌)
TChatComposer(text: $draft, refocusOnSend: .auto, onSend: send)

// 어디서나 빼기
TChatComposer(text: $draft, refocusOnSend: .never, onSend: send)`,
            kotlin: `// 화면 키보드를 쓸 때만 보낸 뒤 키보드를 내린다 (하드웨어 키보드면 돌려줌)
TChatComposer(value = draft, onValueChange = { draft = it }, onSend = ::send, refocusOnSend = ComposerRefocus.Auto)

// 어디서나 빼기
TChatComposer(value = draft, onValueChange = { draft = it }, onSend = ::send, refocusOnSend = ComposerRefocus.Never)`,
          }}
        >
          <RefocusDemo />
        </Example>
      </Section>

      <Section title="버튼을 품는 상자 — variant=&quot;box&quot;">
        <Example
          title="버튼을 품는 상자"
          description="테두리 상자 하나가 앞 도구(leading) · 칸 · 마이크와 뒤 도구(mic · trailing) · 주 버튼을 모두 품습니다. 글이 짧으면 한 줄에 늘어서고 양 끝이 둥급니다. 글이 줄을 바꾸거나 도구가 상자 폭의 2/3 를 넘으면 위에 칸, 아래에 도구 줄로 나뉘고 높이가 스프링으로 이어집니다. 두 줄이 된 뒤에는 글을 다 지우거나 보낼 때 한 줄로 돌아옵니다. 주 버튼은 비어 있으면 「음성 모드 시작」(onVoiceMode 를 줄 때만), 글이 있으면 「보내기」, 상대가 답하는 중이면 「답변 정지」(responding · onStop)이고, 바뀌어도 같은 버튼이라 키보드 포커스가 그대로 남습니다. 이 예제는 보내면 상대가 1.5초 동안 답합니다."
          code={{
            web: `<ChatComposer
  variant="box"
  value={draft}
  onValueChange={setDraft}
  onSend={send}
  placeholder="日本語で話してみよう"
  leading={<IconButton label="사진 추가" icon={ImagePlus} />}
  mic={<IconButton label="말하기" icon={Mic} pressed={listening} onPressedChange={setListening} />}
  onVoiceMode={enterVoice}
  responding={replying}
  onStop={stopReply}
/>`,
            swift: `TChatComposer(
  text: $draft,
  variant: .box,
  placeholder: "日本語で話してみよう",
  responding: replying,
  onVoiceMode: enterVoice,
  onStop: stopReply,
  onSend: send
) {
  TIconButton("말하기", icon: .mic, pressed: $listening)
} leading: {
  TIconButton("사진 추가", icon: .imagePlus) { … }
}`,
            kotlin: `TChatComposer(
  value = draft,
  onValueChange = { draft = it },
  onSend = ::send,
  variant = ComposerVariant.Box,
  placeholder = "日本語で話してみよう",
  leading = { TIconButton(label = "사진 추가", icon = TIcons.ImagePlus) },
  mic = { TIconButton(label = "말하기", icon = TIcons.Mic, pressed = listening, onPressedChange = { listening = it }) },
  onVoiceMode = ::enterVoice,
  responding = replying,
  onStop = ::stopReply,
)`,
          }}
        >
          <BoxDemo />
        </Example>
        <Example
          title="음성 모드 없이 — 답이 끝나면 칸으로"
          description="onVoiceMode 를 주지 않으면 빈 칸의 주 버튼은 꺼진 보내기입니다. 정지 버튼에 포커스가 있는 채로 답이 끝나 버튼이 꺼지면 포커스가 칸으로 옮겨 갑니다. 답하는 중에도 칸은 켜져 있어 다음 말을 미리 쓸 수 있지만, Enter 로는 보내지 않습니다."
          code={{
            web: `<ChatComposer variant="box" value={draft} onValueChange={setDraft} onSend={send} responding={replying} onStop={stopReply} />`,
            swift: `TChatComposer(text: $draft, variant: .box, responding: replying, onStop: stopReply, onSend: send)`,
            kotlin: `TChatComposer(value = draft, onValueChange = { draft = it }, onSend = ::send, variant = ComposerVariant.Box, responding = replying, onStop = ::stopReply)`,
          }}
        >
          <BoxDemo voice={false} />
        </Example>
        <VariantGrid columns={2}>
          <Variant label="한 줄" note="글이 짧고 도구가 적을 때 — 양 끝이 둥근 상자">
            <div className="w-full">
              <ChatComposer variant="box" sticky={false} value="元気だよ！" onValueChange={noop} leading={attach} mic={micTool} onSend={noop} />
            </div>
          </Variant>
          <Variant label="두 줄 — 글이 줄을 바꿀 때" note="위 칸 · 아래 도구 줄 (화면이 뜬 뒤에 잼)">
            <div className="w-full">
              <ChatComposer variant="box" sticky={false} value={LONG} onValueChange={noop} leading={attach} mic={micTool} onSend={noop} />
            </div>
          </Variant>
          <Variant label="두 줄 — 도구가 많을 때" note="휴대폰 폭에서 도구가 상자 안쪽 폭의 2/3 를 넘으면 글이 짧아도">
            <div className="w-full max-w-sm">
              <ChatComposer
                variant="box"
                sticky={false}
                placeholder="日本語で話してみよう"
                leading={attach}
                mic={micTool}
                trailing={[
                  <IconButton key="hint" label="힌트 보기" icon={Lightbulb} />,
                  <IconButton key="translate" label="번역 보기" icon={Languages} />,
                  <IconButton key="file" label="파일 추가" icon={Paperclip} />,
                ]}
                onVoiceMode={noop}
                onSend={noop}
              />
            </div>
          </Variant>
          <Variant label="disabled" note="칸 · 주 버튼 꺼짐(도구 자리는 앱이 끈다)">
            <div className="w-full">
              <ChatComposer variant="box" sticky={false} disabled placeholder="日本語で話してみよう" onVoiceMode={noop} onSend={noop} />
            </div>
          </Variant>
        </VariantGrid>
      </Section>

      <Section title="주 버튼 세 상태">
        <VariantGrid columns={3}>
          <Variant label="음성 모드 시작" note="비어 있고 onVoiceMode 가 있을 때">
            <div className="w-full">
              <ChatComposer variant="box" sticky={false} placeholder="日本語で話してみよう" onVoiceMode={noop} onSend={noop} />
            </div>
          </Variant>
          <Variant label="보내기" note="글이 있을 때">
            <div className="w-full">
              <ChatComposer variant="box" sticky={false} value="はい！" onValueChange={noop} onVoiceMode={noop} onSend={noop} />
            </div>
          </Variant>
          <Variant label="답변 정지" note="responding · onStop — 칸은 켜 둠">
            <div className="w-full">
              <ChatComposer variant="box" sticky={false} placeholder="日本語で話してみよう" responding onStop={noop} onVoiceMode={noop} onSend={noop} />
            </div>
          </Variant>
        </VariantGrid>
      </Section>

      <Section title="만들어 쓰는 예">
        <Example
          title="일반 댓글 입력"
          description="글 아래 댓글 칸도 ChatComposer 로 만듭니다. lang=&quot;ko&quot; 로 한국어 칸을 쓰고, 이름 · 안내 글 · 버튼 이름(「등록」)만 바꿉니다. 답변 예시와 마이크는 넣지 않습니다. 댓글 목록은 List 입니다."
          code={{
            web: `<List variant="plain" header={\`댓글 \${comments.length}\`}>
  {comments.map((c) => <ListItem key={c.id} title={c.name} description={c.text} />)}
</List>
<ChatComposer lang="ko" label="댓글" placeholder="댓글을 입력해 주세요" sendLabel="등록" maxRows={4} onSend={addComment} />`,
            swift: `TList(header: "댓글 \\(comments.count)") {
  ForEach(comments) { TListItem($0.name, description: $0.text) }
}
TChatComposer(text: $draft, label: "댓글", placeholder: "댓글을 입력해 주세요", sendLabel: "등록", lang: .ko, maxRows: 4, onSend: addComment)`,
            kotlin: `TList(header = "댓글 \${comments.size}") {
  comments.forEach { TListItem(title = it.name, description = it.text) }
}
TChatComposer(value = draft, onValueChange = { draft = it }, label = "댓글", placeholder = "댓글을 입력해 주세요",
  sendLabel = "등록", lang = TLang.Ko, maxRows = 4, onSend = ::addComment)`,
          }}
        >
          <CommentDemo />
        </Example>
      </Section>

      <Section title="상태">
        <VariantGrid columns={2}>
          <Variant label="글 있음" note="보내기 켜짐">
            <div className="w-full">
              <ChatComposer sticky={false} defaultValue="元気だよ！" onSend={() => {}} />
            </div>
          </Variant>
          <Variant label="disabled" note="상대가 답하는 중 등">
            <div className="w-full">
              <ChatComposer sticky={false} disabled placeholder="日本語で話してみよう" suggestions={['はい！']} onSend={() => {}} />
            </div>
          </Variant>
        </VariantGrid>
      </Section>

      <Section title="접근성">
        <A11yNotes
          items={[
            '일본어 입력기로 변환하는 중의 Enter 는 변환 확정이라 보내지 않습니다(Safari 의 keyCode 229 포함). Shift+Enter 는 줄바꿈입니다.',
            '앱에서 화면 키보드의 Return 은 줄바꿈이고, 하드웨어 키보드의 Return 은 보내기입니다(Shift+Return 은 줄바꿈, 변환 중은 확정). 변환 중에 보내기 버튼을 누르면 변환을 확정한 글을 보냅니다.',
            '보낸 뒤에는 포커스가 칸으로 돌아옵니다. 보내기 버튼은 눌러도 칸의 포커스를 빼앗지 않아 휴대폰 키보드가 내려가지 않습니다.',
            'refocusOnSend 를 false 로 두면 Enter 로 보낸 뒤에도 칸에서 커서가 빠지고, 다음 Tab 은 페이지 처음부터 시작합니다. 키보드로 쓰는 사람도 있는 화면이면 마우스 화면에서는 칸으로 돌려주는 \'auto\' 를 씁니다.',
            '키보드로 보내기 버튼이나 칩을 눌러 보냈으면 refocusOnSend 값과 상관없이 칸으로 갑니다. 누른 버튼이 꺼지며 포커스를 잃지 않게 하기 위해서입니다. 다만 앱이 onSend 에서 포커스를 다른 곳으로 옮겼으면 칸으로 가져오지 않습니다(기본 true 는 예전처럼 칸으로).',
            'refocusOnSend 가 false 이거나 손가락 화면의 \'auto\' 면, 답하는 동안 꺼졌던 칸이 다시 켜질 때도 autoFocus 가 커서를 다시 두지 않습니다. 휴대폰 키보드가 다시 뜨지 않게 하기 위해서입니다.',
            'autoFocus 는 화면이 뜬 뒤에 포커스를 주고 스크롤하지 않습니다. 이미 다른 칸 · 버튼에 있는 포커스는 처음에도 가져오지 않습니다.',
            '칩 줄은 「답변 예시」 묶음으로 읽히고, 넘치면 옆으로 밀어 봅니다(ScrollFog). 끝 흐림은 눈에만 보이는 표시라 읽기와 Tab 순서는 그대로이고, Tab 으로 칩에 오면 칩이 흐린 폭 안쪽까지 밀려 들어옵니다. wrapSuggestions 로 줄을 바꿔 감아도 순서는 같습니다.',
            '주 버튼은 상태에 따라 「보내기」 · 「음성 모드 시작」 · 「답변 정지」로 읽힙니다. 상태가 바뀌어도 같은 버튼이라 키보드 포커스가 그 자리에 남고, 꺼진 보내기로 바뀌면 포커스가 칸으로 갑니다.',
            '상대가 답하는 중(responding)에는 Enter 로도 보내지 않지만 칸은 켜 둬서 다음 말을 미리 쓸 수 있습니다.',
            'box 가 두 줄이 되어 칸이 위로 올라가도 요소 순서는 그대로라 Tab 순서는 앞 도구 · 칸 · 뒤 도구 · 주 버튼이고, 쓰던 글과 입력기 변환이 끊기지 않습니다.',
            '화면 아래에 붙을 때는 홈 막대 같은 안전 영역만큼 띄웁니다.',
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
