import { Mic } from 'lucide-react';
import { Button } from '@tenseigo/ui/actions/Button';
import { IconButton } from '@tenseigo/ui/actions/IconButton';
import { List, ListItem } from '@tenseigo/ui/data-display/List';
import { ChatComposer } from '@tenseigo/ui/learning/ChatComposer';
import contract from '@tenseigo/ui/learning/ChatComposer.contract.json';
import { useEffect, useState } from 'react';
import { A11yNotes } from '../backoffice/AdminKit.tsx';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'ChatComposer',
  category: 'learning',
  order: 30.2,
  description: 'AI 회화 연습의 입력 줄입니다. 위에 답변 예시 칩, 아래에 마이크 · 여러 줄 칸 · 보내기가 있습니다. Enter 로 보내고 Shift+Enter 로 줄을 바꾸며, 일본어 변환 중 Enter 는 보내지 않습니다.',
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
      <PageHeader meta={meta} importLine="import { ChatComposer } from '@tenseigo/ui/learning/ChatComposer';" />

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
            'autoFocus 는 화면이 뜬 뒤에 포커스를 주고 스크롤하지 않습니다. 이미 다른 칸 · 버튼에 있는 포커스는 처음에도 가져오지 않습니다.',
            '칩 줄은 「답변 예시」 묶음으로 읽히고, 넘치면 옆으로 밀어 봅니다(ScrollFog).',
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
