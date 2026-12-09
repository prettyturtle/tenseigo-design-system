// TextField 페이지 「만들어 쓰는 예」 — 공유 부품만 조합한 화면 조각 (주소 · 인증번호 · 비밀번호 · 일본 이름 · 쿠폰 · 비밀값)
import { Button } from '@tenseigo/ui/actions/Button';
import { CopyButton } from '@tenseigo/ui/actions/CopyButton';
import { SegmentBar, type SegmentTone } from '@tenseigo/ui/backoffice/SegmentBar';
import { Checklist } from '@tenseigo/ui/data-display/Checklist';
import { Countdown } from '@tenseigo/ui/data-display/Countdown';
import { List, ListItem } from '@tenseigo/ui/data-display/List';
import { Badge } from '@tenseigo/ui/feedback/Badge';
import { RadioGroup } from '@tenseigo/ui/inputs/Radio';
import { FieldFrame, TextField, type FieldStatus } from '@tenseigo/ui/inputs/TextField';
import { formatNumber } from '@tenseigo/ui/lib/format';
import { Sheet } from '@tenseigo/ui/overlays/Sheet';
import { useId, useRef, useState, type ReactNode } from 'react';
import { Example } from '../../kit';

/** 칸 + 옆 버튼을 한 질문으로 — 라벨 · 도움말은 바깥 틀(FieldFrame), 칸은 라벨을 숨기고 같은 이름으로 읽는다 */
function FieldWithAction({ label, help, status, children }: { label: string; help?: ReactNode; status?: FieldStatus; children: ReactNode }) {
  const id = useId();
  return (
    <FieldFrame label={label} labelId={`${id}-label`} helpId={`${id}-help`} help={help} status={status} group className="w-full">
      <div className="flex items-start gap-2">{children}</div>
    </FieldFrame>
  );
}

// ───── #3 주소 입력 ─────

const ADDRESSES = [
  { zip: '04524', road: '서울 중구 세종대로 110', lot: '서울 중구 태평로1가 31' },
  { zip: '06236', road: '서울 강남구 테헤란로 152', lot: '서울 강남구 역삼동 737' },
  { zip: '48058', road: '부산 해운대구 해운대해변로 264', lot: '부산 해운대구 우동 1408' },
  { zip: '63309', road: '제주특별자치도 제주시 첨단로 242', lot: '제주특별자치도 제주시 영평동 2181' },
];

function AddressDemo() {
  const [pick, setPick] = useState('home');
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [addr, setAddr] = useState<(typeof ADDRESSES)[number] | null>(null);
  const [detail, setDetail] = useState('');
  const detailRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null);
  // 시트가 닫히며 포커스를 「주소 찾기」로 돌려준 뒤에 상세 주소로 옮긴다
  const focusDetail = useRef(false);
  const found = ADDRESSES.filter((a) => !q.trim() || a.road.includes(q.trim()) || a.lot.includes(q.trim()));
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <RadioGroup
        label="배송지"
        variant="card"
        value={pick}
        onValueChange={setPick}
        options={[
          { value: 'home', label: '집', description: '서울 강남구 테헤란로 152, 1203호 (06236)', trailing: <Badge tone="soft">기본</Badge> },
          { value: 'office', label: '회사', description: '서울 중구 세종대로 110, 3층 (04524)' },
          { value: 'new', label: '새 배송지' },
        ]}
      />
      {pick === 'new' && (
        <div className="flex flex-col gap-1">
          <FieldWithAction label="주소">
            <TextField label="주소" hideLabel readOnly reserveHelp={false} value={addr ? `(${addr.zip}) ${addr.road}` : ''} placeholder="「주소 찾기」를 눌러 주세요" className="flex-1" />
            <Button variant="secondary" onClick={() => setOpen(true)}>
              주소 찾기
            </Button>
          </FieldWithAction>
          <TextField ref={detailRef} label="상세 주소" value={detail} onValueChange={setDetail} placeholder="동 · 호수" disabled={!addr} />
        </div>
      )}
      <Sheet
        open={open}
        onRequestClose={() => setOpen(false)}
        onClosed={() => {
          // 닫히는 순간에는 시트가 아직 모달이라 바깥 칸에 포커스를 줄 수 없다 — 시트가 내려간 다음 그림에서
          if (focusDetail.current) requestAnimationFrame(() => detailRef.current?.focus());
          focusDetail.current = false;
        }}
        title="주소 찾기"
        showClose
      >
        <div className="flex flex-col gap-3">
          <TextField variant="search" label="도로명, 건물명, 지번" placeholder="도로명, 건물명, 지번" value={q} onValueChange={setQ} reserveHelp={false} autoFocus />
          <List variant="plain">
            {found.map((a) => (
              <ListItem
                key={a.zip}
                title={a.road}
                description={`(${a.zip}) 지번 ${a.lot}`}
                onPress={() => {
                  setAddr(a);
                  focusDetail.current = true;
                  setOpen(false);
                }}
              />
            ))}
          </List>
        </div>
      </Sheet>
    </div>
  );
}

// ───── #8 인증번호 + 남은 시간 + 다시 받기 ─────

const OTP_MS = 3 * 60 * 1000;

function OtpDemo() {
  const [sentAt, setSentAt] = useState<number | null>(null);
  const [expired, setExpired] = useState(false);
  const [code, setCode] = useState('');
  const [state, setState] = useState<'idle' | 'ok' | 'wrong'>('idle');
  const send = () => {
    // 누른 순간의 시각 — 그리는 중에는 시각을 읽지 않는다
    setSentAt(Date.now());
    setExpired(false);
    setCode('');
    setState('idle');
  };
  const help = expired
    ? '인증 시간이 지났어요. 인증번호를 다시 받아 주세요.'
    : state === 'ok'
      ? '인증됐어요'
      : state === 'wrong'
        ? '인증번호가 맞지 않아요. 다시 확인해 주세요. (예시 번호 123456)'
        : sentAt
          ? '문자로 받은 6자리를 입력해 주세요. (예시 번호 123456)'
          : '「인증번호 받기」를 누르면 문자로 보내 드려요';
  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <TextField
        variant="code"
        label="인증번호"
        length={6}
        value={code}
        onValueChange={(v) => (setCode(v), setState('idle'))}
        onComplete={(v) => setState(v === '123456' ? 'ok' : 'wrong')}
        disabled={!sentAt || expired || state === 'ok'}
        status={expired || state === 'wrong' ? 'error' : state === 'ok' ? 'success' : 'default'}
        help={help}
      />
      <div className="flex items-center gap-3">
        <Button variant={sentAt ? 'secondary' : 'primary'} size="sm" onClick={send} disabled={state === 'ok'}>
          {sentAt ? '인증번호 다시 받기' : '인증번호 받기'}
        </Button>
        {sentAt && !expired && state !== 'ok' && (
          <span className="text-caption text-text-muted">
            남은 시간 <Countdown key={sentAt} target={sentAt + OTP_MS} label="인증 남은 시간" onComplete={() => setExpired(true)} className="font-semibold text-text" />
          </span>
        )}
      </div>
    </div>
  );
}

// ───── #9 비밀번호 규칙 · #37 강도 막대 ─────

const RULES: { id: string; label: string; test: (v: string) => boolean }[] = [
  { id: 'len', label: '8자 이상', test: (v) => v.length >= 8 },
  { id: 'mix', label: '영문과 숫자를 함께', test: (v) => /[a-z]/i.test(v) && /\d/.test(v) },
  { id: 'sym', label: '특수문자 1개 이상', test: (v) => /[^a-z\d\s]/i.test(v) },
];

function RulesDemo() {
  const [pw, setPw] = useState('');
  return (
    <div className="flex w-full max-w-md flex-col gap-1">
      <TextField variant="password" label="새 비밀번호" value={pw} onValueChange={setPw} capsLockHint autoComplete="new-password" reserveHelp={false} />
      <Checklist title="비밀번호 규칙" items={RULES.map((r) => ({ id: r.id, label: r.label, done: r.test(pw) }))} />
    </div>
  );
}

/** 0~4 — 규칙 셋 + 12자 이상 (예시용 대략값, 실제 서비스는 서버 판정을 따른다) */
const strengthOf = (v: string) => (v ? RULES.filter((r) => r.test(v)).length + (v.length >= 12 ? 1 : 0) : 0);
const STRENGTH: { label: string; tone: SegmentTone }[] = [
  { label: '입력 전', tone: 'neutral' },
  { label: '약함', tone: 'danger' },
  { label: '보통', tone: 'warning' },
  { label: '강함', tone: 'accent' },
  { label: '아주 강함', tone: 'success' },
];

function StrengthDemo() {
  const [pw, setPw] = useState('');
  const n = strengthOf(pw);
  const s = STRENGTH[n]!;
  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <TextField variant="password" label="새 비밀번호" value={pw} onValueChange={setPw} autoComplete="new-password" reserveHelp={false} />
      <SegmentBar label={`비밀번호 강도: ${s.label}`} total={4} segments={n ? [{ label: s.label, value: n, tone: s.tone }] : []} />
      <span aria-hidden className="text-caption text-text-muted">
        강도 <b className="font-semibold text-text">{s.label}</b>
      </span>
    </div>
  );
}

// ───── #36 일본 이름 + 가타카나 읽기 ─────

function JaNameDemo() {
  return (
    <div className="grid w-full max-w-md grid-cols-2 gap-x-3">
      <TextField label="성 (한자)" placeholder="山田" autoComplete="family-name" />
      <TextField label="이름 (한자)" placeholder="花子" autoComplete="given-name" />
      <TextField variant="ja" romaji="katakana" label="성 읽기 (가타카나)" placeholder="ヤマダ" help="로마자로 쳐도 가타카나로 바뀌어요" />
      <TextField variant="ja" romaji="katakana" label="이름 읽기 (가타카나)" placeholder="ハナコ" />
    </div>
  );
}

// ───── #41 쿠폰 · 적립금 ─────

const POINTS = 12400;

function CouponDemo() {
  const [coupon, setCoupon] = useState('');
  const [couponState, setCouponState] = useState<'idle' | 'ok' | 'bad'>('idle');
  const [points, setPoints] = useState('');
  const over = Number(points || 0) > POINTS;
  const apply = () => setCouponState(coupon.trim().toUpperCase() === 'WELCOME10' ? 'ok' : 'bad');
  return (
    <div className="flex w-full max-w-md flex-col gap-1">
      <FieldWithAction
        label="쿠폰 번호"
        status={couponState === 'ok' ? 'success' : couponState === 'bad' ? 'error' : 'default'}
        help={couponState === 'ok' ? '10% 할인 쿠폰을 적용했어요' : couponState === 'bad' ? '쓸 수 없는 쿠폰이에요. 번호를 다시 확인해 주세요.' : '예시 번호 WELCOME10'}
      >
        <TextField label="쿠폰 번호" hideLabel reserveHelp={false} value={coupon} onValueChange={(v) => (setCoupon(v), setCouponState('idle'))} onSubmit={apply} className="flex-1" />
        <Button variant="secondary" onClick={apply} disabled={!coupon.trim()}>
          적용
        </Button>
      </FieldWithAction>
      <FieldWithAction label="적립금" status={over ? 'error' : 'default'} help={over ? '사용할 수 있는 적립금보다 많아요' : `사용할 수 있는 적립금 ${formatNumber(POINTS, { locale: 'ko-KR' })}원`}>
        <TextField label="적립금" hideLabel reserveHelp={false} mask="thousands" unit="원" value={points} onValueChange={setPoints} className="flex-1" />
        <Button variant="secondary" onClick={() => setPoints(String(POINTS))}>
          모두 사용
        </Button>
      </FieldWithAction>
    </div>
  );
}

// ───── #67 비밀값 칸 ─────

const SECRET = 'demo_key_7Hq2v9XcL4mN8pR1'; // 예제 값 — 실제 키 모양(sk_live_…)을 쓰면 비밀 검사 도구가 걸린다

function SecretDemo() {
  return (
    <div className="w-full max-w-md">
      <FieldWithAction label="API 키" help="한 번만 보여 드려요. 안전한 곳에 복사해 두세요.">
        <TextField label="API 키" hideLabel variant="password" readOnly value={SECRET} reserveHelp={false} className="flex-1" />
        <CopyButton text={SECRET} appearance="button" variant="secondary" />
      </FieldWithAction>
    </div>
  );
}

/** TextField 페이지의 「만들어 쓰는 예」 예제들 */
export function TextFieldRecipes() {
  return (
    <>
      <Example
        align="stretch"
        title="주소 입력"
        description="저장한 배송지는 선택 카드(RadioGroup variant=card)로 고르고, 「새 배송지」를 고르면 주소 칸이 열립니다. 「주소 찾기」는 Sheet 안에서 검색하고 목록(List)에서 고릅니다. 고르면 상세 주소 칸으로 포커스가 갑니다. 일본 주소는 우편번호 칸에 mask={[3, 4]} 를 주면 123-4567 모양이 됩니다."
        code={{
          web: `<RadioGroup label="배송지" variant="card" options={saved} value={pick} onValueChange={setPick} />
{pick === 'new' && (
  <>
    <FieldFrame label="주소" group …>
      <TextField label="주소" hideLabel readOnly value={address} placeholder="「주소 찾기」를 눌러 주세요" />
      <Button variant="secondary" onClick={() => setOpen(true)}>주소 찾기</Button>
    </FieldFrame>
    <TextField ref={detailRef} label="상세 주소" value={detail} onValueChange={setDetail} />
  </>
)}
<Sheet open={open} title="주소 찾기" showClose onRequestClose={() => setOpen(false)}>
  <TextField variant="search" label="도로명, 건물명, 지번" value={q} onValueChange={setQ} />
  <List variant="plain">{results.map((a) => <ListItem title={a.road} description={a.zip} onPress={() => choose(a)} />)}</List>
</Sheet>`,
          swift: `// snippet: partial
TRadioGroup("배송지", variant: .card, options: saved, value: $pick)
if pick == "new" {
  TField("주소") {
    HStack { TTextField("주소", hideLabel: true, value: .constant(address), readOnly: true); TButton("주소 찾기", variant: .secondary) { open = true } }
  }
  TTextField("상세 주소", value: $detail).focused($detailFocused)
}
.sheet(isPresented: $open) { TSheet("주소 찾기") { TTextField("도로명, 건물명, 지번", variant: .search, value: $q); TList { ForEach(results) { a in TListItem(a.road, description: a.zip) { choose(a) } } } } }`,
          kotlin: `TRadioGroup(label = "배송지", variant = RadioVariant.Card, options = saved, value = pick, onValueChange = { pick = it })
if (pick == "new") {
  TField(label = "주소") {
    Row { TTextField(label = "주소", hideLabel = true, value = address, readOnly = true, modifier = Modifier.weight(1f)); TButton("주소 찾기", variant = ButtonVariant.Secondary) { open = true } }
  }
  TTextField(label = "상세 주소", value = detail, onValueChange = { detail = it }, modifier = Modifier.focusRequester(detailFocus))
}
if (open) TSheet(title = "주소 찾기", onRequestClose = { open = false }) { TTextField(label = "도로명, 건물명, 지번", variant = TextFieldVariant.Search, value = q, onValueChange = { q = it }); TList { results.forEach { a -> TListItem(title = a.road, description = a.zip, onClick = { choose(a) }) } } }`,
        }}
      >
        <AddressDemo />
      </Example>
      <Example
        align="stretch"
        title="인증번호 · 남은 시간 · 다시 받기"
        description="코드 칸(variant=code) 옆에 Countdown 으로 남은 시간을 보여 줍니다. 시간이 다 되면 칸을 잠그고 오류 문구로 알립니다. 6자리를 다 채우면 바로 확인합니다(onComplete)."
        code={{
          web: `<TextField variant="code" label="인증번호" length={6} value={code} onValueChange={setCode} onComplete={verify}
  disabled={expired} status={expired ? 'error' : status} help={help} />
<Button size="sm" variant="secondary" onClick={send}>인증번호 다시 받기</Button>
남은 시간 <Countdown key={sentAt} target={sentAt + 3 * 60_000} label="인증 남은 시간" onComplete={() => setExpired(true)} />`,
          swift: `TTextField("인증번호", variant: .code, value: $code, help: help, status: expired ? .error : status, length: 6, onComplete: verify)
  .disabled(expired)
HStack {
  TButton("인증번호 다시 받기", variant: .secondary, size: .sm, action: send)
  Text("남은 시간")
  TCountdown(target: sentAt + 180, label: "인증 남은 시간") { expired = true }
}`,
          kotlin: `TTextField(label = "인증번호", variant = TextFieldVariant.Code(length = 6), value = code, onValueChange = { code = it },
  onComplete = ::verify, enabled = !expired, status = if (expired) FieldStatus.Error else status, help = help)
Row {
  TButton("인증번호 다시 받기", variant = ButtonVariant.Secondary, size = ButtonSize.Sm, onClick = ::send)
  Text("남은 시간 "); TCountdown(target = sentAt + 180_000, label = "인증 남은 시간", onComplete = { expired = true })
}`,
        }}
      >
        <OtpDemo />
      </Example>
      <Example
        align="stretch"
        title="비밀번호 규칙"
        description="규칙마다 맞았는지를 읽기 전용 Checklist 로 보여 줍니다(체크 상자가 아니라 표시만). Caps Lock 이 켜져 있으면 capsLockHint 가 도움말 줄에 알립니다."
        code={{
          web: `<TextField variant="password" label="새 비밀번호" value={pw} onValueChange={setPw} capsLockHint autoComplete="new-password" />
<Checklist title="비밀번호 규칙" items={rules.map((r) => ({ id: r.id, label: r.label, done: r.test(pw) }))} />`,
          swift: `TTextField("새 비밀번호", variant: .password, value: $pw, capsLockHint: true).textContentType(.newPassword)
TChecklist(title: "비밀번호 규칙", items: rules.map { TChecklistItem(id: $0.id, label: $0.label, done: $0.test(pw)) })`,
          kotlin: `TTextField(label = "새 비밀번호", variant = TextFieldVariant.Password, value = pw, onValueChange = { pw = it }, capsLockHint = true)
TChecklist(title = "비밀번호 규칙", items = rules.map { TChecklistItem(id = it.id, label = it.label, done = it.test(pw)) })`,
        }}
      >
        <RulesDemo />
      </Example>
      <Example
        align="stretch"
        title="비밀번호 강도 막대"
        description="네 칸짜리 SegmentBar(total=4)에 강도만큼 칠합니다. 색과 함께 「약함 · 보통 · 강함 · 아주 강함」 글자를 두어 색만으로 알리지 않습니다. 강도 계산은 서비스가 정합니다."
        code={{
          web: `<TextField variant="password" label="새 비밀번호" value={pw} onValueChange={setPw} />
<SegmentBar label={\`비밀번호 강도: \${s.label}\`} total={4} segments={[{ label: s.label, value: score, tone: s.tone }]} />`,
          swift: `TTextField("새 비밀번호", variant: .password, value: $pw)
TSegmentBar("비밀번호 강도: \\(s.label)", total: 4, segments: [TSegment(label: s.label, value: score, tone: s.tone)])`,
          kotlin: `TTextField(label = "새 비밀번호", variant = TextFieldVariant.Password, value = pw, onValueChange = { pw = it })
TSegmentBar(label = "비밀번호 강도: \${s.label}", total = 4, segments = listOf(TSegment(label = s.label, value = score, tone = s.tone)))`,
        }}
      >
        <StrengthDemo />
      </Example>
      <Example
        align="stretch"
        title="일본 이름 · 가타카나 읽기"
        description="한자 이름 칸 아래에 읽기 칸을 둡니다. 읽기 칸은 variant=ja + romaji=&quot;katakana&quot; 라 로마자로 쳐도(yamada) 가타카나(ヤマダ)로 바뀝니다. 입력기로 친 히라가나는 그대로 둡니다."
        code={{
          web: `<TextField label="성 (한자)" autoComplete="family-name" />
<TextField label="이름 (한자)" autoComplete="given-name" />
<TextField variant="ja" romaji="katakana" label="성 읽기 (가타카나)" />
<TextField variant="ja" romaji="katakana" label="이름 읽기 (가타카나)" />`,
          swift: `Grid {
  GridRow { TTextField("성 (한자)", value: $family).textContentType(.familyName); TTextField("이름 (한자)", value: $given).textContentType(.givenName) }
  GridRow { TTextField("성 읽기 (가타카나)", variant: .ja, value: $familyKana, romaji: .katakana); TTextField("이름 읽기 (가타카나)", variant: .ja, value: $givenKana, romaji: .katakana) }
}`,
          kotlin: `Row { TTextField(label = "성 (한자)", value = family, onValueChange = { family = it }); TTextField(label = "이름 (한자)", value = given, onValueChange = { given = it }) }
Row {
  TTextField(label = "성 읽기 (가타카나)", variant = TextFieldVariant.Ja, romaji = Romaji.Katakana, value = familyKana, onValueChange = { familyKana = it })
  TTextField(label = "이름 읽기 (가타카나)", variant = TextFieldVariant.Ja, romaji = Romaji.Katakana, value = givenKana, onValueChange = { givenKana = it })
}`,
        }}
      >
        <JaNameDemo />
      </Example>
      <Example
        align="stretch"
        title="쿠폰 · 적립금"
        description="칸과 「적용」 버튼을 한 질문으로 묶을 때는 Field(FieldFrame)의 라벨 · 도움말을 쓰고 칸은 라벨을 숨깁니다. 적립금 칸은 mask=&quot;thousands&quot; 라 치는 동안 쉼표가 붙고 값은 숫자만입니다."
        code={{
          web: `<FieldFrame label="쿠폰 번호" group status={status} help={help} …>
  <TextField label="쿠폰 번호" hideLabel value={coupon} onValueChange={setCoupon} onSubmit={apply} />
  <Button variant="secondary" onClick={apply}>적용</Button>
</FieldFrame>
<FieldFrame label="적립금" group help="사용할 수 있는 적립금 12,400원" …>
  <TextField label="적립금" hideLabel mask="thousands" unit="원" value={points} onValueChange={setPoints} />   // '12400'
  <Button variant="secondary" onClick={() => setPoints(String(available))}>모두 사용</Button>
</FieldFrame>`,
          swift: `TField("쿠폰 번호", help: help, status: status) {
  HStack { TTextField("쿠폰 번호", hideLabel: true, value: $coupon, onSubmit: apply); TButton("적용", variant: .secondary, action: apply) }
}
TField("적립금", help: "사용할 수 있는 적립금 12,400원") {
  HStack { TTextField("적립금", hideLabel: true, value: $points, mask: .thousands, unit: "원"); TButton("모두 사용", variant: .secondary) { points = "\\(available)" } }
}`,
          kotlin: `TField(label = "쿠폰 번호", help = help, status = status) {
  Row { TTextField(label = "쿠폰 번호", hideLabel = true, value = coupon, onValueChange = { coupon = it }, onSubmit = ::apply, modifier = Modifier.weight(1f)); TButton("적용", variant = ButtonVariant.Secondary, onClick = ::apply) }
}
TField(label = "적립금", help = "사용할 수 있는 적립금 12,400원") {
  Row { TTextField(label = "적립금", hideLabel = true, value = points, onValueChange = { points = it }, mask = TextMask.Thousands, unit = "원", modifier = Modifier.weight(1f)); TButton("모두 사용", variant = ButtonVariant.Secondary) { points = available.toString() } }
}`,
        }}
      >
        <CouponDemo />
      </Example>
      <Example
        align="stretch"
        title="비밀값 칸"
        description="API 키처럼 한 번 보여 주는 값은 읽기 전용 비밀번호 칸(눈 단추로 보기)에 두고, 옆의 CopyButton 으로 복사합니다. 복사 결과는 조용히 읽어 줍니다."
        code={{
          web: `<FieldFrame label="API 키" group help="한 번만 보여 드려요. 안전한 곳에 복사해 두세요." …>
  <TextField label="API 키" hideLabel variant="password" readOnly value={key} />
  <CopyButton text={key} appearance="button" variant="secondary" />
</FieldFrame>`,
          swift: `TField("API 키", help: "한 번만 보여 드려요. 안전한 곳에 복사해 두세요.") {
  HStack { TTextField("API 키", hideLabel: true, variant: .password, value: .constant(key), readOnly: true); TCopyButton(text: key, appearance: .button) }
}`,
          kotlin: `TField(label = "API 키", help = "한 번만 보여 드려요. 안전한 곳에 복사해 두세요.") {
  Row { TTextField(label = "API 키", hideLabel = true, variant = TextFieldVariant.Password, value = key, readOnly = true, modifier = Modifier.weight(1f)); TCopyButton(text = key, appearance = CopyAppearance.Button) }
}`,
        }}
      >
        <SecretDemo />
      </Example>
    </>
  );
}
