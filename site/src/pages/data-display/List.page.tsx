import { IconButton } from '@tenseigo/ui/actions/IconButton';
import { Avatar } from '@tenseigo/ui/data-display/Avatar';
import { DescriptionList } from '@tenseigo/ui/data-display/DescriptionList';
import { Divider } from '@tenseigo/ui/data-display/Divider';
import { Image } from '@tenseigo/ui/data-display/Image';
import { List, ListItem } from '@tenseigo/ui/data-display/List';
import { Price } from '@tenseigo/ui/data-display/Price';
import contract from '@tenseigo/ui/data-display/List.contract.json';
import { SwipeActions, SwipeGroup } from '@tenseigo/ui/data-display/SwipeActions';
import { Tag } from '@tenseigo/ui/data-display/Tag';
import { Badge } from '@tenseigo/ui/feedback/Badge';
import { Indicator } from '@tenseigo/ui/feedback/Indicator';
import { toast } from '@tenseigo/ui/feedback/Toast';
import { Icon } from '@tenseigo/ui/icons/Icon';
import { Checkbox } from '@tenseigo/ui/inputs/Checkbox';
import { NumberStepper } from '@tenseigo/ui/inputs/NumberStepper';
import { Switch } from '@tenseigo/ui/inputs/Switch';
import { formatMoney } from '@tenseigo/ui/lib/format';
import { Bell, Check, LogOut, MailOpen, Target, Trash2, Type, Volume2, X } from 'lucide-react';
import { useState, type MouseEvent } from 'react';
import { asset, ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';
import { CharacterFace } from './CharacterFace.tsx';
import { DemoAgo } from './DemoAgo.tsx';

export const meta: PageMeta = {
  title: 'List',
  category: 'data-display',
  order: 4,
  description: '한 줄씩 쌓는 목록 (설정, 단어장, 장면 목록). 앞 칸 · 제목 · 설명 · 뒤 칸 · ›. 눌리면 바탕만 옅게 어두워져 크기가 그대로입니다.',
  status: 'stable',
};

const SCRIPTS = [
  { id: 'hira', title: '히라가나만', description: 'あいさつ' },
  { id: 'furi', title: '한자 + 후리가나', description: '挨拶 위에 あいさつ' },
  { id: 'kanji', title: '한자만', description: '挨拶' },
];

function ScriptPicker() {
  const [v, setV] = useState('furi');
  return (
    <List header="글자 표시" footer="문제를 풀 때는 이 설정과 관계없이 후리가나를 가릴 수 있어요." className="w-full max-w-md">
      {SCRIPTS.map((s) => (
        <ListItem
          key={s.id}
          title={s.title}
          description={s.description}
          selected={v === s.id}
          onPress={() => setV(s.id)}
          trailing={<Icon icon={Check} size={20} className={v === s.id ? 'text-accent-strong' : 'invisible'} />}
        />
      ))}
    </List>
  );
}

const go = (what: string) => () => toast(`${what} 화면으로`, { id: 'list' });

const CHATS = [
  { id: 'sakura', name: '사쿠라', last: '내일 아침 조회 전에 같이 연습할래?', ago: 3 * 60_000, unread: 2, online: true, hair: 'fill-accent' },
  { id: 'daichi', name: '다이치 선배', last: '연습 끝나고 잠깐 볼 수 있어? 동아리 견학 이야기 좀 하자.', ago: 2 * 3600_000, unread: 0, online: true, hair: 'fill-text' },
  { id: 'tanaka', name: '다나카 선생님', last: '숙제는 금요일까지 내 주세요.', ago: 26 * 3600_000, unread: 1, online: false, hair: 'fill-text-muted' },
];

/** 대화 목록 — 줄을 밀면 읽음 표시 · 삭제, 마우스·키보드로는 줄 끝 「더 보기」 */
function ChatList() {
  const [chats, setChats] = useState(CHATS);
  const setUnread = (id: string, unread: number) => setChats((cs) => cs.map((c) => (c.id === id ? { ...c, unread } : c)));
  return (
    <SwipeGroup>
      <List header="대화" className="w-full max-w-md">
        {chats.map((c) => (
          // SwipeActions 가 목록의 한 줄(li)이고, 그 안의 줄 모양은 ListItem(as="div") 으로 — 줄마다 「목록, 1개」로 읽히지 않게
          <SwipeActions
            key={c.id}
            as="li"
            label={`${c.name} 대화`}
            className="border-b border-border last:border-b-0"
            fullSwipe
            leading={[
              c.unread > 0
                ? { id: 'read', label: '읽음으로 표시', icon: MailOpen, tone: 'accent', onAction: () => setUnread(c.id, 0) }
                : { id: 'unread', label: '읽지 않음으로 표시', icon: Bell, tone: 'accent', onAction: () => setUnread(c.id, 1) },
            ]}
            trailing={[{ id: 'delete', label: '삭제', icon: Trash2, tone: 'danger', onAction: () => setChats((cs) => cs.filter((x) => x.id !== c.id)) }]}
          >
            <ListItem
              as="div"
              leading={
                <Indicator label="접속 중" tone="success" placement="bottom-end" hidden={!c.online}>
                  <Avatar name={c.name} image={<CharacterFace hair={c.hair} />} decorative />
                </Indicator>
              }
              title={c.name}
              description={<span className="block truncate">{c.last}</span>}
              trailing={
                <span className="flex flex-col items-end gap-1">
                  <DemoAgo ms={c.ago} className="text-caption text-text-subtle" />
                  {c.unread > 0 ? <Badge count={c.unread} tone="danger" label={`읽지 않은 메시지 ${c.unread}개`} /> : <span className="h-5" />}
                </span>
              }
              onPress={() => {
                setUnread(c.id, 0);
                toast(`${c.name} 대화를 열어요`, { id: 'list' });
              }}
            />
          </SwipeActions>
        ))}
      </List>
    </SwipeGroup>
  );
}

// 문서 안 예시 링크 — 다른 화면으로 가는 대신 알림만 띄운다
const stay = (what: string) => (e: MouseEvent) => {
  e.preventDefault();
  toast(what, { id: 'list' });
};

// 장바구니 예 — 선물 이용권 · 직업 팩. 이름 · 값은 예제
const CART_START = [
  { id: 'plus', name: 'Plus 1개월 선물 이용권', src: asset('/characters/sakura.png'), price: 12900, qty: 2, on: true },
  { id: 'dev', name: '직업 팩 · 개발자', src: asset('/characters/kenta.png'), price: 23900, original: 29900, qty: 1, on: true },
  { id: 'cheer', name: '꾸미기 · 다이치 응원단 옷', src: asset('/characters/daichi.png'), price: 1900, qty: 1, on: false },
];
const won = (n: number) => formatMoney(n, { locale: 'ko-KR', currency: 'KRW', display: 'suffix' });

/** 장바구니 줄 + 주문 금액 — 고른 줄만 더한다. 수량이 1 일 때 − 자리가 삭제가 된다(NumberStepper onRemove) */
function Cart() {
  const [items, setItems] = useState(CART_START);
  const set = (id: string, patch: Partial<(typeof CART_START)[number]>) => setItems((cur) => cur.map((i) => (i.id === id ? { ...i, ...patch } : i)));
  const remove = (id: string) => setItems((cur) => cur.filter((i) => i.id !== id));
  const picked = items.filter((i) => i.on);
  const listPrice = picked.reduce((n, i) => n + (i.original ?? i.price) * i.qty, 0);
  const total = picked.reduce((n, i) => n + i.price * i.qty, 0);
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <Checkbox
        label={`전체 선택 (${picked.length}/${items.length})`}
        checked={items.length > 0 && picked.length === items.length}
        indeterminate={picked.length > 0 && picked.length < items.length}
        onCheckedChange={(v) => setItems((cur) => cur.map((i) => ({ ...i, on: v })))}
      />
      <List>
        {items.map((i) => (
          <ListItem
            key={i.id}
            leading={
              <span className="flex items-center gap-3">
                <Checkbox label={<span className="sr-only">{i.name} 선택</span>} checked={i.on} onCheckedChange={(v) => set(i.id, { on: v })} />
                <span className="block w-14">
                  <Image src={i.src} alt="" ratio="1/1" objectPosition="top" />
                </span>
              </span>
            }
            title={i.name}
            description={
              <span className="mt-1 flex flex-wrap items-center justify-between gap-2">
                <Price size="sm" amount={i.price} original={i.original} />
                <NumberStepper label={`${i.name} 수량`} hideLabel min={1} max={10} value={i.qty} onValueChange={(v) => set(i.id, { qty: v })} onRemove={() => remove(i.id)} reserveHelp={false} />
              </span>
            }
            trailingAction={<IconButton label={`${i.name} 삭제`} icon={X} size="sm" variant="ghost" onClick={() => remove(i.id)} />}
          />
        ))}
      </List>
      <div className="rounded-lg bg-surface p-4 shadow-[inset_0_0_0_1px_var(--color-border)]">
        <DescriptionList
          density="compact"
          items={[
            { label: '상품 금액', value: won(listPrice) },
            { label: '할인 금액', value: won(total - listPrice) },
          ]}
        />
        <Divider className="my-3" />
        <div className="flex items-baseline justify-between gap-3">
          <span className="text-label font-semibold text-text">결제 금액</span>
          <Price amount={total} />
        </div>
      </div>
    </div>
  );
}

export default function ListPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { List, ListItem } from '@tenseigo/ui/data-display/List';" />

      <Section title="예제">
        <Example
          title="설정 화면"
          description="줄 사이 선은 글자 시작점부터 그어지고(앞 아이콘 아래는 비움), 다른 화면으로 넘어가는 줄은 › 를 붙입니다."
          code={{
            web: `<List header="학습">
  <ListItem leading={<Icon icon={Target} />} title="학습 목표" trailing="하루 15분" chevron onPress={…} />
  <ListItem leading={<Icon icon={Bell} />} title="알림" description="매일 저녁 8시" chevron onPress={…} />
</List>
<List>
  <ListItem leading={<Icon icon={LogOut} />} title="로그아웃" destructive onPress={…} />
</List>`,
            swift: `TList(header: "학습") {
  TListItem("학습 목표", leading: { TIcon.target }, trailing: { Text("하루 15분") }, chevron: true) { … }
  TListItem("알림", description: "매일 저녁 8시", leading: { TIcon.bell }, chevron: true) { … }
}
TList {
  TListItem("로그아웃", leading: { TIcon.logOut }, destructive: true) { … }
}`,
            kotlin: `TList(header = "학습") {
  TListItem(title = "학습 목표", leading = { TIcon(icon = TIcons.Target) }, trailing = { Text("하루 15분") }, chevron = true, onPress = { … })
  TListItem(title = "알림", description = "매일 저녁 8시", leading = { TIcon(icon = TIcons.Bell) }, chevron = true, onPress = { … })
}
TList {
  TListItem(title = "로그아웃", leading = { TIcon(icon = TIcons.LogOut) }, destructive = true, onPress = { … })
}`,
          }}
        >
          <div className="flex w-full max-w-md flex-col gap-6">
            <List header="학습">
              <ListItem leading={<Icon icon={Target} />} title="학습 목표" trailing="하루 15분" chevron onPress={go('학습 목표')} />
              <ListItem leading={<Icon icon={Bell} />} title="알림" description="매일 저녁 8시" chevron onPress={go('알림')} />
              <ListItem leading={<Icon icon={Type} />} title="글자 표시" trailing="한자 + 후리가나" chevron onPress={go('글자 표시')} />
              <ListItem leading={<Icon icon={Volume2} />} title="소리" trailing={<Tag size="sm" tone="accent">ゆっくり</Tag>} chevron onPress={go('소리')} />
            </List>
            <List>
              <ListItem leading={<Icon icon={LogOut} />} title="로그아웃" destructive onPress={() => toast('로그아웃 확인은 Dialog(위험)로', { id: 'list' })} />
            </List>
          </div>
        </Example>
        <Example
          title="긴 값"
          description="뒤 칸에 문자열이나 숫자로 준 값이 줄에 다 들어가지 않으면 끝을 말줄임표로 자릅니다. 제목은 가장 긴 어절보다 좁아지지 않고(제목 · 값 칸 폭의 절반까지), › 는 늘 다 보입니다. 잘린 값은 마우스를 올리면 툴팁으로 전체를 보이고, 화면 낭독기는 처음부터 끝까지 읽습니다. 줄어드는 것은 문자열 · 숫자 값뿐입니다. <>{n}개</> 처럼 JSX 로 준 값과 태그 · 스위치 · 배지 같은 부품은 줄이지 않으므로, 길어질 수 있는 값은 문자열로 넘깁니다."
          code={{
            web: `<List header="프로필">
  <ListItem title="소속" trailing={profile.team} chevron onPress={…} />
  <ListItem title="이메일" trailing={profile.email} chevron onPress={…} />
  <ListItem title="수업 시작 10분 전에 알림 받기" trailing={<Switch label="수업 알림" hideLabel checked={on} onCheckedChange={setOn} />} />
</List>`,
            swift: `TList(header: "프로필") {
  // 글자 값은 한 줄로, 넘치면 끝을 말줄임 — 제목은 가장 긴 어절(제목 · 값 칸 폭의 절반까지) 아래로 줄지 않는다
  TListItem("소속", trailing: { Text(profile.team) }, chevron: true) { … }
  TListItem("이메일", trailing: { Text(profile.email) }, chevron: true) { … }
  TListItem("수업 시작 10분 전에 알림 받기", trailing: { TSwitch("수업 알림", checked: $notify, hideLabel: true) })
}`,
            kotlin: `TList(header = "프로필") {
  // 글자 값은 한 줄로, 넘치면 끝을 말줄임 — 제목은 가장 긴 어절(제목 · 값 칸 폭의 절반까지) 아래로 줄지 않는다
  TListItem(title = "소속", trailing = { Text(profile.team) }, chevron = true, onPress = { … })
  TListItem(title = "이메일", trailing = { Text(profile.email) }, chevron = true, onPress = { … })
  TListItem(title = "수업 시작 10분 전에 알림 받기", trailing = { TSwitch(label = "수업 알림", checked = on, onCheckedChange = { on = it }, hideLabel = true) })
}`,
          }}
        >
          <List header="프로필" className="w-full max-w-md" data-smoke-long-value="">
            <ListItem title="소속" trailing="세이요 고등학교 2학년 3반 배구부 매니저" chevron onPress={go('소속')} />
            <ListItem title="이메일" trailing="sakura.takahashi.volleyball.manager@example.com" chevron onPress={go('이메일')} />
            <ListItem title="학습 목표" trailing="하루 15분" chevron onPress={go('학습 목표')} />
            <ListItem title="수업 시작 10분 전에 알림 받기" trailing={<Switch label="수업 알림" hideLabel defaultChecked />} />
          </List>
        </Example>
        <Example
          title="하나 고르기"
          description="고른 줄은 옅은 포인트 바탕 + 체크. 체크 자리는 늘 비워 두어 고를 때 글자가 밀리지 않습니다."
          code={{
            web: `<ListItem title="한자 + 후리가나" selected={v === 'furi'} onPress={() => setV('furi')}
  trailing={<Icon icon={Check} className={v === 'furi' ? 'text-accent-strong' : 'invisible'} />} />`,
            swift: `@Environment(\\.tenseigo) private var ts

TListItem("한자 + 후리가나", trailing: {
  TIcon.check.foregroundStyle(ts.colors.accentStrong).opacity(v == "furi" ? 1 : 0)
}, selected: v == "furi") { v = "furi" }`,
            kotlin: `TListItem(
  title = "한자 + 후리가나",
  trailing = { TIcon(icon = TIcons.Check, color = Tenseigo.colors.accentStrong, modifier = Modifier.alpha(if (v == "furi") 1f else 0f)) },
  selected = v == "furi",
  onPress = { v = "furi" },
)`,
          }}
        >
          <ScriptPicker />
        </Example>
        <Example
          title="따로 눌리는 뒤 칸 (trailingAction)"
          description="줄을 누르면 다른 화면으로 가고, 뒤 칸의 버튼은 줄과 따로 눌립니다. 버튼을 줄 안(trailing)에 넣지 않고 줄 옆에 나란히 둡니다 — 버튼 안에 버튼이 생기지 않게."
          code={{
            web: `<ListItem title="先輩" description="선배" chevron onPress={openWord}
  trailingAction={<IconButton icon={Volume2} label="先輩 발음 듣기" size="sm" onClick={play} />} />`,
            swift: `TListItem("先輩", description: "선배", chevron: true, trailingAction: {
  TIconButton("先輩 발음 듣기", icon: .volume2, size: .sm) { play() }
}) { openWord() }`,
            kotlin: `TListItem(
  title = "先輩",
  description = "선배",
  chevron = true,
  onPress = { openWord() },
  trailingAction = { TIconButton(icon = TIcons.Volume2, label = "先輩 발음 듣기", size = TIconButtonSize.Sm, onPress = { play() }) },
)`,
          }}
        >
          <div className="w-full max-w-md">
            <List header="오늘 모은 단어">
              {(
                [
                  ['先輩', '선배'],
                  ['部活', '동아리 활동'],
                ] as const
              ).map(([word, mean]) => (
                <ListItem
                  key={word}
                  title={<span className="jp">{word}</span>}
                  description={mean}
                  chevron
                  onPress={go(word)}
                  trailingAction={<IconButton icon={Volume2} label={`${word} 발음 듣기`} size="sm" onClick={() => toast(`${word} 발음`, { id: 'list' })} />}
                />
              ))}
            </List>
          </div>
        </Example>
      </Section>

      <Section title="변형과 상태">
        <VariantGrid columns={2}>
          <Variant label="plain" note="면 없이 가장자리까지 — 단어장">
            <List variant="plain" className="w-full">
              <ListItem title="先輩" description="せんぱい · 선배" trailing={<Tag size="sm">N4</Tag>} />
              <ListItem title="挨拶" description="あいさつ · 인사" trailing={<Tag size="sm">N3</Tag>} />
              <ListItem title="部活" description="ぶかつ · 동아리 활동" trailing={<Tag size="sm">N3</Tag>} />
            </List>
          </Variant>
          <Variant label="아바타 + 비활성" note="leading=Avatar · disabled">
            <List className="w-full">
              <ListItem leading={<Avatar name="大" size="sm" decorative />} title="다이치 선배" description="배구부 2학년 · 인연 3/5" chevron onPress={() => {}} />
              <ListItem leading={<Avatar name="?" size="sm" tone="neutral" decorative />} title="아직 못 만남" description="2학기에 만나요" disabled onPress={() => {}} />
            </List>
          </Variant>
        </VariantGrid>
      </Section>

      <Section title="만들어 쓰는 예" description="새 부품 없이 List · ListItem 에 다른 공유 부품을 넣어 만듭니다.">
        <Example
          align="stretch"
          title="대화 목록"
          description="앞 칸은 접속 상태 점(Indicator)을 단 얼굴, 설명은 마지막 메시지 한 줄, 뒤 칸은 보낸 때와 읽지 않은 수(Badge)입니다. 줄을 왼쪽으로 밀면 삭제, 오른쪽으로 밀면 읽음으로 표시가 드러나고, 마우스·키보드로는 줄 끝 「더 보기」에서 같은 동작을 고릅니다. 줄을 누르면 대화를 열고 읽음으로 바뀝니다."
          code={{
            web: `<SwipeGroup>
  <List header="대화">
    {chats.map((c) => (
      <SwipeActions key={c.id} as="li" label={\`\${c.name} 대화\`} fullSwipe className="border-b border-border last:border-b-0"
        leading={[{ id: 'read', label: '읽음으로 표시', icon: MailOpen, tone: 'accent', onAction: () => markRead(c) }]}
        trailing={[{ id: 'delete', label: '삭제', icon: Trash2, tone: 'danger', onAction: () => remove(c) }]}>
        <ListItem as="div"
          leading={<Indicator label="접속 중" tone="success" placement="bottom-end" hidden={!c.online}><Avatar name={c.name} src={c.face} decorative /></Indicator>}
          title={c.name}
          description={<span className="block truncate">{c.last}</span>}
          trailing={<>
            <RelativeTime date={c.lastAt} serverNow={serverNow} />
            {c.unread > 0 && <Badge count={c.unread} tone="danger" label={\`읽지 않은 메시지 \${c.unread}개\`} />}
          </>}
          onPress={() => open(c)} />
      </SwipeActions>
    ))}
  </List>
</SwipeGroup>`,
            swift: `// 밀어서 동작은 시스템 List 안에서만 — 같은 TListItem 줄을 넣는다
List {
  ForEach(chats) { c in
    TListItem(c.name,
      description: c.last,
      leading: { TAvatar(name: c.name, src: c.face, decorative: true).tIndicator(hidden: !c.online, tone: .success, placement: .bottomEnd, label: "접속 중") },
      trailing: {
        VStack(alignment: .trailing, spacing: 4) {
          TRelativeTime(date: c.lastAt)
          if c.unread > 0 { TBadge(count: c.unread, tone: .danger, label: "읽지 않은 메시지 \\(c.unread)개") }
        }
      }) { open(c) }
      .lineLimit(1)
      .swipeActions(edge: .trailing, allowsFullSwipe: true) { Button("삭제", systemImage: "trash", role: .destructive) { remove(c) } }
      .swipeActions(edge: .leading) { Button("읽음으로 표시", systemImage: "envelope.open") { markRead(c) }.tint(ts.colors.accentStrong) }
      .contextMenu { Button("읽음으로 표시") { markRead(c) }; Button("삭제", role: .destructive) { remove(c) } }
  }
}
.listStyle(.plain)`,
            kotlin: `TList(header = "대화") {
  chats.forEach { c ->
    key(c.id) {
      TSwipeActions(
        label = "\${c.name} 대화",
        fullSwipe = true,
        leading = listOf(SwipeAction("read", "읽음으로 표시", TIcons.MailOpen, tone = Accent) { markRead(c) }),
        trailing = listOf(SwipeAction("delete", "삭제", TIcons.Trash2, tone = Danger) { remove(c) }),
      ) {
        TListItem(
          title = c.name,
          description = c.last,
          leading = {
            TIndicator(label = "접속 중", tone = TBadgeTone.Success, placement = TIndicatorPlacement.BottomEnd, hidden = !c.online) {
              TAvatar(name = c.name, src = c.face, decorative = true)
            }
          },
          trailing = {
            Column(horizontalAlignment = Alignment.End, verticalArrangement = Arrangement.spacedBy(4.dp)) {
              TRelativeTime(date = c.lastAt)
              if (c.unread > 0) TBadge(count = c.unread, tone = TBadgeTone.Danger, label = "읽지 않은 메시지 \${c.unread}개")
            }
          },
          onPress = { open(c) },
        )
      }
    }
  }
}`,
          }}
        >
          <ChatList />
        </Example>

        <Example
          align="stretch"
          title="이전 글 · 다음 글"
          description="글 끝에 두 줄짜리 목록을 두고, 줄마다 앞 칸에 「이전 글」 「다음 글」, 제목에 그 글 제목을 둡니다. 줄 전체가 링크(href)이고 › 를 붙입니다. 다음 글이 없으면 그 줄을 비활성으로 둡니다."
          code={{
            web: `<List>
  <ListItem leading="이전 글" title={prev.title} href={prev.url} chevron />
  {next
    ? <ListItem leading="다음 글" title={next.title} href={next.url} chevron />
    : <ListItem leading="다음 글" title="다음 글이 없어요" disabled />}
</List>`,
            swift: `// snippet: partial
TList {
  TListItem(prev.title, leading: { Text("이전 글") }, chevron: true) { open(prev) }
  if let next {
    TListItem(next.title, leading: { Text("다음 글") }, chevron: true) { open(next) }
  } else {
    TListItem("다음 글이 없어요", leading: { Text("다음 글") }, disabled: true)
  }
}`,
            kotlin: `TList {
  TListItem(title = prev.title, leading = { Text("이전 글") }, chevron = true, onPress = { open(prev) })
  if (next != null) {
    TListItem(title = next.title, leading = { Text("다음 글") }, chevron = true, onPress = { open(next) })
  } else {
    TListItem(title = "다음 글이 없어요", leading = { Text("다음 글") }, disabled = true)
  }
}`,
          }}
        >
          <List className="w-full max-w-md">
            <ListItem leading={<span className="text-label">이전 글</span>} title="お疲れさま는 언제 쓸까요" href="/posts/otsukaresama" onPress={stay('이전 글로')} chevron />
            <ListItem leading={<span className="text-label">다음 글</span>} title="다음 글이 없어요" disabled />
          </List>
        </Example>
        <Example
          align="stretch"
          title="장바구니 줄 · 주문 금액"
          description="한 줄은 ListItem 입니다. 앞에 Checkbox 와 Image, 제목은 상품 이름, 설명 자리에 Price 와 NumberStepper, 뒤에 삭제 IconButton 을 둡니다. 수량이 1 이면 − 자리가 삭제로 바뀝니다(onRemove). 아래 주문 금액은 DescriptionList compact 와 Divider, 결제 금액은 Price 입니다. 체크 상자 · 수량 · 삭제 이름에는 상품 이름을 넣어 줄 사이에서 구별되게 합니다."
          code={{
            web: `<List>
  {items.map((i) => (
    <ListItem key={i.id}
      leading={<>
        <Checkbox label={<span className="sr-only">{i.name} 선택</span>} checked={i.on} onCheckedChange={(v) => pick(i.id, v)} />
        <Image src={i.image} alt="" ratio="1/1" />
      </>}
      title={i.name}
      description={<>
        <Price size="sm" amount={i.price} original={i.original} />
        <NumberStepper label={\`\${i.name} 수량\`} hideLabel min={1} value={i.qty} onValueChange={(v) => setQty(i.id, v)} onRemove={() => remove(i.id)} />
      </>}
      trailingAction={<IconButton label={\`\${i.name} 삭제\`} icon={X} size="sm" variant="ghost" onClick={() => remove(i.id)} />}
    />
  ))}
</List>
<DescriptionList density="compact" items={[{ label: '상품 금액', value: won(listPrice) }, { label: '할인 금액', value: won(discount) }]} />
<Divider />
<span>결제 금액</span> <Price amount={total} />`,
            swift: `TList {
  ForEach(items) { i in
    TListItem(i.name,
      description: { TPrice(amount: i.price, original: i.original, size: .sm)
        TNumberStepper("\\(i.name) 수량", value: qty(i), min: 1, max: 10, hideLabel: true, onRemove: { remove(i) }) },
      leading: { TCheckbox("\\(i.name) 선택", checked: binding(i)); TImage(src: i.image, alt: "", ratio: 1).frame(width: 56) },
      trailingAction: { TIconButton("\\(i.name) 삭제", icon: .x, size: .sm) { remove(i) } })
  }
}
TDescriptionList(density: .compact, items: [.init("상품 금액", value: won(listPrice)), .init("할인 금액", value: won(discount))])
Divider()
HStack { Text("결제 금액"); Spacer(); TPrice(amount: total) }`,
            kotlin: `TList {
  items.forEach { i ->
    TListItem(title = i.name,
      leading = { TCheckbox(checked = i.on, onCheckedChange = { pick(i, it) }, label = "\${i.name} 선택", hideLabel = true); TImage(url = i.image, ratio = 1f, modifier = Modifier.width(56.dp)) },
      description = { TPrice(amount = i.price, original = i.original, size = TPriceSize.Sm)
        TNumberStepper(label = "\${i.name} 수량", value = i.qty, onValueChange = { setQty(i, it) }, min = 1, max = 10, hideLabel = true, onRemove = { remove(i) }) },
      trailingAction = { TIconButton(label = "\${i.name} 삭제", icon = TIcons.X, size = TIconButtonSize.Sm, onPress = { remove(i) }) })
  }
}
TDescriptionList(items = listOf(TDescription("상품 금액", won(listPrice)), TDescription("할인 금액", won(discount))), density = Density.Compact)
HorizontalDivider()
Row { Text("결제 금액"); Spacer(Modifier.weight(1f)); TPrice(amount = total) }`,
          }}
        >
          <Cart />
        </Example>
      </Section>

      <Section title="속성" description="List 와 ListItem 의 속성을 함께 적었습니다.">
        <PropsTable props={contract.props} />
      </Section>

      <Section title="플랫폼 계약" description="웹 구현이 아니라 이 계약이 기준입니다 (web/ui/src/data-display/List.contract.json).">
        <ContractPanel contract={contract} />
      </Section>
    </>
  );
}
