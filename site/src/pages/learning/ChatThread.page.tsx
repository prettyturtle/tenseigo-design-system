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
