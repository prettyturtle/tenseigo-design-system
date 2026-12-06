import { Button } from '@tenseigo/ui/actions/Button';
import { IconButton } from '@tenseigo/ui/actions/IconButton';
import { Menu, type MenuEntry } from '@tenseigo/ui/overlays/Menu';
import contract from '@tenseigo/ui/overlays/Menu.contract.json';
import { ArrowDownUp, BookmarkPlus, Ellipsis, Eye, Flag, ImageDown, Link2, Share2, Trash2, Volume2 } from 'lucide-react';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'Menu',
  category: 'overlays',
  order: 4,
  description: '버튼을 누르면 펼쳐지는 행동 목록(드롭다운). 항목은 44 높이이고, 고르면 닫히며 포커스는 연 버튼으로 돌아갑니다. 하나 고르기 메뉴(정렬 순서)도 됩니다.',
  status: 'stable',
};

const ACTIONS: MenuEntry[] = [
  { value: 'replay', label: '다시 듣기', icon: Volume2 },
  { value: 'save', label: '단어장에 넣기', icon: BookmarkPlus },
  { value: 'report', label: '문제 신고', icon: Flag },
  'separator',
  { value: 'delete', label: '이 기록 지우기', icon: Trash2, danger: true },
];
const LABELS: Record<string, string> = { replay: '다시 듣기', save: '단어장에 넣기', report: '문제 신고', delete: '이 기록 지우기' };
const SORTS = [
  { value: 'recent', label: '최근 순' },
  { value: 'kana', label: '가나다 순' },
  { value: 'missed', label: '많이 틀린 순' },
];

function ActionsDemo() {
  const [last, setLast] = useState('—');
  return (
    <div className="flex flex-col items-center gap-3">
      <Menu label="더 보기" items={ACTIONS} onSelect={(v) => setLast(LABELS[v] ?? v)} trigger={(p) => <IconButton {...p} label="더 보기" icon={Ellipsis} variant="outline" />} />
      <p aria-live="polite" className="text-caption text-text-muted">
        고른 항목: {last}
      </p>
    </div>
  );
}

function SortDemo() {
  const [sort, setSort] = useState('recent');
  return (
    <Menu
      label="정렬"
      align="start"
      items={SORTS}
      selectedValue={sort}
      onSelect={setSort}
      trigger={(p) => (
        <Button {...p} variant="secondary" leadingIcon={ArrowDownUp}>
          {/* 라벨이 바뀌어도 버튼 폭이 그대로이도록 가장 긴 라벨의 자리를 잡아 둔다 */}
          <span className="inline-grid">
            {SORTS.map((s) => (
              <span key={s.value} aria-hidden={s.value !== sort} className={s.value === sort ? '[grid-area:1/1]' : 'invisible [grid-area:1/1]'}>
                {s.label}
              </span>
            ))}
          </span>
        </Button>
      )}
    />
  );
}

function ViewDemo() {
  const [on, setOn] = useState<Record<string, boolean>>({ reading: true, meaning: true, jaOnly: false });
  const items: MenuEntry[] = [
    { value: 'reading', label: '읽는 법', type: 'checkbox', checked: on.reading },
    { value: 'meaning', label: '뜻', type: 'checkbox', checked: on.meaning },
    'separator',
    { value: 'jaOnly', label: '日本語だけ', lang: 'ja', type: 'checkbox', checked: on.jaOnly },
  ];
  return (
    <div className="flex flex-col items-center gap-3">
      <Menu
        label="보기"
        align="start"
        items={items}
        onSelect={(v) => setOn((o) => ({ ...o, [v]: !o[v] }))}
        trigger={(p) => (
          <Button {...p} variant="secondary" leadingIcon={Eye}>
            보기
          </Button>
        )}
      />
      <p aria-live="polite" className="text-caption text-text-muted">
        켜짐: {[on.reading && '읽는 법', on.meaning && '뜻', on.jaOnly && '日本語だけ'].filter(Boolean).join(' · ') || '없음'}
      </p>
    </div>
  );
}

const SHARE: MenuEntry[] = [
  { value: 'link', label: '링크 복사', icon: Link2, description: '받은 사람은 앱에서 이 장면을 열어요' },
  { value: 'image', label: '그림으로 저장', icon: ImageDown, description: '대사와 인물을 한 장에 담아요' },
];

function PhoneDemo() {
  const [last, setLast] = useState('—');
  return (
    <div className="flex flex-col items-center gap-3">
      <Menu
        label="공유"
        presentation="sheet"
        items={SHARE}
        onSelect={(v) => setLast(v === 'link' ? '링크 복사' : '그림으로 저장')}
        trigger={(p) => (
          <Button {...p} variant="secondary" leadingIcon={Share2}>
            공유
          </Button>
        )}
      />
      <p aria-live="polite" className="text-caption text-text-muted">
        고른 항목: {last}
      </p>
    </div>
  );
}

export default function MenuPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { Menu } from '@tenseigo/ui/overlays/Menu';" />

      <Section title="예제">
        <Example
          description="누르면 열리고 첫 항목에 포커스가 갑니다. ↑ ↓ 로 옮기고 Enter 로 고르며, Esc·바깥 누름으로 닫힙니다. 되돌리기 어려운 항목은 빨간 글자로 맨 아래 묶음에 둡니다."
          code={{
            web: `<Menu
  label="더 보기"
  items={[
    { value: 'replay', label: '다시 듣기', icon: Volume2 },
    { value: 'save', label: '단어장에 넣기', icon: BookmarkPlus },
    'separator',
    { value: 'delete', label: '이 기록 지우기', icon: Trash2, danger: true },
  ]}
  onSelect={(value) => …}
  trigger={(p) => <IconButton {...p} label="더 보기" icon={Ellipsis} />}
/>`,
            swift: `TMenu(
  label: "더 보기",
  items: [
    .item(value: "replay", label: "다시 듣기", icon: TIcon.volume2),
    .item(value: "save", label: "단어장에 넣기", icon: TIcon.bookmarkPlus),
    .separator,
    .item(value: "delete", label: "이 기록 지우기", icon: TIcon.trash2, danger: true),
  ],
  onSelect: { value in … },
  trigger: { toggle in TIconButton(label: "더 보기", icon: TIcon.ellipsis) { toggle() } }
)`,
            kotlin: `TMenu(
  label = "더 보기",
  items = listOf(
    TMenuEntry.Item(value = "replay", label = "다시 듣기", icon = TIcons.Volume2),
    TMenuEntry.Item(value = "save", label = "단어장에 넣기", icon = TIcons.BookmarkPlus),
    TMenuEntry.Separator,
    TMenuEntry.Item(value = "delete", label = "이 기록 지우기", icon = TIcons.Trash2, danger = true),
  ),
  onSelect = { value -> … },
  trigger = { toggle -> TIconButton(label = "더 보기", icon = TIcons.Ellipsis, onPress = toggle) },
)`,
          }}
        >
          <ActionsDemo />
        </Example>

        <Example
          title="하나 고르기"
          description="selectedValue 를 주면 고른 항목에 체크가 붙고, 열 때 그 항목으로 포커스가 갑니다. 고른 값은 부모 상태입니다."
          code={{
            web: `<Menu label="정렬" items={SORTS} selectedValue={sort} onSelect={setSort}
  trigger={(p) => <Button {...p} variant="secondary" leadingIcon={ArrowDownUp}>{label}</Button>} />`,
            swift: `TMenu(label: "정렬", items: sorts, selectedValue: sort, onSelect: { sort = $0 },
  trigger: { toggle in TButton(label, variant: .secondary, leadingIcon: TIcon.arrowDownUp) { toggle() } })`,
            kotlin: `TMenu(label = "정렬", items = sorts, selectedValue = sort, onSelect = { sort = it },
  trigger = { toggle -> TButton(text = label, variant = TButtonVariant.Secondary, leadingIcon = TIcons.ArrowDownUp, onPress = toggle) })`,
          }}
        >
          <SortDemo />
        </Example>

        <Example
          title="켜고 끄는 항목 · 항목 언어"
          description="항목에 type: 'checkbox' 를 주면 켜고 끄는 항목(menuitemcheckbox)이 됩니다. 켜짐은 checked 로 부모가 정하고, 눌러도 메뉴가 닫히지 않아 여러 개를 이어서 바꿀 수 있습니다(Esc · 바깥 누르기로 닫기). lang 을 주면 이름에 언어가 붙어 읽기 프로그램이 그 언어로 읽습니다. 넘기지 않으면 지금과 같습니다."
          code={{
            web: `<Menu
  label="보기"
  items={[
    { value: 'reading', label: '읽는 법', type: 'checkbox', checked: on.reading },
    { value: 'meaning', label: '뜻', type: 'checkbox', checked: on.meaning },
    'separator',
    { value: 'jaOnly', label: '日本語だけ', lang: 'ja', type: 'checkbox', checked: on.jaOnly },
  ]}
  onSelect={(v) => setOn((o) => ({ ...o, [v]: !o[v] }))}   // 메뉴는 열린 채로
  trigger={(p) => <Button {...p} variant="secondary" leadingIcon={Eye}>보기</Button>}
/>`,
            swift: `TMenu(label: "보기", items: [
    .toggle(value: "reading", label: "읽는 법", isOn: $reading),   // Toggle — 메뉴가 닫히지 않는다
    .toggle(value: "meaning", label: "뜻", isOn: $meaning),
    .separator,
    .toggle(value: "jaOnly", label: "日本語だけ", lang: "ja", isOn: $jaOnly),
  ], trigger: { toggle in TButton("보기", variant: .secondary, leadingIcon: TIcon.eye) { toggle() } })`,
            kotlin: `TMenu(label = "보기", items = listOf(
    TMenuEntry.Check(value = "reading", label = "읽는 법", checked = reading, onCheckedChange = { reading = it }),
    TMenuEntry.Check(value = "meaning", label = "뜻", checked = meaning, onCheckedChange = { meaning = it }),
    TMenuEntry.Separator,
    TMenuEntry.Check(value = "jaOnly", label = "日本語だけ", lang = "ja", checked = jaOnly, onCheckedChange = { jaOnly = it }),
  ), trigger = { toggle -> TButton(text = "보기", variant = TButtonVariant.Secondary, leadingIcon = TIcons.Eye, onPress = toggle) })`,
          }}
        >
          <ViewDemo />
        </Example>

        <Example
          title="휴대폰에서는 아래 시트로 · 항목 설명"
          description="presentation=&quot;auto&quot; 를 주면 휴대폰(손가락 화면 · 640 보다 좁은 화면)에서는 버튼 옆 대신 아래 시트(ActionSheet 모양, 맨 아래 「취소」)로 엽니다. 화면이 뜬 뒤에 정하므로 서버가 그린 첫 화면은 늘 같습니다. 이 예제는 넓은 화면에서도 보이게 presentation=&quot;sheet&quot; 로 고정했습니다. 시트는 손가락이나 마우스로 열면 항목이 아니라 시트에 포커스를 두어, 포커스 선이 항목을 이미 고른 것처럼 보이지 않습니다. 키보드(Enter · Space)로 열면 첫 항목에 포커스가 가고, 손가락으로 연 뒤에도 ↓ 를 누르면 항목으로 들어갑니다(Tab 은 손잡이를 거쳐). iOS VoiceOver · Android TalkBack 으로 열면 손가락으로 연 것과 같이 시트에 포커스가 가고, 다음 항목으로 넘기면 첫 항목입니다. description 을 주면 이름 아래 한 줄 설명이 붙습니다."
          code={{
            web: `<Menu
  label="공유"
  presentation="auto"        // 기본은 'popover' — 지금과 같다
  items={[
    { value: 'link', label: '링크 복사', icon: Link2, description: '받은 사람은 앱에서 이 장면을 열어요' },
    { value: 'image', label: '그림으로 저장', icon: ImageDown, description: '대사와 인물을 한 장에 담아요' },
  ]}
  onSelect={(value) => …}
  trigger={(p) => <Button {...p} variant="secondary" leadingIcon={Share2}>공유</Button>}
/>`,
            swift: `TMenu(label: "공유", presentation: .auto, items: [
    .item(value: "link", label: "링크 복사", icon: TIcon.link2, description: "받은 사람은 앱에서 이 장면을 열어요"),
    .item(value: "image", label: "그림으로 저장", icon: TIcon.imageDown, description: "대사와 인물을 한 장에 담아요"),
  ], onSelect: { value in … },
  trigger: { toggle in TButton("공유", variant: .secondary, leadingIcon: TIcon.share2) { toggle() } })`,
            kotlin: `TMenu(label = "공유", presentation = TPresentation.Auto, items = listOf(
    TMenuEntry.Item(value = "link", label = "링크 복사", icon = TIcons.Link2, description = "받은 사람은 앱에서 이 장면을 열어요"),
    TMenuEntry.Item(value = "image", label = "그림으로 저장", icon = TIcons.ImageDown, description = "대사와 인물을 한 장에 담아요"),
  ), onSelect = { value -> … },
  trigger = { toggle -> TButton(text = "공유", variant = TButtonVariant.Secondary, leadingIcon = TIcons.Share2, onPress = toggle) })`,
          }}
        >
          <PhoneDemo />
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
