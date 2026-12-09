import { Button } from '@tenseigo/ui/actions/Button';
import { IconButton } from '@tenseigo/ui/actions/IconButton';
import { toast } from '@tenseigo/ui/feedback/Toast';
import { TextField } from '@tenseigo/ui/inputs/TextField';
import { Popover } from '@tenseigo/ui/overlays/Popover';
import contract from '@tenseigo/ui/overlays/Popover.contract.json';
import { BookmarkPlus, MessageSquareText, Settings2 } from 'lucide-react';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';
import { MiniDialog, MiniPopover, MiniSheet } from './OverlayMinis.tsx';

export const meta: PageMeta = {
  title: 'Popover',
  category: 'overlays',
  order: 3,
  description: '버튼 옆에 붙는 작은 패널. 단어 뜻, 짧은 설정처럼 그 자리 내용을 보여 줍니다. 누르면 열리고 바깥 누름·Esc 로 닫히며, 화면을 막지 않습니다.',
  status: 'stable',
};

function WordDemo() {
  const [saved, setSaved] = useState(false);
  return (
    <p className="text-body">
      내일 체육관에서{' '}
      <Popover
        title={
          <>
            <span className="jp">先輩</span> <span className="text-caption font-normal text-text-muted">せんぱい · 센파이</span>
          </>
        }
        trigger={(p) => (
          <button
            {...p}
            type="button"
            className="jp hit-area cursor-pointer rounded-sm px-0.5 text-accent-strong underline decoration-dotted underline-offset-4 outline-offset-2 focus-visible:outline-2 focus-visible:outline-focus"
          >
            先輩
          </button>
        )}
      >
        {(close) => (
          <>
            <p>선배 — 학교·동아리에 먼저 들어온 사람. 이름 뒤에 붙여 부르기도 해요 (大地先輩).</p>
            <Button
              size="sm"
              variant="secondary"
              leadingIcon={BookmarkPlus}
              className="mt-3"
              onClick={() => {
                setSaved(true);
                close();
              }}
            >
              {saved ? '단어장에 있어요' : '단어장에 넣기'}
            </Button>
          </>
        )}
      </Popover>
      이 기다려요.
    </p>
  );
}

/** 의견 보내기 — 버튼 옆 작은 칸에 쓰고 보낸다. 보내면 닫고 토스트로 알린다. 열면 첫 칸(여러 줄 칸)에 포커스 */
function FeedbackDemo() {
  const [text, setText] = useState('');
  return (
    <Popover
      title="의견 보내기"
      align="end"
      trigger={(p) => (
        <Button {...p} variant="secondary" leadingIcon={MessageSquareText}>
          의견 보내기
        </Button>
      )}
    >
      {(close) => (
        <form
          className="flex w-72 max-w-full flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (!text.trim()) return;
            setText('');
            close();
            toast.success('의견을 보냈어요. 고마워요.');
          }}
        >
          <TextField variant="multiline" label="의견" hideLabel rows={3} maxRows={6} reserveHelp={false} placeholder="불편한 점이나 바라는 점을 적어 주세요" value={text} onValueChange={setText} />
          <div className="flex justify-end gap-2">
            <Button size="sm" variant="ghost" type="button" onClick={close}>
              취소
            </Button>
            <Button size="sm" type="submit" disabled={!text.trim()}>
              보내기
            </Button>
          </div>
        </form>
      )}
    </Popover>
  );
}

/** 트리거가 고른 값을 보여 주는 꼴 — 열림 · 닫힘은 트리거가 받은 속성(aria-expanded)이 알린다 */
function TriggerValueDemo() {
  const [choice, setChoice] = useState('보통');
  return (
    <Popover
      label="글자 크기"
      trigger={(p) => (
        <Button {...p} variant="secondary">
          글자 크기 {choice}
        </Button>
      )}
    >
      {(close) => (
        <div className="flex gap-2">
          {['작게', '보통', '크게'].map((v) => (
            <Button
              key={v}
              size="sm"
              variant={v === choice ? 'primary' : 'ghost'}
              onClick={() => {
                setChoice(v);
                close();
              }}
            >
              {v}
            </Button>
          ))}
        </div>
      )}
    </Popover>
  );
}

export default function PopoverPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { Popover } from '@tenseigo/ui/overlays/Popover';" />

      <Section title="예제">
        <Example
          description="밑줄 친 단어를 누르면 뜻이 열립니다. 바깥을 누르거나 Esc 를 누르면 닫히고, Esc 로 닫으면 포커스가 단어로 돌아옵니다. 마우스를 올리는 것만으로는 열리지 않습니다(터치 우선)."
          code={{
            web: `<Popover
  title="先輩"
  trigger={(p) => <button {...p}>先輩</button>}
>
  {(close) => (
    <>
      <p>선배 — 학교·동아리에 먼저 들어온 사람.</p>
      <Button size="sm" onClick={() => { save(); close(); }}>단어장에 넣기</Button>
    </>
  )}
</Popover>`,
            swift: `TPopover(title: "先輩") { close in
  Text("선배 — 학교·동아리에 먼저 들어온 사람.")
  TButton("단어장에 넣기", size: .sm) { save(); close() }
} trigger: { toggle in
  Button("先輩") { toggle() }
}`,
            kotlin: `TPopover(
  title = "先輩",
  trigger = { toggle -> Text(text = "先輩", modifier = Modifier.clickable(onClick = toggle)) },
  content = { close ->
    Text(text = "선배 — 학교·동아리에 먼저 들어온 사람.")
    TButton(text = "단어장에 넣기", size = TButtonSize.Sm, onPress = { save(); close() })
  },
)`,
          }}
        >
          <WordDemo />
        </Example>

        <Example
          title="자리 — 아래 우선, 모자라면 위로"
          description="placement 는 원하는 쪽일 뿐입니다. 아래에 자리가 모자라면 위로 뒤집고, 좌우는 화면 가장자리 12 안으로 당깁니다 (세 플랫폼 공통 규칙)."
          code={{
            web: `<Popover placement="bottom" align="start" label="표시 설정" trigger={(p) => <IconButton {...p} label="표시 설정" icon={Settings2} />}>…</Popover>`,
            swift: `TPopover(placement: .bottom, align: .start, label: "표시 설정") { _ in … } trigger: { toggle in
  TIconButton("표시 설정", icon: .settings2) { toggle() }
}`,
            kotlin: `TPopover(placement = TPopoverPlacement.Bottom, align = TPopoverAlign.Start, label = "표시 설정",
  trigger = { toggle -> TIconButton(label = "표시 설정", icon = TIcons.Settings2, onPress = toggle) },
  content = { … })`,
          }}
        >
          {(['start', 'center', 'end'] as const).map((align) => (
            <Popover key={align} align={align} label={`align ${align}`} trigger={(p) => <Button {...p} variant="secondary" size="sm">{`align="${align}"`}</Button>}>
              앵커의 {align === 'start' ? '왼쪽' : align === 'end' ? '오른쪽' : '가운데'}에 맞춥니다.
            </Popover>
          ))}
          <Popover placement="top" label="위에 열기" trigger={(p) => <IconButton {...p} variant="outline" label="표시 설정 (위로 열기)" icon={Settings2} />}>
            placement="top" — 위에 자리가 없으면 아래로 뒤집힙니다.
          </Popover>
        </Example>

        <Example
          title="트리거가 고른 값을 보여 줄 때"
          description="트리거는 열림 · 닫힘을 「펼쳐짐」 · 「접힘」으로 읽어 줍니다. 웹은 trigger 가 받는 속성(aria-expanded)을 펼쳐 넣으면 되고, 앱은 트리거가 버튼 하나면 저절로 붙습니다. 고른 값처럼 트리거가 자기 값을 읽어 줘야 하면 앱은 열림(isOpen)도 받아 그 값에 함께 싣습니다."
          code={{
            web: `<Popover label="글자 크기" trigger={(p) => <Button {...p} variant="secondary">글자 크기 {choice}</Button>}>
  {(close) => …}
</Popover>`,
            swift: `TPopover(label: "글자 크기") { close in
  …
} trigger: { toggle, isOpen in
  TButton("글자 크기 \\(choice)", variant: .secondary) { toggle() }
    .accessibilityLabel("글자 크기")
    .accessibilityValue("\\(choice), \\(isOpen ? ts.messages.ui.accordionExpanded : ts.messages.ui.accordionCollapsed)")
}`,
            kotlin: `TPopover(label = "글자 크기",
  trigger = { toggle, expanded ->
    TButton(text = "글자 크기 $choice", variant = TButtonVariant.Secondary, onPress = toggle,
      modifier = Modifier.semantics { stateDescription = if (expanded) "펼쳐짐" else "접힘" })
  },
  content = { close -> … })`,
          }}
        >
          <TriggerValueDemo />
        </Example>
      </Section>

      <Section title="만들어 쓰는 예">
        <Example
          title="의견 보내기"
          description="화면을 막지 않고 그 자리에서 짧은 글을 받을 때 Popover 안에 여러 줄 칸을 둡니다. 열면 칸에 바로 포커스가 가고, 보내면 닫은 뒤 Toast 로 알립니다. 사진 첨부처럼 내용이 길어지면 Sheet 로 바꿉니다."
          code={{
            web: `<Popover
  title="의견 보내기"
  align="end"
  trigger={(p) => <Button {...p} variant="secondary" leadingIcon={MessageSquareText}>의견 보내기</Button>}
>
  {(close) => (
    <form onSubmit={(e) => { e.preventDefault(); send(text); close(); toast.success('의견을 보냈어요. 고마워요.'); }}>
      <TextField variant="multiline" label="의견" hideLabel rows={3} value={text} onValueChange={setText}
        placeholder="불편한 점이나 바라는 점을 적어 주세요" />
      <Button size="sm" variant="ghost" type="button" onClick={close}>취소</Button>
      <Button size="sm" type="submit" disabled={!text.trim()}>보내기</Button>
    </form>
  )}
</Popover>`,
            swift: `// 앱은 좁아서 Popover 대신 아래 시트 — 같은 문구 · 같은 순서
TButton("의견 보내기", variant: .secondary, leadingIcon: .messageSquare) { open = true }
  .tSheet(isPresented: $open, title: "의견 보내기") {
    TTextField("의견", variant: .multiline, value: $text, placeholder: "불편한 점이나 바라는 점을 적어 주세요", hideLabel: true)
    TButton("보내기") { send(text); open = false }.disabled(text.isEmpty)
  }`,
            kotlin: `// 앱은 좁아서 Popover 대신 아래 시트 — 같은 문구 · 같은 순서
TButton(text = "의견 보내기", variant = TButtonVariant.Secondary, onPress = { open = true })
TSheet(open = open, title = "의견 보내기", onRequestClose = { open = false }) {
  TTextField(label = "의견", value = text, onValueChange = { text = it }, variant = TTextFieldVariant.Multiline, hideLabel = true,
    placeholder = "불편한 점이나 바라는 점을 적어 주세요")
  TButton(text = "보내기", enabled = text.isNotBlank(), onPress = { send(text); open = false })
}`,
          }}
        >
          <FeedbackDemo />
        </Example>
      </Section>

      <Section title="언제 무엇을">
        <VariantGrid columns={3}>
          <Variant label="Popover" note="그 자리 · 화면 안 막음">
            <div className="flex flex-col items-center gap-2.5">
              <MiniPopover />
              <span className="text-caption text-text-muted">단어 뜻 · 짧은 설정</span>
            </div>
          </Variant>
          <Variant label="Dialog" note="화면 막음 · 결정 받기">
            <div className="flex flex-col items-center gap-2.5">
              <MiniDialog />
              <span className="text-caption text-text-muted">그만둘까요? · 지울까요?</span>
            </div>
          </Variant>
          <Variant label="Sheet" note="아래에서 · 긴 내용">
            <div className="flex flex-col items-center gap-2.5">
              <MiniSheet />
              <span className="text-caption text-text-muted">설정 목록 · 정답 시트</span>
            </div>
          </Variant>
        </VariantGrid>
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
