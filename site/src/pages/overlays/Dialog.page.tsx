import { Button } from '@tenseigo/ui/actions/Button';
import { Countdown } from '@tenseigo/ui/data-display/Countdown';
import { TextField } from '@tenseigo/ui/inputs/TextField';
import { Dialog, DIALOG_VARIANTS, type DialogAction, type DialogVariant } from '@tenseigo/ui/overlays/Dialog';
import contract from '@tenseigo/ui/overlays/Dialog.contract.json';
import { useState } from 'react';
import { CodeTabs, ContractPanel, Example, PageHeader, PropsTable, Section, type ExampleCode, type PageMeta } from '../../kit';
import { toTabs } from '../../kit/CodeTabs.tsx';

export const meta: PageMeta = {
  title: 'Dialog',
  category: 'overlays',
  order: 1,
  description: '화면 가운데 확인 창. 알림 · 확인 · 위험 · 세로 버튼 · 입력 · 축하 여섯 변형이 같은 열기·닫기를 씁니다. Esc 로 닫히고, 포커스를 가두며, 닫히면 연 버튼으로 돌아갑니다.',
  status: 'stable',
};

const NAMES: Record<DialogVariant, string> = { alert: '알림', confirm: '확인', danger: '위험', stacked: '세로 버튼', input: '입력', celebration: '축하' };
const HOW: Record<string, string> = { outside: '바깥을 눌러 닫음', escape: 'Esc로 닫음' };

const SPEC: Record<DialogVariant, { what: string; title: string; description: string; actions?: DialogAction[] }> = {
  alert: { what: '확인 1개. 알려 주기만 할 때', title: '오늘 학습을 마쳤어요', description: '3장면, 24문제를 풀었어요. 내일 아침 8시에 다음 장면이 열려요.' },
  confirm: {
    what: '취소 · 확인. 고르게 할 때',
    title: '오늘 수업을 여기서 멈출까요?',
    description: '지금까지 푼 3문제는 저장돼요. 다이치 선배는 내일 체육관에서 다시 기다릴 거예요.',
    actions: [
      { value: 'stop', label: '멈추기', role: 'confirm' },
      { value: 'keep', label: '계속하기', role: 'cancel' },
    ],
  },
  danger: {
    what: '취소 · 위험(빨강). 처음 포커스는 취소',
    title: '기록을 지울까요?',
    description: '1학기 일기 12편과 통지표가 모두 사라져요. 지운 기록은 되돌릴 수 없어요.',
    actions: [
      { value: 'cancel', label: '취소', role: 'cancel' },
      { value: 'delete', label: '지우기', role: 'destructive' },
    ],
  },
  stacked: {
    what: '선택지 셋을 세로로, 취소는 맨 아래',
    title: '쓰던 일기를 저장할까요?',
    description: '나가기 전에 어떻게 할지 선택해 주세요.',
    actions: [
      { value: 'cancel', label: '취소', role: 'cancel' },
      { value: 'save', label: '저장하고 나가기', role: 'confirm' },
      { value: 'discard', label: '저장 안 하고 나가기' },
    ],
  },
  input: { what: '입력칸 + 취소 · 저장', title: '닉네임 바꾸기', description: '친구와 선생님이 부를 이름이에요.' },
  celebration: {
    what: '위쪽에 그림을 크게 + 버튼 1~2개. 조각은 한 번만',
    title: '하나마루! 1학기를 마쳤어요',
    description: '통지표에 「たいへんよい」가 세 개. 다이치 선배와의 인연도 한 칸 올랐어요.',
    actions: [
      { value: 'report', label: '통지표 보기' },
      { value: 'next', label: '계속', role: 'confirm' },
    ],
  },
};

const ORDER: DialogVariant[] = ['alert', 'confirm', 'danger', 'stacked', 'input', 'celebration'];

/** 2–10자 · 한글, 일본어, 영문 */
const checkNick = (v: string) => {
  const n = [...v.trim()].length;
  if (n < 2) return '2자 이상 써 주세요';
  if (n > 10) return '10자까지 쓸 수 있어요';
  if (/[^\p{L}\p{N} ]/u.test(v)) return '기호는 쓸 수 없어요';
  return '';
};

function VariantsDemo() {
  const [open, setOpen] = useState<DialogVariant | null>(null);
  const [result, setResult] = useState('열어 보고 닫아 보세요. 어떻게 닫혔는지 여기에 남아요.');
  const [nick, setNick] = useState('유나');
  const [draft, setDraft] = useState('유나');
  const [error, setError] = useState('');

  const show = (v: DialogVariant) => {
    if (v === 'input') {
      setDraft(nick);
      setError('');
    }
    setOpen(v);
  };
  const close = (v: DialogVariant, reason: string, extra = '') => {
    const label = HOW[reason] ?? SPEC[v].actions?.find((a) => a.value === reason)?.label ?? (reason === 'confirm' ? '확인' : reason === 'cancel' ? '취소' : reason);
    setResult(`${NAMES[v]} 창 — ${label}${extra}`);
    setOpen(null);
  };

  return (
    <div className="grid w-full gap-4">
      <div className="grid w-full gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {ORDER.map((v) => (
          <div key={v} className="flex flex-col items-start gap-1 rounded-lg border border-border bg-bg p-4">
            <p className="text-label">{NAMES[v]}</p>
            <p className="text-caption text-text-muted">{SPEC[v].what}</p>
            <p className="text-caption text-text-subtle">바깥 눌러 닫기 {DIALOG_VARIANTS[v].closeOnOutside ? '○' : '✕'}</p>
            <Button variant="secondary" size="sm" className="mt-2" aria-label={`${NAMES[v]} 다이얼로그 열기`} onClick={() => show(v)}>
              열기
            </Button>
          </div>
        ))}
      </div>
      <p aria-live="polite" className="text-caption text-text-muted">
        {result}
      </p>

      {ORDER.filter((v) => v !== 'input').map((v) => (
        <Dialog key={v} open={open === v} variant={v} title={SPEC[v].title} description={SPEC[v].description} actions={SPEC[v].actions} onRequestClose={(r) => close(v, r)} />
      ))}
      <Dialog
        open={open === 'input'}
        variant="input"
        title={SPEC.input.title}
        description={SPEC.input.description}
        onRequestClose={(r) => close('input', r)}
        onSubmit={() => {
          const msg = checkNick(draft);
          setError(msg);
          if (msg) return;
          setNick(draft.trim());
          close('input', 'confirm', ` · 닉네임 「${draft.trim()}」`);
        }}
      >
        <TextField
          label="닉네임"
          value={draft}
          onValueChange={(v) => {
            setDraft(v);
            if (error) setError('');
          }}
          onSettle={(v) => setError([...v.trim()].length > 10 ? checkNick(v) : '')}
          clearable
          showCount
          countLimit={10}
          status={error ? 'error' : 'default'}
          help={error || '2–10자 · 한글, 일본어, 영문'}
        />
      </Dialog>
    </div>
  );
}

/** 「변형별 코드」 — 위 「여섯 변형」에서 열어 본 창을 만드는 코드 */
const VARIANT_CODE: { title: string; note: string; code: ExampleCode }[] = [
  {
    title: '위험',
    note: '처음 포커스는 취소. 바깥을 눌러도 닫히지 않습니다.',
    code: {
      web: `<Dialog
  variant="danger"
  open={open}
  title="기록을 지울까요?"
  description="지운 기록은 되돌릴 수 없어요."
  actions={[
    { value: 'cancel', label: '취소', role: 'cancel' },
    { value: 'delete', label: '지우기', role: 'destructive' },
  ]}
  onRequestClose={(r) => {
    if (r === 'delete') removeAll();
    setOpen(false);
  }}
/>`,
      swift: `.tDialog(
  isPresented: $open,
  variant: .danger,
  title: "기록을 지울까요?",
  description: "지운 기록은 되돌릴 수 없어요.",
  actions: [
    TDialogAction(value: "cancel", label: "취소", role: .cancel),
    TDialogAction(value: "delete", label: "지우기", role: .destructive),
  ],
  onRequestClose: { r in
    if r == "delete" { removeAll() }
    open = false
  }
)`,
      kotlin: `TDialog(
  variant = TDialogVariant.Danger,
  open = open,
  title = "기록을 지울까요?",
  description = "지운 기록은 되돌릴 수 없어요.",
  actions = listOf(
    TDialogAction(value = "cancel", label = "취소", role = TDialogActionRole.Cancel),
    TDialogAction(value = "delete", label = "지우기", role = TDialogActionRole.Destructive),
  ),
  onRequestClose = { r ->
    if (r == "delete") removeAll()
    open = false
  },
)`,
    },
  },
  {
    title: '세로 버튼',
    note: '넘긴 순서와 상관없이 취소가 맨 아래에 놓입니다.',
    code: {
      web: `<Dialog
  variant="stacked"
  …
  actions={[
    { value: 'save', label: '저장하고 나가기', role: 'confirm' },
    { value: 'discard', label: '저장 안 하고 나가기' },
    { value: 'cancel', label: '취소', role: 'cancel' },
  ]}
/>`,
      swift: `// snippet: partial
.tDialog(
  isPresented: $open,
  variant: .stacked,
  …,
  actions: [
    TDialogAction(value: "save", label: "저장하고 나가기", role: .confirm),
    TDialogAction(value: "discard", label: "저장 안 하고 나가기"),
    TDialogAction(value: "cancel", label: "취소", role: .cancel),
  ]
)`,
      kotlin: `TDialog(
  variant = TDialogVariant.Stacked,
  …,
  actions = listOf(
    TDialogAction(value = "save", label = "저장하고 나가기", role = TDialogActionRole.Confirm),
    TDialogAction(value = "discard", label = "저장 안 하고 나가기"),
    TDialogAction(value = "cancel", label = "취소", role = TDialogActionRole.Cancel),
  ),
)`,
    },
  },
  {
    title: '입력',
    note: '확인·Enter 는 onSubmit 으로 옵니다 (입력기 변환 중 Enter 는 제출이 아님). 검사는 부모가 합니다. 앱도 같아서 첫 입력칸에 처음 포커스가 가고 Return 이 저장을 누릅니다.',
    code: {
      web: `<Dialog
  variant="input"
  open={open}
  title="닉네임 바꾸기"
  onSubmit={save}
  onRequestClose={() => setOpen(false)}
>
  <TextField
    label="닉네임"
    value={draft}
    onValueChange={setDraft}
    status={error ? 'error' : 'default'}
    help={error}
  />
</Dialog>`,
      swift: `.tDialog(
  isPresented: $open,
  variant: .input,
  title: "닉네임 바꾸기",
  onSubmit: { save() },
  onRequestClose: { _ in open = false }
) {
  TTextField(
    "닉네임",
    value: $draft,
    help: error,
    status: error == nil ? .default : .error
  )
}`,
      kotlin: `TDialog(
  variant = TDialogVariant.Input,
  open = open,
  title = "닉네임 바꾸기",
  onSubmit = { save() },
  onRequestClose = { open = false },
  content = {
    TTextField(
      label = "닉네임",
      value = draft,
      onValueChange = { draft = it },
      status = if (error != null) TTextFieldStatus.Error else TTextFieldStatus.Default,
      help = error,
    )
  },
)`,
    },
  },
  {
    title: '축하',
    note: '기본 그림은 하나마루와 계절 조각 한 번입니다. art 로 캐릭터 그림을 넣을 수 있습니다.',
    code: {
      web: `<Dialog
  variant="celebration"
  open={open}
  title="하나마루! 1학기를 마쳤어요"
  actions={[
    { value: 'report', label: '통지표 보기' },
    { value: 'next', label: '계속', role: 'confirm' },
  ]}
  …
/>`,
      swift: `// snippet: partial
.tDialog(
  isPresented: $open,
  variant: .celebration,
  title: "하나마루! 1학기를 마쳤어요",
  actions: [
    TDialogAction(value: "report", label: "통지표 보기"),
    TDialogAction(value: "next", label: "계속", role: .confirm),
  ],
  …
)`,
      kotlin: `TDialog(
  variant = TDialogVariant.Celebration,
  open = open,
  title = "하나마루! 1학기를 마쳤어요",
  actions = listOf(
    TDialogAction(value = "report", label = "통지표 보기"),
    TDialogAction(value = "next", label = "계속", role = TDialogActionRole.Confirm),
  ),
  …
)`,
    },
  },
];

function ConfirmDemo() {
  const [open, setOpen] = useState(false);
  const [last, setLast] = useState('—');
  return (
    <div className="flex flex-col items-center gap-3">
      <Button onClick={() => setOpen(true)}>수업 그만두기</Button>
      <p aria-live="polite" className="text-caption text-text-muted">
        마지막 결과: {last}
      </p>
      <Dialog
        open={open}
        title="오늘 수업을 여기서 멈출까요?"
        description="지금까지 푼 3문제는 저장돼요."
        actions={[
          { value: 'keep', label: '계속하기', role: 'cancel' },
          { value: 'stop', label: '멈추기', role: 'confirm' },
        ]}
        onRequestClose={(reason) => {
          setLast(reason);
          setOpen(false);
        }}
      />
    </div>
  );
}

/** 공지 창 — 「오늘 하루 보지 않기」는 그날 자정(한국 시간)까지 쿠키를 남긴다. 예제는 쿠키 대신 상태만 바꾼다 */
function NoticeDemo() {
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  return (
    <div className="flex flex-col items-center gap-3">
      <Button variant="secondary" disabled={hidden} onClick={() => setOpen(true)}>
        첫 화면 열기
      </Button>
      <p aria-live="polite" className="text-caption text-text-muted">
        {hidden ? '오늘은 이 공지가 다시 뜨지 않아요.' : '첫 화면을 열면 공지가 떠요.'}
      </p>
      {hidden && (
        <Button size="sm" variant="ghost" onClick={() => setHidden(false)}>
          예제 처음으로
        </Button>
      )}
      <Dialog
        open={open}
        title="겨울 장면이 열렸어요"
        description="12월 한 달 동안 눈 오는 날의 장면 3개를 배울 수 있어요."
        actions={[
          { value: 'today', label: '오늘 하루 보지 않기' },
          { value: 'close', label: '닫기', role: 'confirm' },
        ]}
        onRequestClose={(reason) => {
          if (reason === 'today') setHidden(true);
          setOpen(false);
        }}
      />
    </div>
  );
}

/** 자동 로그아웃 경고 — 남은 시간이 0 이 되면 로그아웃한다. 예제는 30초 */
function SessionTimeoutDemo() {
  const [deadline, setDeadline] = useState<number | null>(null);
  const [result, setResult] = useState('');
  const close = (r: string) => {
    setDeadline(null);
    setResult(r);
  };
  return (
    <div className="flex flex-col items-center gap-3">
      <Button
        variant="secondary"
        onClick={() => {
          setResult('');
          setDeadline(Date.now() + 30_000);
        }}
      >
        경고 띄워 보기
      </Button>
      <p aria-live="polite" className="text-caption text-text-muted">
        {result || '오래 쓰지 않으면 로그아웃 30초 전에 창이 떠요.'}
      </p>
      <Dialog
        open={deadline !== null}
        title="곧 자동으로 로그아웃돼요"
        description={
          <>
            {deadline !== null && <Countdown target={deadline} label="로그아웃까지 남은 시간" onComplete={() => close('로그아웃했어요. 다시 로그인해 주세요.')} className="font-semibold text-text" />} 뒤에
            로그아웃돼요. 계속 쓰려면 「로그인 유지」를 눌러 주세요.
          </>
        }
        actions={[
          { value: 'logout', label: '로그아웃', role: 'cancel' },
          { value: 'stay', label: '로그인 유지', role: 'confirm' },
        ]}
        onRequestClose={(reason) => close(reason === 'logout' ? '로그아웃했어요.' : '로그인을 유지했어요.')}
      />
    </div>
  );
}

export default function DialogPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { Dialog } from '@tenseigo/ui/overlays/Dialog';" />

      <Section title="예제">
        <Example
          description="열림은 부모 상태입니다. 창은 닫아 달라는 요청(onRequestClose)만 보내고, 부모가 open 을 false 로 바꿔 닫습니다. 요청에는 누른 버튼의 value, 'outside', 'escape' 가 실려 옵니다."
          code={{
            web: `const [open, setOpen] = useState(false);

<Button onClick={() => setOpen(true)}>수업 그만두기</Button>
<Dialog
  open={open}
  title="오늘 수업을 여기서 멈출까요?"
  description="지금까지 푼 3문제는 저장돼요."
  actions={[
    { value: 'keep', label: '계속하기', role: 'cancel' },
    { value: 'stop', label: '멈추기', role: 'confirm' },
  ]}
  onRequestClose={(reason) => setOpen(false)}
/>`,
            swift: `@State private var open = false

TButton("수업 그만두기") { open = true }
  .tDialog(
    isPresented: $open,
    title: "오늘 수업을 여기서 멈출까요?",
    description: "지금까지 푼 3문제는 저장돼요.",
    actions: [
      TDialogAction(value: "keep", label: "계속하기", role: .cancel),
      TDialogAction(value: "stop", label: "멈추기", role: .confirm),
    ],
    onRequestClose: { reason in open = false }
  )`,
            kotlin: `var open by remember { mutableStateOf(false) }

TButton(text = "수업 그만두기", onPress = { open = true })
TDialog(
  open = open,
  title = "오늘 수업을 여기서 멈출까요?",
  description = "지금까지 푼 3문제는 저장돼요.",
  actions = listOf(
    TDialogAction(value = "keep", label = "계속하기", role = TDialogActionRole.Cancel),
    TDialogAction(value = "stop", label = "멈추기", role = TDialogActionRole.Confirm),
  ),
  onRequestClose = { reason -> open = false },
)`,
          }}
        >
          <ConfirmDemo />
        </Example>
      </Section>

      <Section title="만들어 쓰는 예">
        <Example
          title="「오늘 하루 보지 않기」 공지"
          description="첫 화면에 뜨는 공지 창입니다. 「오늘 하루 보지 않기」를 누르면 그날 자정(한국 시간)까지 남는 쿠키를 저장하고, 서버가 그 쿠키를 읽어 처음부터 창을 열지 않습니다 — 화면이 뜬 뒤에 닫으면 깜빡이고, 서버와 첫 화면이 달라집니다."
          code={{
            web: `// 서버: 쿠키가 있으면 처음부터 닫힌 채로 그린다
const [open, setOpen] = useState(!hiddenToday);

<Dialog
  open={open}
  title="겨울 장면이 열렸어요"
  description="12월 한 달 동안 눈 오는 날의 장면 3개를 배울 수 있어요."
  actions={[
    { value: 'today', label: '오늘 하루 보지 않기' },
    { value: 'close', label: '닫기', role: 'confirm' },
  ]}
  onRequestClose={(reason) => {
    if (reason === 'today') document.cookie = \`notice-winter=hidden; path=/; expires=\${endOfTodayKst().toUTCString()}\`;
    setOpen(false);
  }}
/>`,
            swift: `// 앱은 쿠키 대신 UserDefaults 에 「숨긴 날짜(한국 시간 yyyy-MM-dd)」를 남긴다
.tDialog(isPresented: $open, title: "겨울 장면이 열렸어요", description: "12월 한 달 동안 눈 오는 날의 장면 3개를 배울 수 있어요.",
  actions: [TDialogAction(value: "today", label: "오늘 하루 보지 않기"), TDialogAction(value: "close", label: "닫기", role: .confirm)],
  onRequestClose: { reason in
    if reason == "today" { hiddenDay = todayKst() }
    open = false
  })`,
            kotlin: `// 앱은 쿠키 대신 DataStore 에 「숨긴 날짜(한국 시간 yyyy-MM-dd)」를 남긴다
TDialog(open = open, title = "겨울 장면이 열렸어요", description = "12월 한 달 동안 눈 오는 날의 장면 3개를 배울 수 있어요.",
  actions = listOf(TDialogAction(value = "today", label = "오늘 하루 보지 않기"), TDialogAction(value = "close", label = "닫기", role = TDialogActionRole.Confirm)),
  onRequestClose = { reason -> if (reason == "today") hiddenDay = todayKst(); open = false })`,
          }}
        >
          <NoticeDemo />
        </Example>
        <Example
          title="자동 로그아웃 경고"
          description="오래 쓰지 않으면 로그아웃 직전에 창을 띄우고 남은 시간을 Countdown 으로 보여 줍니다. 처음 포커스는 「로그인 유지」이고, 0 이 되면 onComplete 에서 로그아웃합니다. Countdown 은 매초 읽어 주지 않으므로 창 제목이 무엇이 일어나는지 말해 줍니다."
          code={{
            web: `<Dialog
  open={warning}
  title="곧 자동으로 로그아웃돼요"
  description={
    <>
      <Countdown target={deadline} label="로그아웃까지 남은 시간" onComplete={logout} /> 뒤에 로그아웃돼요.
      계속 쓰려면 「로그인 유지」를 눌러 주세요.
    </>
  }
  actions={[
    { value: 'logout', label: '로그아웃', role: 'cancel' },
    { value: 'stay', label: '로그인 유지', role: 'confirm' },
  ]}
  onRequestClose={(reason) => (reason === 'logout' ? logout() : extendSession())}
/>`,
            swift: `.tDialog(isPresented: $warning, title: "곧 자동으로 로그아웃돼요",
  actions: [TDialogAction(value: "logout", label: "로그아웃", role: .cancel), TDialogAction(value: "stay", label: "로그인 유지", role: .confirm)],
  onRequestClose: { reason in reason == "logout" ? logout() : extendSession() }) {
  HStack { TCountdown(target: deadline, label: "로그아웃까지 남은 시간", onComplete: logout); Text("뒤에 로그아웃돼요.") }
}`,
            kotlin: `TDialog(open = warning, title = "곧 자동으로 로그아웃돼요",
  description = { TCountdown(target = deadline, label = "로그아웃까지 남은 시간", onComplete = ::logout); Text(" 뒤에 로그아웃돼요.") },
  actions = listOf(TDialogAction(value = "logout", label = "로그아웃", role = TDialogActionRole.Cancel), TDialogAction(value = "stay", label = "로그인 유지", role = TDialogActionRole.Confirm)),
  onRequestClose = { reason -> if (reason == "logout") logout() else extendSession() })`,
          }}
        >
          <SessionTimeoutDemo />
        </Example>
      </Section>

      <Section
        title="여섯 변형"
        description="DESIGN.md 의 표 그대로입니다. 버튼 순서는 세 플랫폼 모두 취소 왼쪽 · 확인 오른쪽이고, 세로로 쌓을 때는 취소가 맨 아래입니다. 바깥을 눌러도 닫히지 않는 창은 살짝 튀어서 닫히지 않는다는 걸 알려 줍니다."
      >
        <VariantsDemo />
      </Section>

      <Section
        title="변형별 코드"
        description="위 「여섯 변형」에서 열어 본 창의 코드입니다. 버튼 역할(role)은 cancel · confirm · destructive 이고, 역할이 없으면 보조 버튼입니다."
      >
        {VARIANT_CODE.map((v) => (
          <div key={v.title} className="mt-6 first:mt-0">
            <h3 className="text-[15px] leading-[22px] font-semibold">{v.title}</h3>
            <p className="mt-0.5 mb-2 text-[14px] leading-[22px] text-text-muted">{v.note}</p>
            <CodeTabs label={`${v.title} 코드 언어`} items={toTabs(v.code)} />
          </div>
        ))}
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
