import { Button } from '@tenseigo/ui/actions/Button';
import { TextField } from '@tenseigo/ui/inputs/TextField';
import { ChatComposer } from '@tenseigo/ui/learning/ChatComposer';
import { ChatThread, type ChatMessage } from '@tenseigo/ui/learning/ChatThread';
import contract from '@tenseigo/ui/learning/ChatThread.contract.json';
import { useEffect, useRef, useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'ChatThread',
  category: 'learning',
  order: 30,
  description: 'AI 회화 연습의 대화입니다. 상대와 내 말풍선이 차례로 쌓이고, 맨 아래에 있으면 새 메시지를 따라 내려갑니다. 위로 올려 읽는 중이면 「새 메시지 보기」가 뜹니다.',
  status: 'beta',
};

const START: ChatMessage[] = [
  { id: 'm1', side: 'other', name: '하루', avatarText: '春', line: '{今日|きょう}、{部活|ぶかつ}どうだった？', pron: '쿄-, 부카츠 도-닷타?', meaning: '오늘 동아리 어땠어?', time: '오후 4:10' },
  { id: 'm2', side: 'me', line: '{楽|たの}しかった！', meaning: '재미있었어!', time: '오후 4:11' },
  { id: 'm3', side: 'other', name: '하루', avatarText: '春', line: 'よかった！{何|なに}をしたの？', meaning: '다행이다! 뭐 했어?', time: '오후 4:11' },
];

const REPLIES = ['へえ、すごいね！', '{明日|あした}も{一緒|いっしょ}に{行|い}こうよ。', 'それ、{面白|おもしろ}そう！'];

function Demo() {
  const [messages, setMessages] = useState(START);
  const [draft, setDraft] = useState('');
  const [typing, setTyping] = useState<string | undefined>();
  const n = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const send = () => {
    const line = draft.trim();
    if (!line) return;
    setMessages((cur) => [...cur, { id: `me-${cur.length}`, side: 'me', line, time: '오후 4:12' }]);
    setDraft('');
    setTyping('하루');
    timer.current = setTimeout(() => {
      setTyping(undefined);
      setMessages((cur) => [...cur, { id: `o-${cur.length}`, side: 'other', name: '하루', avatarText: '春', line: REPLIES[n.current++ % REPLIES.length]!, time: '오후 4:12' }]);
    }, 1600);
  };
  return (
    <ChatThread
      className="h-120 w-full max-w-md rounded-lg border border-border bg-bg"
      messages={messages}
      typing={typing}
      composer={
        <form
          className="flex items-end gap-2 border-t border-border p-3"
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
        >
          <TextField label="보낼 말" hideLabel reserveHelp={false} variant="ja" value={draft} onValueChange={setDraft} onSubmit={send} placeholder="日本語で話してみよう" className="flex-1" />
          <Button type="submit">보내기</Button>
        </form>
      }
    />
  );
}

// 답변 예시 — 실제로는 AI 회화 서버가 대화에 맞춰 준다
const SUGGESTIONS = ['サッカーをしたよ。', '絵を描いた！'];

function WithComposer() {
  const [messages, setMessages] = useState(START);
  const [typing, setTyping] = useState<string | undefined>();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const send = (line: string) => {
    setMessages((cur) => [...cur, { id: `me-${cur.length}`, side: 'me', line, time: '오후 4:12' }]);
    setTyping('하루');
    timer.current = setTimeout(() => {
      setTyping(undefined);
      setMessages((cur) => [...cur, { id: `o-${cur.length}`, side: 'other', name: '하루', avatarText: '春', line: REPLIES[cur.length % REPLIES.length]!, time: '오후 4:12' }]);
    }, 1600);
  };
  return (
    <ChatThread
      className="h-120 w-full max-w-md rounded-lg border border-border bg-bg"
      messages={messages}
      typing={typing}
      composer={<ChatComposer className="border-t border-border" onSend={send} disabled={!!typing} placeholder="日本語で話してみよう" suggestions={SUGGESTIONS} />}
    />
  );
}

// 일반 채팅 — 날짜 · 시각 글자는 실제로는 정한 시간대 · 언어로 만들어 넘긴다
const PLAIN_START: ChatMessage[] = [
  { id: 'p1', side: 'other', name: '지민', avatarText: '지', divider: '11월 26일 수요일', line: '내일 스터디 몇 시에 해?', time: '오후 9:12' },
  { id: 'p2', side: 'me', line: '7시 어때?\n끝나고 같이 저녁 먹자', time: '오후 9:13', status: 'read' },
  { id: 'p3', side: 'other', name: '지민', avatarText: '지', divider: '11월 27일 목요일', line: '좋아! 장소는 도서관 3층', time: '오전 8:02' },
];

function PlainDemo() {
  const [messages, setMessages] = useState(PLAIN_START);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = (ms: number, fn: () => void) => timers.current.push(setTimeout(fn, ms));
  const patch = (id: string, next: Partial<ChatMessage>) => setMessages((cur) => cur.map((m) => (m.id === id ? { ...m, ...next } : m)));
  // 예제는 세 번째로 보낸 말마다 보내지 못한 것으로 둔다 — 「다시 시도」를 눌러 볼 수 있게
  const n = useRef(0);
  const deliver = (id: string) => {
    patch(id, { status: 'sending', onRetry: undefined });
    const fail = ++n.current % 3 === 0;
    later(900, () => patch(id, fail ? { status: 'failed', onRetry: () => deliver(id) } : { status: 'sent' }));
    if (!fail) later(2200, () => patch(id, { status: 'read' }));
  };
  const send = (line: string) => {
    const id = `me-${Date.now()}`;
    setMessages((cur) => [...cur, { id, side: 'me', line, time: '오전 8:05', quote: { name: '지민', text: '좋아! 장소는 도서관 3층' } }]);
    deliver(id);
  };
  return (
    <ChatThread
      plain
      label="지민과 대화"
      className="h-120 w-full max-w-md rounded-lg border border-border bg-bg"
      messages={messages}
      composer={<ChatComposer className="border-t border-border" lang="ko" label="메시지" placeholder="메시지를 입력해 주세요" onSend={send} />}
    />
  );
}

// AI 튜터 — 상대가 한 명뿐이라 이름 · 얼굴은 위 막대에 두고, 대화 안의 상대 말은 글 문단으로
const TUTOR: ChatMessage[] = [
  { id: 't1', side: 'other', name: '튜터', line: '{今日|きょう}は「〜てもいい」を{練習|れんしゅう}しよう。', meaning: '오늘은 「~해도 돼」를 연습하자.' },
  { id: 't2', side: 'other', name: '튜터', continued: true, line: '{窓|まど}を{開|あ}けてもいいですか？', meaning: '창문을 열어도 될까요?' },
  { id: 't3', side: 'me', line: 'はい、いいですよ。' },
  { id: 't4', side: 'other', name: '튜터', line: 'いいね！{自然|しぜん}な{答|こた}えだよ。', meaning: '좋아! 자연스러운 대답이야.' },
];

function TutorDemo() {
  const [messages, setMessages] = useState(TUTOR);
  const send = (line: string) => setMessages((cur) => [...cur, { id: `me-${cur.length}`, side: 'me', line }]);
  return (
    <ChatThread
      otherStyle="text"
      showMeIdentity={false}
      fitMine
      label="튜터와 대화"
      className="h-120 w-full max-w-md rounded-lg border border-border bg-bg"
      messages={messages}
      composer={<ChatComposer className="border-t border-border" onSend={send} placeholder="日本語で話してみよう" suggestions={['はい、どうぞ。', 'すみません、ちょっと…']} />}
    />
  );
}

// 앞쪽 대화 — 실제로는 서버에서 묶음으로 받는다. 예제는 열 개씩 세 묶음 뒤에 끝
const olderBatch = (round: number): ChatMessage[] =>
  Array.from({ length: 10 }, (_, i) => ({
    id: `old-${round}-${i}`,
    side: i % 2 ? 'me' : 'other',
    name: i % 2 ? undefined : '지민',
    avatarText: '지',
    line: `${round}번째 묶음의 ${i + 1}번 메시지`,
  }));

function OlderDemo() {
  const [messages, setMessages] = useState<ChatMessage[]>(() => [...olderBatch(4), ...PLAIN_START]);
  const [status, setStatus] = useState<'idle' | 'loading' | 'end'>('idle');
  const [chips, setChips] = useState<string[]>([]);
  // 부른 횟수 — 스모크 검사가 data-smoke-older-calls 로 읽는다(화면에는 보이지 않음)
  const [calls, setCalls] = useState(0);
  const round = useRef(3);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = (ms: number, fn: () => void) => timers.current.push(setTimeout(fn, ms));
  const loadOlder = () => {
    setCalls((n) => n + 1);
    setStatus('loading');
    later(1200, () => {
      const r = round.current--;
      setMessages((cur) => [...olderBatch(r), ...cur]);
      setStatus(r === 1 ? 'end' : 'idle');
    });
  };
  // 보내면 잠시 뒤 답변 예시 칩이 생겨 대화 칸이 줄어든다 — 맨 아래를 보고 있었으면 맨 아래에 붙어 있다
  const send = (line: string) => {
    setMessages((cur) => [...cur, { id: `me-${cur.length}`, side: 'me', line }]);
    setChips([]);
    later(800, () => setChips(['좋아', '조금 늦을 것 같아']));
  };
  return (
    <div className="contents" data-smoke-older-calls={calls}>
      <ChatThread
        plain
        label="지민과 대화"
        className="h-120 w-full max-w-md rounded-lg border border-border bg-bg"
        messages={messages}
        onLoadOlder={loadOlder}
        olderStatus={status}
        composer={<ChatComposer className="border-t border-border" lang="ko" label="메시지" placeholder="메시지를 입력해 주세요" suggestions={chips} onSend={send} />}
      />
    </div>
  );
}

export default function ChatThreadPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { ChatThread } from '@tenseigo/ui/learning/ChatThread';" />
      <Section title="예제">
        <Example
          description="말을 보내면 하루가 입력 중이었다가 답합니다. 위로 올려 둔 채 보내 보면 「새 메시지 보기」가 뜹니다. 입력칸은 부품에 들어 있지 않고 composer 자리에 넣습니다."
          code={{
            web: `<ChatThread
  className="h-full"
  messages={messages}   // { id, side: 'other' | 'me', name?, line, meaning?, time? }[]
  typing={waiting ? '하루' : undefined}
  composer={<Composer onSend={send} />}
/>`,
            swift: `TChatThread(messages: messages, typing: waiting ? "하루" : nil) {
  Composer(onSend: send)
}`,
            kotlin: `TChatThread(
  messages = messages,
  typing = if (waiting) "하루" else null,
  composer = { Composer(onSend = ::send) },
)`,
          }}
        >
          <Demo />
        </Example>
        <Example
          title="ChatComposer 와 함께"
          description="composer 자리에 ChatComposer 를 넣으면 답변 예시 칩 · 자라는 입력칸 · 보내기가 한 줄로 붙습니다. 상대가 입력 중일 때는 disabled 로 잠가 둡니다."
          code={{
            web: `<ChatThread
  messages={messages}
  typing={waiting ? '하루' : undefined}
  composer={<ChatComposer onSend={send} disabled={waiting} suggestions={suggestions} />}
/>`,
            swift: `TChatThread(messages: messages, typing: waiting ? "하루" : nil) {
  TChatComposer(text: $draft, suggestions: suggestions, disabled: waiting, onSend: send)
}`,
            kotlin: `TChatThread(
  messages = messages,
  typing = if (waiting) "하루" else null,
  composer = { TChatComposer(value = draft, onValueChange = { draft = it }, onSend = ::send, suggestions = suggestions, disabled = waiting) },
)`,
          }}
        >
          <WithComposer />
        </Example>
        <Example
          title="일반 채팅 (plain)"
          description="plain 이면 대사를 후리가나로 풀지 않고 글 그대로 보여 주고, 상대 말도 가리지 않습니다. 내 말에는 보냄 상태(보내는 중 · 보냄 · 읽음 · 보내지 못했어요)를, 답장이면 인용을 붙입니다. 날짜가 바뀌는 말에는 divider 로 날짜 구분선을 넣습니다. 보내 보면 세 번째마다 보내지 못한 것으로 바뀌어 「다시 시도」를 눌러 볼 수 있습니다."
          code={{
            web: `<ChatThread
  plain
  label="지민과 대화"
  messages={[
    { id: '1', side: 'other', name: '지민', divider: '11월 27일 목요일', line: '7시 어때?', time: '오전 8:02' },
    { id: '2', side: 'me', line: '좋아', time: '오전 8:05', status: 'failed', onRetry: () => resend('2'),
      quote: { name: '지민', text: '7시 어때?' } },
  ]}
  composer={<ChatComposer lang="ko" label="메시지" onSend={send} />}
/>`,
            swift: `TChatThread(messages: messages, plain: true, label: "지민과 대화") {
  TChatComposer(text: $draft, label: "메시지", lang: .ko, onSend: send)
}
// 한 말: TChatMessage(id: "2", side: .me, line: "좋아", time: "오전 8:05",
//   status: .failed, onRetry: { resend("2") }, quote: .init(name: "지민", text: "7시 어때?"),
//   divider: "11월 27일 목요일")`,
            kotlin: `TChatThread(
  messages = messages,
  plain = true,
  label = "지민과 대화",
  composer = { TChatComposer(value = draft, onValueChange = { draft = it }, label = "메시지", lang = TLang.Ko, onSend = ::send) },
)
// 한 말: TChatMessage(id = "2", side = Me, line = "좋아", time = "오전 8:05",
//   status = TChatStatus.Failed, onRetry = { resend("2") }, quote = TChatQuote("지민", "7시 어때?"),
//   divider = "11월 27일 목요일")`,
          }}
        >
          <PlainDemo />
        </Example>
        <Example
          title="AI 튜터 — 상대 말 글 문단 (otherStyle · showMeIdentity · fitMine · continued)"
          description="상대가 한 명뿐이면 이름과 얼굴은 위 막대에 두고, 대화 안의 상대 말은 otherStyle 을 text 로 두어 말풍선 없이 글 문단으로 보여 줍니다. showMeIdentity={false} 는 내 이름과 얼굴을 숨기고, fitMine 은 내 말풍선을 글 길이만큼 줄입니다(최대 폭은 그대로). 같은 사람이 이어 말하면 그 말에 continued 를 붙여 얼굴과 이름을 한 번만 보여 줍니다."
          code={{
            web: `<ChatThread
  otherStyle="text"
  showMeIdentity={false}
  fitMine
  messages={[
    { id: '1', side: 'other', name: '튜터', line: '{今日|きょう}は…', meaning: '오늘은…' },
    { id: '2', side: 'other', name: '튜터', continued: true, line: '{窓|まど}を…' },
    { id: '3', side: 'me', line: 'はい、いいですよ。' },
  ]}
  composer={<ChatComposer onSend={send} />}
/>`,
            swift: `TChatThread(messages: messages, otherStyle: .text, showMeIdentity: false, fitMine: true) {
  TChatComposer(text: $draft, onSend: send)
}
// 이어 말하기: TChatMessage(id: "2", side: .other, name: "튜터", line: "…", continued: true)`,
            kotlin: `TChatThread(
  messages = messages,
  otherStyle = TChatOtherStyle.Text,
  showMeIdentity = false,
  fitMine = true,
  composer = { TChatComposer(value = draft, onValueChange = { draft = it }, onSend = ::send) },
)
// 이어 말하기: TChatMessage(id = "2", side = Other, name = "튜터", line = "…", continued = true)`,
          }}
        >
          <TutorDemo />
        </Example>
        <Example
          title="앞쪽 대화 불러오기 (onLoadOlder · olderStatus)"
          description="긴 대화는 최근 묶음만 그리고, 위 끝 근처까지 올리면 onLoadOlder 로 앞쪽 묶음을 부릅니다. 받은 말을 messages 앞에 붙이면 보던 자리를 그대로 지키고 「새 메시지 보기」도 띄우지 않습니다. 불러오는 동안은 olderStatus 를 loading, 더 없으면 onLoadOlder 를 빼지 말고 end 로 둡니다. 보내면 잠시 뒤 답변 예시 칩이 생겨 대화 칸이 줄어드는데, 맨 아래를 보고 있었다면 맨 아래에 붙어 있습니다."
          code={{
            web: `<ChatThread
  messages={messages}            // 오래된 것부터
  onLoadOlder={loadOlder}        // 받은 묶음을 messages 앞에 붙인다
  olderStatus={status}           // 'idle' | 'loading' | 'error' | 'end'
  composer={<ChatComposer onSend={send} suggestions={chips} />}
/>`,
            swift: `TChatThread(messages: messages, olderStatus: status, onLoadOlder: loadOlder) {
  TChatComposer(text: $draft, suggestions: chips, onSend: send)
}`,
            kotlin: `TChatThread(
  messages = messages,
  olderStatus = status,           // TLoadMoreStatus.Idle · Loading · Error · End
  onLoadOlder = ::loadOlder,
  composer = { TChatComposer(value = draft, onValueChange = { draft = it }, onSend = ::send, suggestions = chips) },
)`,
          }}
        >
          <OlderDemo />
        </Example>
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
