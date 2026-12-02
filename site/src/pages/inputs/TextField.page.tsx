import { DatePicker } from '@tenseigo/ui/inputs/DatePicker';
import { Select } from '@tenseigo/ui/inputs/Select';
import { TextField, type AnswerResult, type FieldStatus } from '@tenseigo/ui/inputs/TextField';
import contract from '@tenseigo/ui/inputs/TextField.contract.json';
import { Search, User } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';
import { TextFieldRecipes } from './TextFieldRecipes.tsx';

export const meta: PageMeta = {
  title: 'TextField',
  category: 'inputs',
  order: 1,
  description: '글자 입력칸. 9가지 변형과 7가지 상태, 앱 48 · 사이트 48 · 백오피스 36. 입력기(IME) 변환 중에는 검사도 제출도 하지 않습니다.',
  status: 'stable',
};

const len = (v: string) => Array.from(v).length;
const STAGES = [
  { value: 'e6', prefix: '小6', label: '초등 6학년' },
  { value: 'm1', prefix: '中1', label: '중학 1학년' },
  { value: 'm2', prefix: '中2', label: '중학 2학년' },
  { value: 'm3', prefix: '中3', label: '중학 3학년' },
  { value: 'h1', prefix: '高1', label: '고등 1학년' },
];

/** 상태(status · help)를 부모가 가지는 예제 칸 — 계약대로 상태는 속성으로만 바뀐다 */
function useFieldState(initialHelp: ReactNode) {
  const [status, setStatus] = useState<FieldStatus>('default');
  const [help, setHelp] = useState<ReactNode>(initialHelp);
  const set = (s: FieldStatus, h: ReactNode = initialHelp) => {
    setStatus(s);
    setHelp(h);
  };
  return { status, help, set };
}

function MaskDemo() {
  const [biz, setBiz] = useState('');
  return <TextField label="사업자 번호" mask={[3, 2, 5]} value={biz} onValueChange={setBiz} placeholder="123-45-67890" help={biz ? `값: ${biz}` : '숫자만 쳐도 하이픈이 붙어요'} />;
}

function MoneyDemo() {
  const [amount, setAmount] = useState('');
  return <TextField label="보낼 금액" mask="thousands" unit="원" value={amount} onValueChange={setAmount} placeholder="0" help={amount ? `값: ${amount}` : '숫자만 쳐요'} />;
}

/** 이메일에서 Enter 를 누르면 비밀번호 칸으로 — 앱의 submitLabel(.next) 예제와 같은 흐름 */
function NextFieldDemo() {
  const password = useRef<HTMLInputElement | HTMLTextAreaElement>(null);
  return (
    <div className="flex flex-col gap-2">
      <TextField label="이메일" type="email" autoComplete="email" onSubmit={() => password.current?.focus()} />
      <TextField ref={password} variant="password" label="비밀번호" autoComplete="current-password" />
    </div>
  );
}

function BasicDemo() {
  const f = useFieldState('학교에서 불릴 이름이에요. 2–10자');
  return (
    <TextField
      label="이름"
      placeholder="한글 이름"
      status={f.status}
      help={f.help}
      onSettle={(v) => (len(v.trim()) > 10 ? f.set('error', '10자까지 쓸 수 있어요') : f.set('default'))}
      onSubmit={(v) => (len(v.trim()) < 2 ? f.set('error', '2자 이상 써 주세요') : f.set('success', `반가워요, ${v.trim()}`))}
    />
  );
}

const MATES = ['사쿠라 さくら', '다이치 だいち', '유나 ゆな', '하루토 はると', '미오 みお', '소타 そうた', '사야카 さやか', '렌 れん'];
function LeadDemo() {
  const f = useFieldState('같은 반 친구 8명 중에서 찾아요');
  return (
    <TextField
      label="반 친구 찾기"
      leadingIcon={User}
      placeholder="이름 또는 별명"
      help={f.help}
      onSettle={(v) => {
        const q = v.trim();
        if (!q) return f.set('default');
        const n = MATES.filter((m) => m.includes(q)).length;
        f.set('default', n ? `「${q}」 ${n}명을 찾았어요` : `「${q}」(이)라는 친구는 없어요`);
      }}
    />
  );
}

function TrailingDemo() {
  const [goal, setGoal] = useState('15');
  const n = Number(goal);
  const bad = goal !== '' && (n < 5 || n > 120);
  return (
    <div className="grid w-full grid-cols-[minmax(0,3fr)_minmax(0,2fr)] gap-3">
      <TextField label="메모 제목" defaultValue="부활동 견학" clearable help="×는 값이 있을 때만" />
      <TextField
        label="하루 목표"
        inputMode="numeric"
        unit="분"
        value={goal}
        onValueChange={(v) => setGoal(v.replace(/\D/g, ''))}
        status={bad ? 'error' : 'default'}
        help={bad ? '5–120분 사이로' : '5–120분'}
      />
    </div>
  );
}

const WORDS = ['先輩 선배', '先生 선생님', '友達 친구', '部活 부활동', '教室 교실', '宿題 숙제', '給食 급식', '花見 꽃구경', '夏祭り 여름 축제', '紅葉 단풍', 'お正月 설날', '卒業 졸업'];
function SearchDemo() {
  const f = useFieldState('단어 12개 · 일본어나 뜻으로 찾아요');
  return (
    <TextField
      variant="search"
      label="단어장 검색"
      placeholder="단어장 검색"
      help={f.help}
      onSettle={(v) => {
        const q = v.trim();
        if (!q) return f.set('default');
        const n = WORDS.filter((w) => w.includes(q)).length;
        f.set('default', n ? `「${q}」 단어 ${n}개` : `「${q}」에 맞는 단어가 없어요`);
      }}
    />
  );
}

function PasswordDemo() {
  const f = useFieldState('8자 이상, 숫자를 하나 넣어 주세요');
  return (
    <TextField
      variant="password"
      label="비밀번호"
      defaultValue="hanami"
      status={f.status}
      help={f.help}
      onSettle={(v) => (v.length >= 8 && /\d/.test(v) ? f.set('success', '안전한 비밀번호예요') : f.set('default'))}
    />
  );
}

function AreaDemo() {
  const f = useFieldState('다섯 줄까지 늘어나고, 그 뒤로는 스크롤돼요');
  return (
    <TextField
      variant="multiline"
      label="오늘의 일기"
      placeholder="오늘 있었던 일을 한두 줄로"
      showCount
      countLimit={200}
      status={f.status}
      help={f.help}
      onSettle={(v) => (len(v) > 200 ? f.set('error', '200자까지 쓸 수 있어요') : f.set('default'))}
    />
  );
}

const JA_HELP = 'Enter로 확인 · 변환 중 Enter는 제출이 아니에요';
const OK = ['おつかれさまです', 'お疲れ様です', 'おつかれさまでした', 'お疲れ様でした'];
function JaDemo() {
  const [value, setValue] = useState('');
  const [result, setResult] = useState<AnswerResult>();
  const [mic, setMic] = useState(false);
  const f = useFieldState(JA_HELP);
  const settled = useRef(0);
  const [checks, setChecks] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const clean = (v: string) => v.replace(/[\s。．.！!、]/g, '');
  const grade = (raw: string) => {
    const v = clean(raw);
    if (!v) return f.set('error', '답을 먼저 써 주세요');
    if (/[A-Za-z]/.test(v)) return f.set('error', '로마자 대신 일본어 글자로 입력해 주세요');
    if (OK.includes(v)) {
      f.set('default', '정답! お疲れ様です [오츠카레사마데스]');
      setResult('correct');
    } else {
      f.set('default', '아쉬워요. 정답은 「お疲れ様です」');
      setResult('wrong');
    }
  };
  return (
    <div className="flex w-full flex-col gap-1">
      <TextField
        variant="ja"
        label="선배에게 “수고하셨습니다”"
        placeholder="ひらがな・漢字"
        value={value}
        onValueChange={(v) => {
          setValue(v);
          if (result) setResult(undefined);
        }}
        onSettle={(v) => {
          settled.current += 1;
          setChecks(settled.current);
          if (/[A-Za-z]/.test(v)) f.set('error', '로마자 대신 일본어 글자로 입력해 주세요');
          else f.set('default');
        }}
        onSubmit={grade}
        status={f.status}
        result={result}
        help={f.help}
        micActive={mic}
        onMicPress={() => {
          clearTimeout(timer.current);
          if (mic) {
            setMic(false);
            return f.set('default');
          }
          setMic(true);
          setResult(undefined);
          f.set('default', '듣고 있어요… 「おつかれさまです」라고 말해 보세요');
          timer.current = setTimeout(() => {
            setMic(false);
            setValue('おつかれさまです');
            grade('おつかれさまです');
          }, 2200);
        }}
      />
      <span className="text-caption text-text-subtle" data-testid="ja-checks">
        검사한 횟수 {checks} — 입력기 조합 중에는 늘지 않습니다
      </span>
    </div>
  );
}

function RomajiDemo() {
  const [kana, setKana] = useState('');
  const [kata, setKata] = useState('');
  // 끝의 n 은 Enter 로 낼 때(onSubmit) ん 이 된다 — 낸 값을 도움말 줄에 보여 준다
  const [sent, setSent] = useState<[string, string]>(['', '']);
  return (
    <div className="flex w-full flex-col gap-1">
      <TextField
        variant="ja"
        romaji
        label="로마자로 써 보세요 (히라가나)"
        placeholder="umaretayo"
        value={kana}
        onValueChange={setKana}
        onSubmit={(v) => setSent([v, sent[1]])}
        help={sent[0] ? `Enter 로 낸 답: ${sent[0]}` : 'kitte → きって · konnichiha → こんにちは · xa → ぁ · hon + Enter → ほん'}
      />
      <TextField
        variant="ja"
        romaji="katakana"
        label="로마자로 써 보세요 (가타카나)"
        placeholder="ko-hi-"
        value={kata}
        onValueChange={setKata}
        onSubmit={(v) => setSent([sent[0], v])}
        help={sent[1] ? `Enter 로 낸 답: ${sent[1]}` : 'ko-hi- → コーヒー · pa-thi- → パーティー'}
      />
    </div>
  );
}

function CodeDemo() {
  const f = useFieldState('문자로 받은 번호를 붙여넣어도 돼요');
  return (
    <TextField
      variant="code"
      label="인증번호 6자리"
      status={f.status}
      help={f.help}
      onSettle={(v) => v.replace(/\s/g, '').length < 6 && f.status !== 'default' && f.set('default')}
      onComplete={(code) => f.set('success', `확인됐어요 · ${code}`)}
    />
  );
}

function PickerDemo() {
  const [stage, setStage] = useState('');
  return (
    <div className="flex w-full flex-col gap-1">
      <Select label="학년 단계" options={STAGES} value={stage} onValueChange={setStage} placeholder="단계를 선택해 주세요" help={stage ? '언제든 설정에서 바꿀 수 있어요' : '누르면 목록이 열려요. 키보드는 ↑↓ · Enter · Esc'} />
      <DatePicker label="생일" defaultValue="2012-04-08" help="달력에서 골라요" />
    </div>
  );
}

const sizes = [
  { density: 'app', label: '앱 · 48', note: 'size.control 48 · 글자 17' },
  { density: 'site', label: '사이트 · 48', note: 'size.control 48 · 글자 18' },
  { density: 'admin', label: '백오피스 · 36', note: 'size.control 36 · 글자 14 · accent 고정' },
] as const;

function RomajiRawDemo() {
  const [value, setValue] = useState('');
  const [last, setLast] = useState<[string, string] | null>(null);
  return (
    <TextField
      variant="ja"
      romaji
      label="로마자로 써 보세요"
      placeholder="sakura"
      value={value}
      onValueChange={setValue}
      onRomajiInput={(raw, kana) => setLast([raw, kana])}
      help={last ? `바꾸기 전 ${last[0] || '(빈 칸)'} → 바꾼 뒤 ${last[1] || '(빈 칸)'}` : '치면 바꾸기 전 글자와 바꾼 글자가 여기에 보여요'}
    />
  );
}

export default function TextFieldPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { TextField } from '@tenseigo/ui/inputs/TextField';" />

      <Section title="예제">
        <Example
          align="stretch"
          title="기본 — 검사는 조합이 끝난 뒤에"
          description="10자를 넘기면 바로 오류, Enter 를 누르면 2자 이상인지 봅니다. 한국어도 입력기로 조합하므로 같은 규칙입니다."
          code={{
            web: `<TextField
  label="이름"
  placeholder="한글 이름"
  status={status}
  help={help}
  onSettle={(v) => check(v)}   // 입력기 조합이 끝난 값으로만
  onSubmit={(v) => submit(v)}  // 변환 중 Enter 는 부르지 않음
/>`,
            swift: `// snippet: partial
TTextField(
  "이름",
  placeholder: "한글 이름",
  help: help,
  status: status,
  onSettle: { check($0) },   // 입력기 조합이 끝난 값으로만
  onSubmit: { submit($0) }   // 변환 중 Enter 는 부르지 않음
)`,
            kotlin: `TTextField(
  label = "이름",
  placeholder = "한글 이름",
  help = help,
  status = status,
  onSettle = { check(it) },   // 입력기 조합이 끝난 값으로만
  onSubmit = { submit(it) },  // 변환 중 Enter 는 부르지 않음
)`,
          }}
        >
          <div className="w-full max-w-md self-center">
            <BasicDemo />
          </div>
        </Example>
        <Example
          align="stretch"
          title="일본어 답 입력 — 맞으면 ○ 도장"
          description="「おつかれさまです」를 입력하고 Enter. 변환 중 Enter 는 확정일 뿐 제출이 아닙니다. 마이크를 누르면 2초 뒤 말한 것처럼 채워집니다."
          code={{
            web: `<TextField
  variant="ja"
  label="선배에게 “수고하셨습니다”"
  value={value}
  onValueChange={setValue}
  onSettle={liveCheck}     // 로마자 경고 — compositionend 뒤에만
  onSubmit={grade}         // 맞으면 setResult('correct')
  result={result}          // 'correct' → ○ 도장 · 'wrong' → ✓ 도장
  micActive={listening}
  onMicPress={toggleMic}
/>`,
            swift: `TTextField(
  "선배에게 “수고하셨습니다”",
  variant: .ja,
  value: $value,
  result: result,                // .correct → ○ 도장 · .wrong → ✓ 도장
  micActive: listening,
  onSettle: { liveCheck($0) },   // 로마자 경고 — 조합(markedText)이 끝난 뒤에만
  onSubmit: { grade($0) },       // 맞으면 result = .correct
  onMicPress: { toggleMic() }
)`,
            kotlin: `TTextField(
  label = "선배에게 “수고하셨습니다”",
  variant = TTextFieldVariant.Ja,
  value = value,
  onValueChange = { value = it },
  onSettle = { liveCheck(it) },   // 로마자 경고 — composition 이 끝난 뒤에만
  onSubmit = { grade(it) },       // 맞으면 result = TTextFieldResult.Correct
  result = result,                // Correct → ○ 도장 · Wrong → ✓ 도장
  micActive = listening,
  onMicPress = { toggleMic() },
)`,
          }}
        >
          <div className="w-full max-w-md self-center">
            <JaDemo />
          </div>
        </Example>
        <Example
          align="stretch"
          title="일본어 답 입력 — 로마자로 쳐도 가나로 (romaji)"
          description="일본어 입력기가 없어도 로마자로 치면 치는 대로 가나로 바뀝니다. 겹자음은 っ, nn · n' · 자음 앞 n 은 ん, x · l 은 작은 글자, - 는 ー. 끝의 n 은 다음 글자를 기다렸다가 Enter 로 낼 때 ん 이 됩니다. 입력기로 조합하는 중에는 손대지 않고, 바꾼 뒤 커서는 바꾼 글자 바로 뒤에 둡니다."
          code={{
            web: `<TextField variant="ja" romaji label="답" value={value} onValueChange={setValue} />
<TextField variant="ja" romaji="katakana" label="답" value={value} onValueChange={setValue} />`,
            swift: `TTextField("답", variant: .ja, value: $value, romaji: .hiragana)
TTextField("답", variant: .ja, value: $value, romaji: .katakana)`,
            kotlin: `TTextField(label = "답", variant = TTextFieldVariant.Ja, value = value, onValueChange = { value = it }, romaji = TRomaji.Hiragana)
TTextField(label = "답", variant = TTextFieldVariant.Ja, value = value, onValueChange = { value = it }, romaji = TRomaji.Katakana)`,
          }}
        >
          <div className="w-full max-w-md self-center">
            <RomajiDemo />
          </div>
        </Example>
        <Example
          align="stretch"
          title="바꾸기 전 글자 받기 (onRomajiInput)"
          description="romaji 를 켠 칸에서 글자가 확정될 때마다 바꾸기 전 글자와 바꾼 글자를 함께 받습니다. onSettle 보다 먼저 부르므로, 로마자로 쳤는지(둘이 다른지) 보고 첫 안내를 접는 것처럼 쓸 수 있습니다. 바꿀 것이 없었으면 둘이 같습니다."
          code={{
            web: `<TextField
  variant="ja"
  romaji
  label="답"
  value={value}
  onValueChange={setValue}
  onRomajiInput={(raw, kana) => raw !== kana && hideGuide()}
/>`,
            swift: `TTextField("답", variant: .ja, value: $value, romaji: .hiragana, onRomajiInput: { raw, kana in if raw != kana { hideGuide() } })`,
            kotlin: `TTextField(label = "답", variant = TTextFieldVariant.Ja, value = value, onValueChange = { value = it }, romaji = TRomaji.Hiragana, onRomajiInput = { raw, kana -> if (raw != kana) hideGuide() })`,
          }}
        >
          <div className="w-full max-w-md self-center">
            <RomajiRawDemo />
          </div>
        </Example>
        <Example
          align="stretch"
          title="반환 키 이름 · 다음 칸으로 (submitLabel)"
          description="앱의 화면 키보드는 반환 키 이름을 칸마다 바꿀 수 있습니다. 이메일 칸은 「다음」으로 비밀번호 칸에 초점을 옮기고, 비밀번호 칸은 「이동」으로 로그인합니다. 주지 않으면 칸 종류로 정합니다(검색 칸 검색 · 일본어 답 완료 · 그 밖 Return). 숫자판 · 전화 · 여러 줄처럼 반환 키가 없는 키보드에는 포커스가 있을 때 키보드 위에 「완료」 막대가 붙습니다. 앱에서 onNext 를 주면 반환 키와 키보드 위 막대가 「다음」이 되어 숫자판에서도 다음 칸으로 갑니다. 키보드 종류를 주지 않으면 자동 채우기 종류로 고르고(이메일 · 주소 · 전화), 이메일 · 주소 · 아이디 칸은 첫 글자를 대문자로 바꾸지 않습니다. 웹 TextField 는 일본어 답 칸에 「완료」, 검색 칸에 「검색」 반환 키 이름(enterKeyHint)을 정하고, 그 밖의 칸은 브라우저가 정합니다. 앱에서 입력 중 칸 밖을 누르면 키보드가 내려갑니다(맨 바깥 .tenseigo 의 dismissesKeyboardOnTapOutside, 기본 켜짐). 칸 상자 안(보기 · 지우기 · 마이크 단추 포함)을 누르면 그대로입니다."
          code={{
            web: `<TextField label="이메일" type="email" autoComplete="email" onSubmit={() => password.current?.focus()} />
<TextField ref={password} variant="password" label="비밀번호" autoComplete="current-password" onSubmit={signIn} />`,
            swift: `enum LoginField { case account, password }
@FocusState private var loginFocus: LoginField?

TTextField("이메일", value: $email, contentType: .emailAddress, onNext: { loginFocus = .password })
  .focused($loginFocus, equals: .account)
TTextField("비밀번호", variant: .password, value: $pw, submitLabel: .go, onSubmit: { _ in signIn() })
  .focused($loginFocus, equals: .password)`,
            kotlin: `TTextField(
  label = "이메일",
  value = email,
  onValueChange = { email = it },
  keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Email, imeAction = ImeAction.Next),
  onSubmit = { password.requestFocus() },
  modifier = Modifier.focusRequester(emailFocus),
)
TTextField(
  label = "비밀번호",
  variant = TextFieldVariant.Password,
  value = pw,
  onValueChange = { pw = it },
  keyboardOptions = KeyboardOptions(imeAction = ImeAction.Go),
  onSubmit = { signIn() },
  modifier = Modifier.focusRequester(password),
)`,
          }}
        >
          <div className="w-full max-w-md self-center">
            <NextFieldDemo />
          </div>
        </Example>
      </Section>

      <Section title="변형" description="DESIGN.md 「변형 목록」의 아홉 가지. 모두 누르고 입력해 볼 수 있습니다. 앞 아이콘·뒤 액세서리는 속성으로, 나머지는 variant 로 고릅니다.">
        <VariantGrid columns={3}>
          <Variant label="기본" note="라벨 + 입력칸 + 도움말">
            <div className="w-full">
              <BasicDemo />
            </div>
          </Variant>
          <Variant label="앞 아이콘" note="leadingIcon — 포커스되면 accentStrong">
            <div className="w-full">
              <LeadDemo />
            </div>
          </Variant>
          <Variant label="뒤 액세서리" note="clearable(값 있을 때만) · unit — showCount 는 「여러 줄」, onMicPress 는 「일본어 답 입력」에서">
            <TrailingDemo />
          </Variant>
          <Variant label="검색" note="variant=search — 둥근 모양, 라벨 숨김, Esc 로 지우기">
            <div className="w-full">
              <SearchDemo />
            </div>
          </Variant>
          <Variant label="비밀번호" note="variant=password — 보기 전환은 aria-pressed">
            <div className="w-full">
              <PasswordDemo />
            </div>
          </Variant>
          <Variant label="여러 줄" note="variant=multiline — 2~5줄, 자랄 자리를 미리 잡음">
            <div className="w-full">
              <AreaDemo />
            </div>
          </Variant>
          <Variant label="일본어 답 입력" note="variant=ja — 큰 일본어 글씨, 정답 ○ 도장">
            <div className="w-full">
              <JaDemo />
            </div>
          </Variant>
          <Variant label="코드 입력" note="variant=code — 자동 이동 · Backspace · 붙여넣기">
            <div className="w-full">
              <CodeDemo />
            </div>
          </Variant>
          <Variant label="고르기 겉모양" note="Select · DatePicker — 같은 상자">
            <PickerDemo />
          </Variant>
        </VariantGrid>
      </Section>

      <Section title="상태" description="모든 변형에 공통입니다. 상태 표시는 테두리 굵기를 바꾸지 않고(inset 테두리 + 바깥 고리) 도움말 칸은 두 줄을 미리 잡아 두므로, 상태가 바뀌어도 글자와 아래 요소가 움직이지 않습니다.">
        <VariantGrid columns={4}>
          <Variant label="default" note="borderInput (3:1)">
            <TextField className="w-full" label="기본" placeholder="닉네임" help="borderInput 테두리" />
          </Variant>
          <Variant label="focused" note="accentStrong + 4 고리">
            <TextField className="w-full" label="포커스" placeholder="닉네임" focusVisual help="accentStrong + 고리" />
          </Variant>
          <Variant label="filled" note="값 있음">
            <TextField className="w-full" label="입력됨" defaultValue="유나" clearable help="값이 있으면 × 가 나타나요" />
          </Variant>
          <Variant label="error" note="danger + 고리 + × 아이콘">
            <TextField className="w-full" label="오류" defaultValue="유나!!" status="error" help="기호는 쓸 수 없어요" />
          </Variant>
          <Variant label="success" note="success + ✓ 아이콘">
            <TextField className="w-full" label="성공" defaultValue="yuna_14" status="success" help="쓸 수 있는 아이디예요" />
          </Variant>
          <Variant label="disabled" note="surface2 · textSubtle">
            <TextField className="w-full" label="비활성" placeholder="Plus에서 열려요" disabled help="바꿀 수 없어요" />
          </Variant>
          <Variant label="readOnly" note="surface2, 테두리 없음">
            <TextField className="w-full" label="읽기 전용" defaultValue="1年3組" readOnly help="학교가 정한 반이에요" />
          </Variant>
          <Variant label="correct · partial · wrong" note="일본어 답 전용 결과 — partial 은 가나 한 글자 차이(△)">
            <div className="flex w-full flex-col gap-1">
              <TextField variant="ja" label="정답" defaultValue="お疲れ様です" result="correct" help="정답!" />
              <TextField variant="ja" label="부분 정답" defaultValue="お疲れさまでず" result="partial" help="거의 맞았어요 — 정답은 「お疲れ様です」" />
              <TextField variant="ja" label="오답" defaultValue="おはよう" result="wrong" help="정답은 「お疲れ様です」" />
            </div>
          </Variant>
        </VariantGrid>
      </Section>

      <Section title="크기" description="크기는 밀도 토큰(size.control)을 따릅니다. 아래 세 칸은 각각 앱 · 사이트 · 백오피스 밀도로 그린 같은 부품입니다 (data-density 를 감싼 상자에 걸었습니다).">
        <VariantGrid columns={3}>
          {sizes.map((s) => (
            <Variant key={s.density} label={s.label} note={s.note}>
              <div data-density={s.density} className="w-full">
                <TextField label="이메일" placeholder="name@school.jp" leadingIcon={s.density === 'admin' ? Search : undefined} help="학교 메일도 돼요" />
              </div>
            </Variant>
          ))}
        </VariantGrid>
      </Section>

      <Section
        title="도움말 줄 끄기"
        description="기본은 도움말 두 줄 자리를 늘 잡아 두어(reserveHelp) 문구가 생겨도 아래가 들썩이지 않습니다. 필터 줄처럼 촘촘한 곳에서 도움말을 쓰지 않으면 reserveHelp={false} 로 자리를 비웁니다. 그 상태에서 오류 문구가 생기면 아래가 밀리는 것은 감수합니다. TextField · Select · Combobox · DatePicker · NumberStepper 가 같은 속성을 가집니다."
      >
        <Example
          align="start"
          code={{
            web: `<TextField label="이름" reserveHelp={false} />
<Select label="단계" options={stages} reserveHelp={false} />`,
            swift: `TTextField("이름", reserveHelp: false)
TSelect("단계", options: stages, value: $stage, reserveHelp: false)`,
            kotlin: `TTextField(label = "이름", reserveHelp = false)
TSelect(label = "단계", options = stages, reserveHelp = false)`,
          }}
        >
          <div className="grid w-full items-start gap-4 sm:grid-cols-2" data-testid="reserve-help">
            <div className="grid content-start gap-3 rounded-lg border border-dashed border-border-strong p-3">
              <span className="text-caption text-text-subtle">기본 (자리 잡음)</span>
              <TextField label="이름" placeholder="예: 겐타" />
              <Select label="단계" placeholder="고르기" options={[{ value: 'draft', label: '초안' }, { value: 'review', label: '검수 중' }]} />
            </div>
            <div className="grid content-start gap-3 rounded-lg border border-dashed border-border-strong p-3">
              <span className="text-caption text-text-subtle">reserveHelp={'{false}'}</span>
              <TextField label="이름" placeholder="예: 겐타" reserveHelp={false} />
              <Select label="단계" placeholder="고르기" reserveHelp={false} options={[{ value: 'draft', label: '초안' }, { value: 'review', label: '검수 중' }]} />
            </div>
          </div>
        </Example>
      </Section>

      <Section
        title="형식 고정 · 금액 · Caps Lock"
        description="mask 를 주면 숫자만 받고 치는 대로 구분자를 입힙니다. 값(value · onValueChange · 폼)은 숫자만이라 저장할 때 다시 벗길 일이 없습니다. 구분자 뒤에서 Backspace 를 눌러도 구분자에 갇히지 않고 앞 숫자가 지워지며, 커서는 숫자 기준 자리를 지킵니다. 전화번호 칸(PhoneField)도 같은 장치를 씁니다."
      >
        <Example
          align="stretch"
          title="묶음 크기 — 사업자 번호"
          code={{
            web: `<TextField label="사업자 번호" mask={[3, 2, 5]} value={biz} onValueChange={setBiz} name="biz" />   // 보이는 글자 123-45-67890 · 값 '1234567890'`,
            swift: `TTextField("사업자 번호", value: $biz, mask: .groups([3, 2, 5]))   // 값은 숫자만`,
            kotlin: `TTextField(label = "사업자 번호", value = biz, onValueChange = { biz = it }, mask = TextMask.Groups(3, 2, 5))   // 값은 숫자만`,
          }}
        >
          <div className="w-full max-w-sm self-center">
            <MaskDemo />
          </div>
        </Example>
        <Example
          align="stretch"
          title="금액 — 치는 동안 세 자리마다 쉼표"
          description="mask=&quot;thousands&quot; 와 unit 을 같이 씁니다. 앞의 0 은 하나만 남기고, 15자리까지 받습니다. 소수점은 받지 않습니다(원 · 엔)."
          code={{
            web: `<TextField label="보낼 금액" mask="thousands" unit="원" value={amount} onValueChange={setAmount} />   // 보이는 글자 1,250,000 · 값 '1250000'`,
            swift: `TTextField("보낼 금액", value: $amount, mask: .thousands, unit: "원")`,
            kotlin: `TTextField(label = "보낼 금액", value = amount, onValueChange = { amount = it }, mask = TextMask.Thousands, unit = "원")`,
          }}
        >
          <div className="w-full max-w-sm self-center">
            <MoneyDemo />
          </div>
        </Example>
        <Example
          align="stretch"
          title="Caps Lock 알림"
          description="capsLockHint 를 켠 비밀번호 칸은 Caps Lock 이 켜져 있으면 도움말 줄 첫 줄에 알립니다. 키를 누를 때 알 수 있으므로, 칸에서 아무 키나 눌러 보세요. 화면 키보드만 있는 기기에서는 알리지 않습니다."
          code={{
            web: `<TextField variant="password" label="비밀번호" capsLockHint help="8자 이상" />`,
            swift: `TTextField("비밀번호", variant: .password, value: $pw, help: "8자 이상", capsLockHint: true)`,
            kotlin: `TTextField(label = "비밀번호", variant = TextFieldVariant.Password, value = pw, onValueChange = { pw = it }, help = "8자 이상", capsLockHint = true)`,
          }}
        >
          <div className="w-full max-w-sm self-center">
            <TextField variant="password" label="비밀번호" capsLockHint help="8자 이상" autoComplete="current-password" />
          </div>
        </Example>
      </Section>
      <Section title="만들어 쓰는 예" description="공유 부품만 조합한 화면 조각입니다. 새 부품을 만들지 않고 이렇게 씁니다.">
        <TextFieldRecipes />
      </Section>
      <Section title="속성">
        <PropsTable props={contract.props} />
      </Section>

      <Section title="플랫폼 계약" description="웹 구현이 아니라 이 계약이 기준입니다 (web/ui/src/inputs/TextField.contract.json).">
        <ContractPanel contract={contract} />
      </Section>
    </>
  );
}
