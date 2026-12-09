import { Button } from '@tenseigo/ui/actions/Button';
import { IconButton } from '@tenseigo/ui/actions/IconButton';
import { Skeleton } from '@tenseigo/ui/feedback/Skeleton';
import { TextField } from '@tenseigo/ui/inputs/TextField';
import { ChatComposer } from '@tenseigo/ui/learning/ChatComposer';
import { ChatThread, type ChatMessage } from '@tenseigo/ui/learning/ChatThread';
import contract from '@tenseigo/ui/learning/ChatThread.contract.json';
import { Mic } from 'lucide-react';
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

// 넓은 화면 — 굴림 칸은 상자 폭 그대로, 메시지와 입력 줄만 가운데 칸으로.
// 상대 말도 늘 보인다 — 「글자로 보기」를 누르면 그 말풍선까지 굴러가며 앞쪽 불러오기가 돌아 예제가 들썩인다
const COLUMN_START: ChatMessage[] = (
  [
    ...START,
    { id: 'm4', side: 'me', line: 'サッカーをしたよ。', meaning: '축구를 했어.', time: '오후 4:12' },
    { id: 'm5', side: 'other', name: '하루', avatarText: '春', line: REPLIES[0]!, time: '오후 4:12' },
    { id: 'm6', side: 'me', line: '{試合|しあい}にも{出|で}たよ！', meaning: '시합에도 나갔어!', time: '오후 4:13' },
    { id: 'm7', side: 'other', name: '하루', avatarText: '春', line: REPLIES[1]!, time: '오후 4:13' },
  ] satisfies ChatMessage[]
).map((x) => (x.side === 'other' ? { ...x, revealable: false } : x));

// 앞쪽 대화 — 여섯 개씩 두 묶음 뒤에 끝
const columnOlder = (round: number): ChatMessage[] =>
  Array.from({ length: 6 }, (_, i) => ({
    id: `col-old-${round}-${i}`,
    ...(i % 2 ? { side: 'me' as const } : { side: 'other' as const, name: '하루', avatarText: '春', revealable: false }),
    line: `メッセージ ${round}-${i + 1}`,
  }));

// 답은 받는 대로 같은 말풍선에 이어 붙는다(스트리밍)
const STREAMED = 'すごいね！試合に出られたなんて、本当によかったね。次の試合はいつ？私もお弁当を作って、応援に行きたいな。';

function ColumnDemo() {
  const [messages, setMessages] = useState(COLUMN_START);
  const [typing, setTyping] = useState<string | undefined>();
  const [streaming, setStreaming] = useState(false);
  const [status, setStatus] = useState<'idle' | 'loading' | 'end'>('idle');
  // 스모크 검사 전용 — 숨은 버튼(data-smoke-column-toggle)으로 메시지 칸을 껐다 켠다. 화면에도 화면 읽기에도 나오지 않는다
  const [column, setColumn] = useState(true);
  const round = useRef(2);
  const n = useRef(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = (ms: number, fn: () => void) => timers.current.push(setTimeout(fn, ms));
  const loadOlder = () => {
    setStatus('loading');
    later(1200, () => {
      const r = round.current--;
      setMessages((cur) => [...columnOlder(r), ...cur]);
      setStatus(r === 1 ? 'end' : 'idle');
    });
  };
  const send = (line: string) => {
    const id = `col-${n.current++}`;
    setMessages((cur) => [...cur, { id: `${id}-me`, side: 'me', line, time: '오후 4:14' }]);
    setTyping('하루');
    later(1600, () => {
      setTyping(undefined);
      setStreaming(true);
      setMessages((cur) => [...cur, { id, side: 'other', name: '하루', avatarText: '春', revealable: false, line: '', time: '오후 4:14' }]);
      const steps = Math.ceil(STREAMED.length / 3);
      for (let k = 1; k <= steps; k++) later(60 * k, () => setMessages((cur) => cur.map((x) => (x.id === id ? { ...x, line: STREAMED.slice(0, 3 * k) } : x))));
      later(60 * steps + 60, () => setStreaming(false));
    });
  };
  return (
    <div className="contents" data-smoke-column={streaming ? 'streaming' : 'idle'}>
      <ChatThread
        className="h-120 w-full rounded-lg border border-border bg-bg"
        contentClassName={column ? 'max-w-(--sheet-max-width)' : undefined}
        messages={messages}
        typing={typing}
        onLoadOlder={loadOlder}
        olderStatus={status}
        composer={
          <div className="border-t border-border">
            <ChatComposer className="mx-auto max-w-(--sheet-max-width)" onSend={send} disabled={!!typing || streaming} placeholder="日本語で話してみよう" />
          </div>
        }
      />
      <button type="button" hidden data-smoke-column-toggle onClick={() => setColumn((c) => !c)} />
    </div>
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

// 한국어 설명과 일본어 대사를 한 대화에 — 설명은 글 그대로(plain)이고 그 안의 일본어 낱말만 후리가나, 대사 줄만 plain: false
const MIXED: ChatMessage[] = [
  { id: 'x1', side: 'other', name: '튜터', avatarText: '튜', line: '자기소개에서는 먼저 「{名前|なまえ}」를 말해요. 이름이라는 뜻이에요.\n아래 대사를 듣고 따라 해 보세요.' },
  { id: 'x2', side: 'other', name: '튜터', avatarText: '튜', continued: true, plain: false, line: 'わたしの{名前|なまえ}はミンジです。', pron: '[와타시노 나마에와 민지데스]', meaning: '제 이름은 민지예요.' },
  { id: 'x3', side: 'me', line: '상대 이름을 물을 때는 뭐라고 해요?', plainRuby: false },
];

function MixedDemo() {
  return (
    <div data-smoke-mixed className="w-full max-w-md">
      <ChatThread plain plainRuby label="튜터와 대화" className="h-120 w-full rounded-lg border border-border bg-bg" messages={MIXED} />
    </div>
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
        animateNew
        messages={messages}
        onLoadOlder={loadOlder}
        olderStatus={status}
        composer={<ChatComposer className="border-t border-border" lang="ko" label="메시지" placeholder="메시지를 입력해 주세요" suggestions={chips} onSend={send} />}
      />
    </div>
  );
}

// 새 말 등장 — 보내면 내 말이, 잠시 뒤 상대 말 두 개가 한 번에 붙어 차례로 올라온다
function AnimateDemo() {
  const [messages, setMessages] = useState(START);
  const [typing, setTyping] = useState<string | undefined>();
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const send = (line: string) => {
    setMessages((cur) => [...cur, { id: `me-${cur.length}`, side: 'me', line, time: '오후 4:12' }]);
    setTyping('하루');
    timers.current.push(
      setTimeout(() => {
        setTyping(undefined);
        setMessages((cur) => [
          ...cur,
          { id: `o-${cur.length}`, side: 'other', name: '하루', avatarText: '春', line: REPLIES[cur.length % REPLIES.length]!, time: '오후 4:12' },
          { id: `o-${cur.length + 1}`, side: 'other', name: '하루', avatarText: '春', continued: true, line: '{次|つぎ}は{何|なに}を{話|はな}そうか？', time: '오후 4:12' },
        ]);
      }, 1200),
    );
  };
  return (
    <div className="contents" data-smoke-animate>
      <ChatThread
        animateNew
        className="h-120 w-full max-w-md rounded-lg border border-border bg-bg"
        messages={messages}
        typing={typing}
        composer={<ChatComposer className="border-t border-border" onSend={send} disabled={!!typing} placeholder="日本語で話してみよう" />}
      />
    </div>
  );
}

// 확정 전 말 — 보내는 동안 · 받아 적는 동안 말풍선만 옅게. 실제로는 서버 응답 · 음성 인식 결과에 맞춰 pending 을 뺀다
const DICTATION = ['明日', '明日は', '明日は図書館で', '明日は図書館で勉強します'];

function PendingDemo() {
  const [messages, setMessages] = useState(PLAIN_START);
  const [listening, setListening] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = (ms: number, fn: () => void) => timers.current.push(setTimeout(fn, ms));
  const patch = (id: string, next: Partial<ChatMessage>) => setMessages((cur) => cur.map((m) => (m.id === id ? { ...m, ...next } : m)));
  const deliver = (id: string) => {
    patch(id, { pending: 'sending' });
    later(1200, () => patch(id, { pending: undefined }));
  };
  const send = (line: string) => {
    const id = `me-${Date.now()}`;
    setMessages((cur) => [...cur, { id, side: 'me', line, time: '오전 8:05', pending: 'sending' }]);
    deliver(id);
  };
  // 받아 적기 흉내 — 들은 글이 차례로 늘다가 다 들으면 보낸다
  const dictate = (on: boolean) => {
    setListening(on);
    if (!on) return;
    const id = `me-${Date.now()}`;
    setMessages((cur) => [...cur, { id, side: 'me', line: '…', time: '오전 8:06', pending: 'listening' }]);
    DICTATION.forEach((line, i) => later(500 * (i + 1), () => patch(id, { line })));
    later(500 * (DICTATION.length + 1), () => {
      setListening(false);
      deliver(id);
    });
  };
  return (
    <ChatThread
      plain
      animateNew
      label="지민과 대화"
      className="h-120 w-full max-w-md rounded-lg border border-border bg-bg"
      messages={messages}
      composer={
        <ChatComposer
          className="border-t border-border"
          lang="ko"
          label="메시지"
          placeholder="메시지를 입력해 주세요"
          onSend={send}
          disabled={listening}
          mic={<IconButton label="말하기" icon={Mic} pressed={listening} onPressedChange={dictate} disabled={listening} />}
        />
      }
    />
  );
}

// 줄 표시 자리 — 앱이 고른 말(예: 검색으로 찾은 말)을 부품 안쪽 구조에 기대지 않고 꾸민다
const MARKED: ChatMessage[] = PLAIN_START.map((m) => (m.id === 'p2' ? { ...m, className: 'rounded-md bg-surface-2 p-2', data: { found: '' } } : m));

// 임시 줄 — 튜터가 채점하는 동안 맨 끝에 결과 모양 뼈대를 두고, 그사이 받아 쓴 말이 뼈대 앞에 한 줄씩 붙는다
const GRADING = ['{答|こた}えを{見|み}ているよ。', '「〜てもいい」の{使|つか}い{方|かた}は{合|あ}っているね。', '{助詞|じょし}を{一|ひと}つだけ{直|なお}そう。'];

function TransientDemo() {
  const [messages, setMessages] = useState(TUTOR);
  const [busy, setBusy] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = (ms: number, fn: () => void) => timers.current.push(setTimeout(fn, ms));
  const round = useRef(0);
  const send = (line: string) => {
    // 뼈대 줄의 id 는 채점 한 번 동안 고정한다 — 바꾸면 새로 그려져 등장 움직임이 다시 돈다
    const id = `grading-${++round.current}`;
    setBusy(true);
    setMessages((cur) => [...cur, { id: `me-${cur.length}`, side: 'me', line }, { id, side: 'other', name: '튜터', line: '', transient: true, footer: <Skeleton lines={3} /> }]);
    GRADING.forEach((text, i) =>
      later(700 * (i + 1), () => setMessages((cur) => [...cur.slice(0, -1), { id: `g-${cur.length}`, side: 'other', name: '튜터', continued: i > 0, line: text }, cur.at(-1)!])),
    );
    later(700 * (GRADING.length + 1), () => {
      // 같은 id 의 줄에서 transient 를 빼 그 자리에서 결과로 푼다
      setMessages((cur) => cur.map((m) => (m.id === id ? { id, side: 'other', name: '튜터', continued: true, line: '{窓|まど}を{開|あ}けてもいいですか？ → {窓|まど}を{開|あ}けてもいいですか。', meaning: '물음표 대신 마침표로 끝내면 더 자연스러워요.' } : m)));
      setBusy(false);
    });
  };
  return (
    <div className="contents" data-smoke-transient>
      <ChatThread
        animateNew
        otherStyle="text"
        showMeIdentity={false}
        fitMine
        label="튜터와 대화"
        className="h-120 w-full max-w-md rounded-lg border border-border bg-bg"
        messages={messages}
        composer={<ChatComposer className="border-t border-border" onSend={send} disabled={busy} placeholder="日本語で話してみよう" />}
      />
    </div>
  );
}

function RowMarkDemo() {
  return <ChatThread plain label="지민과 대화" className="h-80 w-full max-w-md rounded-lg border border-border bg-bg" messages={MARKED} />;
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
            swift: `TChatThread(messages: messages, label: "지민과 대화", plain: true) {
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
          title="한국어 설명과 일본어 대사 섞기 (말마다 plain · plainRuby)"
          description="메시지에 plain 을 주면 그 말만 대화의 plain 과 다르게 그립니다. 한국어 설명은 글 그대로 두고, 일본어 대사 줄에만 plain: false 를 주면 그 줄은 후리가나가 붙은 대사가 되고 「글자로 보기」로 가려집니다(가리지 않으려면 revealable: false). plainRuby 를 켜면 글 그대로인 줄 안의 {漢字|かんじ} 만 후리가나로 그리고, 나머지 글과 줄바꿈은 쓴 그대로입니다. 학습자가 직접 친 말처럼 { } 를 글 그대로 보여야 하는 말에는 plainRuby: false 를 줍니다."
          code={{
            web: `<ChatThread
  plain
  plainRuby
  label="튜터와 대화"
  messages={[
    { id: '1', side: 'other', name: '튜터', line: '자기소개에서는 먼저 「{名前|なまえ}」를 말해요. 이름이라는 뜻이에요.\\n아래 대사를 듣고 따라 해 보세요.' },
    { id: '2', side: 'other', name: '튜터', continued: true, plain: false,       // 이 줄만 일본어 대사
      line: 'わたしの{名前|なまえ}はミンジです。', pron: '[와타시노 나마에와 민지데스]', meaning: '제 이름은 민지예요.' },
    { id: '3', side: 'me', line: typed, plainRuby: false },                     // 학습자가 친 글은 { } 그대로
  ]}
/>`,
            swift: `TChatThread(messages: messages, label: "튜터와 대화", plain: true, plainRuby: true)
// 일본어 대사: TChatMessage(id: "2", side: .other, name: "튜터", line: "わたしの{名前|なまえ}はミンジです。",
//   pron: "[와타시노 나마에와 민지데스]", meaning: "제 이름은 민지예요.", continued: true, plain: false)
// 학습자가 친 글: TChatMessage(id: "3", side: .me, line: typed, plainRuby: false)`,
            kotlin: `TChatThread(messages = messages, plain = true, plainRuby = true, label = "튜터와 대화")
// 일본어 대사: TChatMessage(id = "2", side = Other, name = "튜터", line = "わたしの{名前|なまえ}はミンジです。",
//   pron = "[와타시노 나마에와 민지데스]", meaning = "제 이름은 민지예요.", continued = true, plain = false)
// 학습자가 친 글: TChatMessage(id = "3", side = Me, line = typed, plainRuby = false)`,
          }}
        >
          <MixedDemo />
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
          description="긴 대화는 최근 묶음만 그리고, 위 끝 근처까지 올리면 onLoadOlder 로 앞쪽 묶음을 부릅니다. 받은 말을 messages 앞에 붙이면 보던 자리를 그대로 지키고 「새 메시지 보기」도 띄우지 않습니다. 불러오는 동안은 olderStatus 를 loading, 더 없으면 onLoadOlder 를 빼지 말고 end 로 둡니다. 보내면 잠시 뒤 답변 예시 칩이 생겨 대화 칸이 줄어드는데, 맨 아래를 보고 있었다면 맨 아래에 붙어 있습니다. animateNew 와 함께 써도 앞에 붙인 말은 움직이지 않고 보낸 말만 올라옵니다."
          code={{
            web: `<ChatThread
  animateNew                     // 앞에 붙인 말은 움직이지 않는다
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
        <Example
          title="새 말 등장 (animateNew)"
          description="animateNew 를 주면 화면이 뜬 뒤 새로 붙은 말이 아래에서 올라오며 나타납니다. 한 번에 여러 말이 오면 위에서부터 차례로 조금씩 늦게 들어옵니다. 처음 그린 말과 앞쪽 불러오기로 앞에 붙인 말은 움직이지 않고, 동작 줄이기가 켜져 있으면 움직임 없이 옅었다가 나타나기만 합니다. 보내 보면 내 말이, 잠시 뒤 하루의 말 두 개가 차례로 올라옵니다."
          code={{
            web: `<ChatThread
  animateNew
  messages={messages}   // 뒤에 붙인 말만 올라온다
  typing={waiting ? '하루' : undefined}
  composer={<ChatComposer onSend={send} disabled={waiting} />}
/>`,
            swift: `TChatThread(messages: messages, typing: waiting ? "하루" : nil, animateNew: true) {
  TChatComposer(text: $draft, disabled: waiting, onSend: send)
}`,
            kotlin: `TChatThread(
  messages = messages,
  typing = if (waiting) "하루" else null,
  animateNew = true,
  composer = { TChatComposer(value = draft, onValueChange = { draft = it }, onSend = ::send, disabled = waiting) },
)`,
          }}
        >
          <AnimateDemo />
        </Example>
        <Example
          title="보내는 중 · 받아 적는 중 옅게 (pending)"
          description="pending 을 주면 글자 줄 없이 말풍선 바탕과 대사 글자만 옅어지고, 빼면 스르륵 또렷해집니다. 이름 · 후리가나 · 발음 · 뜻은 제 색 그대로이고, 시각 줄도 그대로라 화면이 들썩이지 않습니다. 확정할 때 id 는 바꾸지 마세요 — 바꾸면 새 말로 보아 다시 올라오고 화면 읽기도 다시 읽습니다. 보내는 중은 sending, 음성 입력으로 받아 적는 중은 listening 이고, 화면 읽기에는 「보내는 중」 · 「듣는 중」을 숨은 글자로 읽어 줍니다. 받아 적는 동안은 글이 늘 때마다 다시 읽지 않고, 확정은 조용히 지나갑니다(보내지 못했으면 status 를 failed 로). 「보내는 중」 글자 줄이 필요하면 지금처럼 status 를 씁니다. 마이크를 누르면 받아 적는 말이 늘다가 보내집니다."
          code={{
            web: `<ChatThread
  plain
  animateNew
  messages={[
    ...messages,
    { id: '9', side: 'me', line: draftHeard, pending: 'listening' },          // 받아 적는 중
    { id: '8', side: 'me', line: '곧 갈게', time: '오전 8:05', pending: 'sending' }, // 보내는 중 — 받으면 pending 을 뺀다
  ]}
/>`,
            swift: `TChatThread(messages: messages, plain: true, animateNew: true)
// 한 말: TChatMessage(id: "8", side: .me, line: "곧 갈게", time: "오전 8:05", pending: .sending)
//       TChatMessage(id: "9", side: .me, line: heard, pending: .listening)`,
            kotlin: `TChatThread(messages = messages, plain = true, animateNew = true)
// 한 말: TChatMessage(id = "8", side = Me, line = "곧 갈게", time = "오전 8:05", pending = TChatPending.Sending)
//       TChatMessage(id = "9", side = Me, line = heard, pending = TChatPending.Listening)`,
          }}
        >
          <PendingDemo />
        </Example>
        <Example
          title="줄 표시 자리 (className · data)"
          description="메시지의 className 과 data 는 말 한 줄 요소에 그대로 붙습니다. 검색으로 찾은 말을 칠하거나, 앱의 검사 · 분석이 줄을 찾을 표시를 달 때 씁니다. 부품 안쪽 구조(말풍선 요소 · 정렬 클래스)를 고르는 선택자는 부품이 바뀌면 깨지니 이 자리를 씁니다. role · aria 는 열려 있지 않습니다."
          code={{
            web: `{
  id: '2', side: 'me', line: '7시 어때?',
  className: 'rounded-md bg-surface-2 p-2',  // 줄 요소에 붙는 class
  data: { found: '' },                        // → data-found=""
}`,
            swift: `// className · data 는 웹 전용 — 네이티브는 행을 꾸미는 자리
TChatThread(messages: messages, plain: true, rowModifier: { message, row in
  // 줄 높이를 바꾸지 않게 바탕만 바깥으로 넓힌다(높이를 바꾸는 꾸밈은 처음 그릴 때부터 줄 것)
  row.background {
    RoundedRectangle(cornerRadius: TenseigoRadius.md).fill(message.id == foundID ? ts.colors.surface2 : .clear).padding(-TenseigoSpace.s2)
  }
})`,
            kotlin: `// className · data 는 웹 전용 — 네이티브는 행을 꾸미는 자리
val found = Tenseigo.colors.surface2
TChatThread(
  messages = messages,
  plain = true,
  rowModifier = { message ->
    // 줄 높이를 바꾸지 않게 바탕만 바깥으로 넓혀 그린다(높이를 바꾸는 꾸밈은 처음 그릴 때부터 줄 것)
    Modifier.drawBehind {
      if (message.id == foundId) {
        val out = TenseigoSpace.s2.toPx()
        drawRoundRect(found, Offset(-out, -out), Size(size.width + out * 2, size.height + out * 2), CornerRadius(TenseigoRadius.md.toPx()))
      }
    }
  },
)`,
          }}
        >
          <RowMarkDemo />
        </Example>
        <Example
          title="임시 줄 (transient)"
          description="오래 걸리는 일(채점 · 수업 준비)을 하는 동안 맨 끝에 결과 모양의 뼈대 줄을 두려면 그 줄에 transient 를 붙입니다. 임시 줄은 새 말을 가리는 기준점이 아니라서, 뼈대가 떠 있는 동안 그 앞에 붙는 말도 아래에서 올라옵니다. 뼈대 줄의 id 는 그 일 하나 동안 고정하세요 — 바꾸면 새로 그려져 등장 움직임이 다시 돕니다. 끝나면 같은 id 의 줄에서 transient 를 빼 그 자리에서 결과로 풀거나, 뼈대를 빼고 결과를 새 줄로 붙입니다. 위로 올려 읽는 중이면 뼈대 앞에 말이 붙을 때와 결과가 올 때 「새 메시지 보기」가 뜨고, 뼈대가 생기거나 사라지기만 할 때는 뜨지 않습니다. 임시 줄만 있는 대화는 빈 대화로 봅니다 — 지난 대화를 받아 오는 동안 뼈대를 띄우면 animateNew 는 받은 뒤에 켭니다. 화면 읽기: 웹은 임시 줄을 바쁨(aria-busy)으로 두었다가 풀리면 읽고, iOS · Android 는 뼈대 행을 숨깁니다. 기다린다는 사실을 알려야 하면 typing 이나 앱의 상태 글로 따로 알립니다. 말풍선 모드(otherStyle='bubble')에서는 뼈대 줄에도 이름이 붙으니 revealable: false 를 주고, 그 이름이 읽혀도 되는지는 앱이 정합니다. 보내 보면 뼈대 앞에 튜터의 말이 한 줄씩 올라오고, 끝나면 뼈대가 그 자리에서 결과로 풀립니다."
          code={{
            web: `<ChatThread
  animateNew
  otherStyle="text"
  messages={[
    ...messages,                       // 받아 쓴 말은 뼈대 앞에 붙인다
    job.result
      ? { id: job.id, side: 'other', name: '튜터', line: job.result }   // 같은 id 로 그 자리에서 풀기
      : { id: job.id, side: 'other', name: '튜터', line: '', transient: true, footer: <Skeleton lines={3} /> },
  ]}
/>`,
            swift: `TChatThread(messages: messages + [
  // 기다리는 동안 맨 끝 뼈대 줄 — 받아 쓴 말은 그 앞(messages)에 붙인다
  TChatMessage(id: job.id, side: .other, name: "튜터", line: "", transient: true, footer: AnyView(TSkeleton(lines: 3))),
], otherStyle: .text, animateNew: true)
// 끝나면 같은 id 로 transient 없이 결과를 넣는다 — TChatMessage(id: job.id, side: .other, name: "튜터", line: result)`,
            kotlin: `TChatThread(messages = messages + jobRow, otherStyle = TChatOtherStyle.Text, animateNew = true)
// 뼈대 줄: TChatMessage(id = job.id, side = Other, name = "튜터", line = "", transient = true,
//   footer = { TSkeleton(lines = 3) }) — 끝나면 같은 id 로 transient 없이 결과를 넣는다`,
          }}
        >
          <TransientDemo />
        </Example>
        <Example
          title="넓은 화면에서 가운데 칸 (contentClassName)"
          description="넓은 화면에서 메시지만 가운데 칸에 모으려면 ChatThread 를 좁히지 말고 contentClassName 에 토큰 폭을 줍니다. className 으로 ChatThread 를 좁히면 스크롤 막대가 칸 옆으로 들어오고, 양옆 여백에서는 휠로 스크롤되지 않습니다. contentClassName 은 앞쪽 불러오기 · 말 · 입력 중을 감싸는 칸에 붙고, 스크롤은 상자 폭 그대로라 막대는 오른쪽 끝에 있고 양옆 여백에서도 굴러갑니다. 「새 메시지 보기」는 칸 가운데에 뜹니다. 입력 줄은 부품 밖이라 composer 안에서 가운데를 맞춥니다. contentClassName 에는 폭(max-w-*)만 주고, 처음부터 같은 값을 줍니다 — 최대 폭은 좁은 화면에서 아무 일도 하지 않으니 화면 폭에 따라 넣었다 뺄 필요가 없습니다. 주지 않으면 지금 모양 그대로입니다. 보내 보면 하루가 입력 중이었다가 답을 이어 쓰고, 위로 올리면 앞쪽 대화를 불러옵니다."
          code={{
            web: `<ChatThread
  className="h-full"                            // 상자(스크롤)는 화면 폭 그대로
  contentClassName="max-w-(--sheet-max-width)"  // 메시지만 가운데 칸으로 (토큰 폭)
  messages={messages}
  composer={
    <div className="border-t border-border">
      <ChatComposer className="mx-auto max-w-(--sheet-max-width)" onSend={send} />
    </div>
  }
/>`,
            swift: `// 같은 일: ScrollView 는 화면 폭 그대로, 안쪽 말 묶음만 폭을 제한해 가운데로
// 안 주면 sheet.maxWidth — SwiftUI 는 처음부터 이 폭의 가운데 열로 그려 왔다
TChatThread(messages: messages, contentMaxWidth: TenseigoComponent.Sheet.maxWidth) {
  TChatComposer(text: $draft, onSend: send)
    .frame(maxWidth: TenseigoComponent.Sheet.maxWidth)
}
// 부품 안: ScrollView { VStack { … }.frame(maxWidth: contentMaxWidth).frame(maxWidth: .infinity) }`,
            kotlin: `// 같은 일: LazyColumn 은 화면 폭 그대로, 아이템만 폭을 제한해 가운데로
// sheetMaxWidth 는 앱이 둔 sheet.maxWidth 값 — Compose 토큰 내보내기에는 아직 부품 토큰이 없다
TChatThread(
  messages = messages,
  contentMaxWidth = sheetMaxWidth,
  composer = {
    TChatComposer(
      value = draft, onValueChange = { draft = it }, onSend = ::send,
      modifier = Modifier.fillMaxWidth().wrapContentWidth(Alignment.CenterHorizontally).widthIn(max = sheetMaxWidth),
    )
  },
)
// 부품 안: LazyColumn(Modifier.fillMaxSize(), horizontalAlignment = CenterHorizontally) { items(…) { Row(Modifier.widthIn(max = contentMaxWidth).fillMaxWidth()) } }`,
          }}
        >
          <ColumnDemo />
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
