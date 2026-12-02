import { Button } from '@tenseigo/ui/actions/Button';
import { List, ListItem } from '@tenseigo/ui/data-display/List';
import { hanamaru, Stamp } from '@tenseigo/ui/learning/Stamp';
import { Sheet, type SheetCloseReason } from '@tenseigo/ui/overlays/Sheet';
import contract from '@tenseigo/ui/overlays/Sheet.contract.json';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';
import { MiniContainedSheet, MiniSheet } from './OverlayMinis.tsx';

export const meta: PageMeta = {
  title: 'Sheet',
  category: 'overlays',
  order: 2,
  description: '아래에서 올라오는 시트. 손잡이를 끌어내리거나 눌러서 닫습니다. 정답·오답 시트, 설정, 긴 선택 목록의 바탕이고, 아래 안전 영역만큼 여백이 늘어납니다.',
  status: 'stable',
};

const HOW: Record<SheetCloseReason, string> = { handle: '손잡이를 눌러 닫음', drag: '끌어내려 닫음', close: '닫기 버튼', outside: '바깥을 눌러 닫음', escape: 'Esc로 닫음' };
const SPEEDS = ['천천히 (0.75배)', '보통', '조금 빠르게 (1.25배)'];

function SettingsDemo() {
  const [open, setOpen] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [result, setResult] = useState('—');
  return (
    <div className="flex flex-col items-center gap-3">
      <Button onClick={() => setOpen(true)}>듣기 설정</Button>
      <p aria-live="polite" className="text-caption text-text-muted">
        {result}
      </p>
      <Sheet
        open={open}
        title="듣기 설정"
        description="대사 음성의 빠르기를 고르세요."
        showClose
        onRequestClose={(r) => {
          setResult(HOW[r]);
          setOpen(false);
        }}
        footer={
          <Button
            block
            size="lg"
            onClick={() => {
              setResult(`저장 — ${SPEEDS[speed]}`);
              setOpen(false);
            }}
          >
            저장
          </Button>
        }
      >
        <div role="radiogroup" aria-label="빠르기" className="grid gap-2">
          {SPEEDS.map((s, i) => (
            <button
              key={s}
              type="button"
              role="radio"
              aria-checked={speed === i}
              data-autofocus={speed === i || undefined}
              onClick={() => setSpeed(i)}
              className="flex min-h-12 items-center justify-between rounded-md bg-surface px-4 text-left text-label font-medium shadow-[inset_0_0_0_1px_var(--color-border)] outline-offset-2 focus-visible:outline-2 focus-visible:outline-focus aria-checked:bg-accent-soft aria-checked:text-accent-strong aria-checked:shadow-[inset_0_0_0_2px_var(--color-accent-strong)]"
            >
              {s}
              <span aria-hidden className={speed === i ? '' : 'invisible'}>
                ✓
              </span>
            </button>
          ))}
        </div>
      </Sheet>
    </div>
  );
}

function PhoneDemo() {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative mx-auto h-140 w-full max-w-90 overflow-hidden rounded-xl bg-bg shadow-[inset_0_0_0_1px_var(--color-border)]">
      <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
        <p className="jp text-ja-line">お疲れさまです</p>
        <p className="text-caption text-text-muted">휴대폰 틀 안에 띄운 정답 시트 (contained)</p>
        <Button variant="secondary" onClick={() => setOpen(true)}>
          정답 시트 열기
        </Button>
      </div>
      <Sheet
        contained
        open={open}
        dismissible={false}
        label="채점 결과"
        onRequestClose={() => setOpen(false)}
        footer={
          <Button block size="lg" data-autofocus onClick={() => setOpen(false)}>
            계속
          </Button>
        }
      >
        <div className="flex items-center gap-3">
          <span className="grid size-13 shrink-0 place-items-center rounded-full bg-correct-soft">
            {open && <Stamp stamp={hanamaru} size={40} delay={120} decorative />}
          </span>
          <div>
            <p className="text-headline text-correct">정답이에요</p>
            <p className="text-caption text-text-muted">다이치 선배와의 인연 +1</p>
          </div>
        </div>
        <p className="mt-3 text-label font-normal">
          <span className="jp">「お疲れさまです」</span>는 수고한 사람에게 건네는 인사예요.
        </p>
      </Sheet>
    </div>
  );
}

type VariantId = 'dismissible' | 'locked' | 'contained';

function VariantsDemo() {
  const [open, setOpen] = useState<VariantId | null>(null);
  const close = () => setOpen(null);
  const opener = (v: VariantId, name: string) => (
    <Button variant="secondary" size="sm" aria-label={`${name} 시트 열어 보기`} onClick={() => setOpen(v)}>
      열어 보기
    </Button>
  );
  return (
    <VariantGrid columns={3}>
      <Variant label="dismissible (기본)" note="손잡이 끌기·누르기, 바깥, Esc">
        <div className="flex flex-col items-center gap-2.5">
          <MiniSheet />
          <span className="text-caption text-text-muted">설정 · 목록</span>
          {opener('dismissible', '기본')}
        </div>
      </Variant>
      <Variant label="dismissible={false}" note="버튼으로만 · 손잡이 없음 · 바깥 누르면 튐">
        <div className="flex flex-col items-center gap-2.5">
          <MiniSheet locked />
          <span className="text-caption text-text-muted">정답 · 오답 시트</span>
          {opener('locked', '버튼으로만 닫는')}
        </div>
      </Variant>
      <Variant label="contained" note="부모 틀 안 · 모달 아님">
        {/* 이 칸이 contained 시트의 부모 틀 — 열면 칸 안에만 뜬다. 아래 여백은 여는 버튼의 누르는 영역(44)이 틀에 잘리지 않게 */}
        <div className="relative flex w-full flex-col items-center gap-2.5 overflow-hidden rounded-lg pb-2">
          <MiniContainedSheet />
          <span className="text-caption text-text-muted">미리보기 · 카드 안 시연</span>
          {opener('contained', '칸 안에 뜨는')}
          <Sheet contained open={open === 'contained'} title="칸 안의 시트" description="이 칸 밖은 그대로 누를 수 있어요." onRequestClose={close} />
        </div>
      </Variant>

      <Sheet open={open === 'dismissible'} title="듣기 빠르기" description="손잡이를 끌어내리거나 눌러서 닫아 보세요. 바깥 누르기와 Esc 도 닫습니다." onRequestClose={close} />
      <Sheet
        open={open === 'locked'}
        dismissible={false}
        label="채점 결과"
        onRequestClose={close}
        footer={
          <Button block size="lg" data-autofocus onClick={close}>
            계속
          </Button>
        }
      >
        <p className="text-headline text-correct">정답이에요</p>
        <p className="mt-1 text-caption text-text-muted">바깥을 눌러 보세요 — 살짝 튀고 닫히지 않아요. 「계속」이나 Esc 로만 닫힙니다.</p>
      </Sheet>
    </VariantGrid>
  );
}

const WORDS = [
  ['部活', 'ぶかつ', '부활동'],
  ['先輩', 'せんぱい', '선배'],
  ['宿題', 'しゅくだい', '숙제'],
  ['給食', 'きゅうしょく', '급식'],
  ['放課後', 'ほうかご', '방과 후'],
  ['教室', 'きょうしつ', '교실'],
  ['友達', 'ともだち', '친구'],
  ['図書館', 'としょかん', '도서관'],
];

function SnapDemo() {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  return (
    <div className="flex flex-col items-center gap-3">
      <Button variant="secondary" onClick={() => setOpen(true)}>
        오늘 배운 어휘
      </Button>
      <p aria-live="polite" className="text-caption text-text-muted">
        지금 높이: {index === 0 ? '절반' : '가장 높이'}
      </p>
      <Sheet open={open} title="오늘 배운 어휘" description="손잡이를 끌어 올리거나 눌러 보세요." snapPoints={['half', 'full']} snapIndex={index} onSnapIndexChange={setIndex} onRequestClose={() => setOpen(false)}>
        <List>
          {WORDS.map(([w, kana, ko]) => (
            <ListItem key={w} title={w!} description={`${kana} · ${ko}`} />
          ))}
        </List>
      </Sheet>
    </div>
  );
}

function SidePanelDemo() {
  const [open, setOpen] = useState(false);
  const [result, setResult] = useState('—');
  return (
    <div className="flex flex-col items-center gap-3">
      <Button variant="secondary" onClick={() => setOpen(true)}>
        어휘 상세 열기
      </Button>
      <p aria-live="polite" className="text-caption text-text-muted">
        {result}
      </p>
      <Sheet
        side="right"
        open={open}
        title="部活"
        description="ぶかつ · 부활동, 동아리"
        onRequestClose={(r) => {
          setResult(HOW[r]);
          setOpen(false);
        }}
      >
        <p className="text-body text-text-muted">첫 등장 학기 중학교 1학년 1학기. 이 어휘가 나오는 대사 9줄.</p>
      </Sheet>
    </div>
  );
}

const DRAWER = ['시작하기', '색', '글꼴', '움직임', '부품'];

function LeftDrawerDemo() {
  const [open, setOpen] = useState(false);
  const [result, setResult] = useState('—');
  return (
    <div className="flex flex-col items-center gap-3">
      <Button variant="secondary" onClick={() => setOpen(true)}>
        메뉴 열기
      </Button>
      <p aria-live="polite" className="text-caption text-text-muted">
        {result}
      </p>
      <Sheet
        side="left"
        open={open}
        title="문서 메뉴"
        onRequestClose={(r) => {
          setResult(HOW[r]);
          setOpen(false);
        }}
      >
        <List>
          {DRAWER.map((d) => (
            <ListItem
              key={d}
              title={d}
              onPress={() => {
                setResult(`${d} 열기`);
                setOpen(false);
              }}
            />
          ))}
        </List>
      </Sheet>
    </div>
  );
}

export default function SheetPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { Sheet } from '@tenseigo/ui/overlays/Sheet';" />

      <Section title="예제">
        <Example
          description="손잡이나 제목 줄을 잡고 끌어내리면 닫힙니다 (높이의 30% 또는 빠르게 튕기기). 끌 수 없을 때를 위해 손잡이는 누르면 닫히는 버튼이기도 합니다. 바깥 누르기와 Esc 도 닫습니다."
          code={{
            web: `<Sheet
  open={open}
  title="듣기 설정"
  description="대사 음성의 빠르기를 고르세요."
  showClose
  onRequestClose={(reason) => setOpen(false)}   // 'handle' | 'drag' | 'close' | 'outside' | 'escape'
  footer={<Button block size="lg" onClick={save}>저장</Button>}
>
  …
</Sheet>`,
            swift: `// 화면 뷰에 붙이는 수식어
.tSheet(
  isPresented: $open,
  title: "듣기 설정",
  description: "대사 음성의 빠르기를 고르세요.",
  showClose: true,
  onRequestClose: { reason in open = false },   // .handle · .drag · .close · .outside · .escape
  footer: { TButton("저장", size: .lg, block: true) { save() } }
) {
  …
}`,
            kotlin: `TSheet(
  open = open,
  title = "듣기 설정",
  description = "대사 음성의 빠르기를 고르세요.",
  showClose = true,
  onRequestClose = { reason -> open = false },   // Handle · Drag · Close · Outside · Escape
  footer = { TButton(text = "저장", size = TButtonSize.Lg, block = true, onPress = { save() }) },
  content = { … },
)`,
          }}
        >
          <SettingsDemo />
        </Example>

        <Example
          title="틀 안에 띄우기 · 버튼으로만 닫기"
          description="contained 는 화면이 아니라 가장 가까운 relative 부모 안에 띄웁니다 (휴대폰 틀 미리보기). dismissible={false} 면 바깥을 눌러도 살짝 튈 뿐 닫히지 않고, 손잡이를 그리지 않으며 끌리지도 않습니다(잡을 수 있어 보이지 않게) — 정답 시트(FeedbackSheet)의 바탕입니다."
          code={{
            web: `<div className="relative …">
  <Sheet contained dismissible={false} open={open} label="채점 결과"
    onRequestClose={() => setOpen(false)}
    footer={<Button block size="lg" data-autofocus onClick={next}>계속</Button>}>
    …
  </Sheet>
</div>`,
            swift: `ZStack {
  …
}
.tSheet(isPresented: $open, contained: true, dismissible: false, label: "채점 결과",
  onRequestClose: { _ in open = false },
  footer: { TButton("계속", size: .lg, block: true) { next() } }) {
  …
}`,
            kotlin: `Box {
  …
  TSheet(contained = true, dismissible = false, open = open, label = "채점 결과",
    onRequestClose = { open = false },
    footer = { TButton(text = "계속", size = TButtonSize.Lg, block = true, onPress = { next() }) },
    content = { … })
}`,
          }}
        >
          <PhoneDemo />
        </Example>
        <Example
          title="옆에서 나오는 패널 (웹)"
          description="side=&quot;right&quot; 는 오른쪽에서 나오는 같은 바탕의 패널입니다. 화면 높이를 다 쓰고 폭은 최대 560이며, 손잡이·끌기 대신 닫기(×)가 늘 있습니다. 백오피스에서 좁은 창일 때 상세 패널을 이것으로 띄웁니다. 바깥 누르기·Esc 도 닫고, 닫으면 포커스가 연 자리로 돌아갑니다."
          code={{
            web: `<Sheet side="right" open={open} title="部活" description="ぶかつ · 부활동, 동아리"
  onRequestClose={() => setOpen(false)}>
  …
</Sheet>`,
            swift: `// 앱은 아래 시트만 씁니다 — side=right 는 웹 넓은 화면(백오피스)용
// iPad 에서 필요하면 .inspector(isPresented: $open) { … }`,
            kotlin: `// 앱은 아래 시트만 씁니다 — side=right 는 웹 넓은 화면(백오피스)용`,
          }}
        >
          <SidePanelDemo />
        </Example>
        <Example
          title="왼쪽 서랍 (웹)"
          description="side=&quot;left&quot; 는 side=&quot;right&quot; 의 거울입니다. 왼쪽에서 나오고, 모서리는 오른쪽만 둥급니다. 높이·폭·닫기(×)·바깥 누르기·Esc·포커스 돌려주기는 오른쪽 패널과 같습니다. 문서 사이트처럼 좁은 창에서 옆 메뉴를 서랍으로 열 때 씁니다."
          code={{
            web: `<Sheet side="left" open={open} title="문서 메뉴" onRequestClose={() => setOpen(false)}>
  <List>…</List>
</Sheet>`,
            swift: `// 앱은 아래 시트만 씁니다 — side=left 는 웹 넓은 화면(문서 사이트)용
// iPad 에서 필요하면 NavigationSplitView 의 사이드바`,
            kotlin: `// 앱은 아래 시트만 씁니다 — side=left 는 웹 넓은 화면(문서 사이트)용
// 태블릿에서 필요하면 ModalNavigationDrawer`,
          }}
        >
          <LeftDrawerDemo />
        </Example>
        <Example
          title="멈춤 높이 (snapPoints)"
          description="snapPoints 를 주면 내용 길이와 상관없이 정해 둔 높이(절반 · 가장 높이 · 0–1 비율) 중 하나로 멈춥니다. 손잡이·제목 줄을 끌어 높이를 옮기고, 놓으면 가까운 높이로(빠르게 튕기면 그쪽 다음 높이로) 갑니다. 가장 낮은 높이에서 더 끌어내리면 닫힙니다. 손잡이를 누르면 다음 높이로 가므로(키보드는 Enter · ↑ ↓) 닫기(×)가 기본으로 보입니다. 동작 줄이기에서는 끌지 않고 손잡이로만 바꿉니다. 앱은 아이패드처럼 넓은 화면에서 시트가 가운데 창으로 떠 높이가 내용만큼이고 손잡이 대신 닫기(×)를 달아, snapPoints 를 쓰지 않습니다."
          code={{
            web: `<Sheet
  open={open}
  title="오늘 배운 어휘"
  snapPoints={['half', 'full']}
  snapIndex={index}                 // 비제어면 defaultSnapIndex
  onSnapIndexChange={setIndex}
  onRequestClose={() => setOpen(false)}
>
  …
</Sheet>`,
            swift: `.tSheet(isPresented: $open, title: "오늘 배운 어휘",
  snapPoints: [.half, .full], snapIndex: $index,   // presentationDetents([.medium, .large], selection:)
  onRequestClose: { _ in open = false }) {
  …
}`,
            kotlin: `TSheet(
  open = open,
  title = "오늘 배운 어휘",
  snapPoints = listOf(TSnapPoint.Half, TSnapPoint.Full),
  snapIndex = index,
  onSnapIndexChange = { index = it },
  onRequestClose = { open = false },
  content = { … },
)`,
          }}
        >
          <SnapDemo />
        </Example>
      </Section>

      <Section title="변형" description="그림은 각 변형이 떠 있는 모습입니다. 「열어 보기」로 실제 그 변형을 열어 닫는 방법을 시험해 보세요.">
        <VariantsDemo />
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
