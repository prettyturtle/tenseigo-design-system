import { IconButton } from '@tenseigo/ui/actions/IconButton';
import contract from '@tenseigo/ui/actions/IconButton.contract.json';
import { ThemeToggle } from '@tenseigo/ui/actions/ThemeToggle';
import { List, ListItem } from '@tenseigo/ui/data-display/List';
import { toast } from '@tenseigo/ui/feedback/Toast';
import { SegmentedControl } from '@tenseigo/ui/inputs/SegmentedControl';
import { announce } from '@tenseigo/ui/lib/announce';
import { formatNumber } from '@tenseigo/ui/lib/format';
import { Menu, type MenuEntry } from '@tenseigo/ui/overlays/Menu';
import { useTheme, type ThemeMode } from '@tenseigo/ui/theme/ThemeProvider';
import { Bookmark, Camera, Clapperboard, Ellipsis, Heart, Mic, PenLine, Play, Plus, ThumbsDown, ThumbsUp, Volume2, X } from 'lucide-react';
import { useId, useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'IconButton',
  category: 'actions',
  order: 2,
  description: '아이콘 하나짜리 둥근 버튼. 채움·옅은 채움·테두리·투명 네 종류. pressed 를 주면 하트처럼 켜고 끄는 토글이 됩니다.',
  status: 'stable',
};

function HeartDemo() {
  const [liked, setLiked] = useState(false);
  return (
    <>
      <IconButton label="좋아요" icon={Heart} variant="tonal" size="lg" pressed={liked} onPressedChange={setLiked} fillWhenPressed pop />
      {/* 비제어: 처음 상태만 주고 나머지는 부품이 기억한다 */}
      <IconButton label="단어장에 저장" icon={Bookmark} variant="ghost" size="lg" defaultPressed fillWhenPressed pop />
      <span className="w-full text-center text-[13px] text-text-muted" aria-live="polite">
        좋아요 {liked ? '켜짐' : '꺼짐'} (제어) · 저장은 비제어
      </span>
    </>
  );
}

function ThemeDemo() {
  const { theme, themeMode } = useTheme();
  return (
    <>
      <ThemeToggle size="lg" />
      <span className="w-full text-center text-[14px] text-text-muted" aria-live="polite">
        지금은 <b className="text-text">{theme === 'dark' ? '다크 모드' : '라이트 모드'}</b>
        {themeMode === 'system' && ' (시스템 설정)'} — 누르면 사이트 전체가 바뀝니다
      </span>
    </>
  );
}

const THEME_MODE_OPTIONS = [
  { value: 'system', label: '시스템 설정' },
  { value: 'light', label: '라이트' },
  { value: 'dark', label: '다크' },
] satisfies { value: ThemeMode; label: string }[];

/** 설정 화면의 「화면 모드」 — 새 부품 없이 SegmentedControl 에 themeMode 를 잇는다 */
function ThemeModeDemo() {
  const { themeMode, setThemeMode } = useTheme();
  return <SegmentedControl label="화면 모드" value={themeMode} onValueChange={(v) => setThemeMode(v as ThemeMode)} options={THEME_MODE_OPTIONS} />;
}

const WORDS = [
  ['先輩', '선배'],
  ['挨拶', '인사'],
  ['部活', '동아리 활동'],
  ['放課後', '방과 후'],
  ['お弁当', '도시락'],
  ['約束', '약속'],
] as const;

const ADD_ITEMS = [
  { value: 'type', label: '직접 입력', icon: PenLine },
  { value: 'photo', label: '사진에서 가져오기', icon: Camera },
  { value: 'scene', label: '장면에서 가져오기', icon: Clapperboard },
] satisfies MenuEntry[];

/** 목록 위에 떠 있는 추가 버튼 — 누르면 위로 고를 수 있는 동작이 펼쳐진다 */
function FabDemo() {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative h-80 w-full max-w-sm overflow-hidden rounded-lg bg-bg shadow-[inset_0_0_0_1px_var(--color-border)]">
      <div className="h-full overflow-y-auto pb-24">
        <List variant="plain" header="내 단어장" className="pt-3">
          {WORDS.map(([ja, ko]) => (
            <ListItem key={ja} title={<span className="jp">{ja}</span>} description={ko} />
          ))}
        </List>
      </div>
      <div className="absolute end-4 bottom-4">
        <Menu
          label="단어 추가"
          open={open}
          onOpenChange={setOpen}
          placement="top"
          align="end"
          items={ADD_ITEMS}
          onSelect={(v) => toast(`「${ADD_ITEMS.find((i) => i.value === v)?.label}」 화면으로`, { id: 'fab' })}
          trigger={(p) => <IconButton {...p} label="단어 추가" icon={open ? X : Plus} variant="filled" size="lg" className="shadow-3" />}
        />
      </div>
    </div>
  );
}

/** 좋아요 수는 줄여 쓴다(1.2만). 수는 버튼 이름이 아니라 설명으로 이어 읽힌다 */
function LikeCountDemo() {
  const id = useId();
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(true);
  const likes = 8 + (liked ? 1 : 0);
  const saves = 12_345 + (saved ? 1 : 0);
  const short = (n: number) => formatNumber(n, { locale: 'ko-KR', notation: 'compact' });
  return (
    <div className="flex items-center gap-4">
      <span className="flex items-center">
        <IconButton label="좋아요" icon={Heart} pressed={liked} onPressedChange={setLiked} fillWhenPressed pop aria-describedby={`${id}-likes`} />
        <span id={`${id}-likes`} className="min-w-8 text-label text-text-muted tabular-nums">
          {short(likes)}
        </span>
      </span>
      <span className="flex items-center">
        <IconButton label="찜" icon={Bookmark} pressed={saved} onPressedChange={setSaved} fillWhenPressed pop aria-describedby={`${id}-saves`} />
        <span id={`${id}-saves`} className="min-w-8 text-label text-text-muted tabular-nums">
          {short(saves)}
        </span>
      </span>
    </div>
  );
}

/** 「도움이 됐나요?」 — 둘 중 하나만 눌리고, 다시 누르면 고른 것을 거둔다 */
function HelpfulDemo() {
  const id = useId();
  const [vote, setVote] = useState<'up' | 'down' | null>(null);
  const choose = (next: 'up' | 'down', on: boolean) => {
    setVote(on ? next : null);
    if (on) announce('의견을 보내 주셔서 고마워요.');
  };
  return (
    <div className="flex flex-col items-center gap-2">
      <div role="group" aria-labelledby={id} className="flex items-center gap-2">
        <span id={id} className="text-label text-text">
          도움이 됐나요?
        </span>
        <IconButton label="도움이 됐어요" icon={ThumbsUp} variant="outline" size="sm" pressed={vote === 'up'} onPressedChange={(on) => choose('up', on)} fillWhenPressed pop />
        <IconButton label="도움이 안 됐어요" icon={ThumbsDown} variant="outline" size="sm" pressed={vote === 'down'} onPressedChange={(on) => choose('down', on)} fillWhenPressed pop />
      </div>
      {/* 고르기 전에도 자리를 잡아 두어 글이 나타날 때 아래가 밀리지 않는다 */}
      <p aria-hidden className={`min-h-5 text-caption text-text-muted ${vote ? '' : 'invisible'}`}>
        의견을 보내 주셔서 고마워요.
      </p>
    </div>
  );
}

export default function IconButtonPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { IconButton } from '@tenseigo/ui/actions/IconButton';" />

      <Section title="예제">
        <Example
          code={{
            web: `<IconButton label="재생" icon={Play} variant="filled" />
<IconButton label="말하기" icon={Mic} variant="tonal" />
<IconButton label="다시 듣기" icon={Volume2} variant="outline" />
<IconButton label="더 보기" icon={Ellipsis} />`,
            swift: `TIconButton("재생", icon: TIcon.play, variant: .filled) { }
TIconButton("말하기", icon: TIcon.mic, variant: .tonal) { }
TIconButton("다시 듣기", icon: TIcon.volume2, variant: .outline) { }
TIconButton("더 보기", icon: TIcon.ellipsis) { }`,
            kotlin: `TIconButton(label = "재생", icon = TIcons.Play, variant = TIconButtonVariant.Filled, onPress = { })
TIconButton(label = "말하기", icon = TIcons.Mic, variant = TIconButtonVariant.Tonal, onPress = { })
TIconButton(label = "다시 듣기", icon = TIcons.Volume2, variant = TIconButtonVariant.Outline, onPress = { })
TIconButton(label = "더 보기", icon = TIcons.Ellipsis, onPress = { })`,
          }}
        >
          <IconButton label="재생" icon={Play} variant="filled" />
          <IconButton label="말하기" icon={Mic} variant="tonal" />
          <IconButton label="다시 듣기" icon={Volume2} variant="outline" />
          <IconButton label="더 보기" icon={Ellipsis} />
        </Example>

        <Example
          title="토글 — 하트"
          description="켜질 때 아이콘이 0.6배에서 bouncy 스프링으로 튀어 오르며 속이 채워집니다. 상태는 부모가 가지고 pressed 로 내려 줍니다."
          code={{
            web: `const [liked, setLiked] = useState(false);
<IconButton label="좋아요" icon={Heart} variant="tonal" size="lg"
  pressed={liked} onPressedChange={setLiked} fillWhenPressed pop />   // 제어
<IconButton label="단어장에 저장" icon={Bookmark} defaultPressed fillWhenPressed pop />  // 비제어`,
            swift: `@State private var liked = false

TIconButton("좋아요", icon: TIcon.heart, variant: .tonal, size: .lg,
  pressed: $liked, fillWhenPressed: true, pop: true)   // 제어
TIconButton("단어장에 저장", icon: TIcon.bookmark, defaultPressed: true, fillWhenPressed: true, pop: true)  // 비제어`,
            kotlin: `var liked by remember { mutableStateOf(false) }

TIconButton(label = "좋아요", icon = TIcons.Heart, variant = TIconButtonVariant.Tonal, size = TIconButtonSize.Lg,
  pressed = liked, onPressedChange = { liked = it }, fillWhenPressed = true, pop = true)   // 제어
TIconButton(label = "단어장에 저장", icon = TIcons.Bookmark, defaultPressed = true, fillWhenPressed = true, pop = true)  // 비제어`,
          }}
        >
          <HeartDemo />
        </Example>

        <Example
          title="테마 전환 — 실제로 바뀝니다"
          description="ThemeToggle 은 ThemeProvider 의 밝기를 바꿉니다. 위 막대의 같은 버튼과 연결돼 있어, 여기서 눌러도 사이트 전체 색이 700ms 동안 건너갑니다."
          code={{
            web: `import { ThemeToggle } from '@tenseigo/ui/actions/ThemeToggle';
<ThemeToggle size="lg" />`,
            swift: `import TenseigoUI

@State private var dark = false  // 앱이 저장한 밝기 설정으로 시작한다

TThemeToggle(isDark: $dark, size: .lg)`,
            kotlin: `import app.tenseigo.ui.TThemeToggle

TThemeToggle(size = TThemeToggleSize.Lg)`,
          }}
        >
          <ThemeDemo />
        </Example>
        <Example
          title="화면 모드 — 시스템 설정 · 라이트 · 다크"
          description="설정 화면의 「화면 모드」는 새 부품 없이 SegmentedControl 에 useTheme 의 themeMode · setThemeMode 를 이어 만듭니다. 시스템 설정을 고르면 기기의 밝기를 따라가고, 기기에서 다크 모드를 켜고 끄면 화면도 바로 바뀝니다. 그 상태에서 테마 버튼을 누르면 지금 보이는 밝기의 반대로 고정됩니다. 앱의 처음 값을 시스템 설정으로 두려면 ThemeProvider 에 defaults={{ themeMode: 'system' }} 를, 첫 화면 스크립트에 makeThemeInitScript({ themeMode: 'system' }) 를 줍니다. 주지 않으면 지금처럼 처음 연 순간의 밝기를 기억합니다. 시스템 설정을 처음 값으로 두면 0.5.0 까지 저장된 밝기는 고르지 않은 것으로 보고 기기를 따라가므로, 그때 테마 버튼으로 직접 다크 모드를 고른 사용자는 한 번 다시 골라야 합니다. 0.6.0 부터 직접 고른 밝기는 따로 저장돼 그대로 남습니다."
          code={{
            web: `import { SegmentedControl } from '@tenseigo/ui/inputs/SegmentedControl';
import { makeThemeInitScript } from '@tenseigo/ui/lib/themeInit';
import { ThemeProvider, useTheme, type ThemeMode } from '@tenseigo/ui/theme/ThemeProvider';

// 앱 루트 — 사용자가 직접 고르기 전에는 기기 밝기를 따라간다. 첫 화면 스크립트에도 같은 값을
const themeInitScript = makeThemeInitScript({ themeMode: 'system' });
<ThemeProvider defaults={{ themeMode: 'system' }}>…</ThemeProvider>

// 설정 화면
const { themeMode, setThemeMode } = useTheme();
<SegmentedControl label="화면 모드" value={themeMode} onValueChange={(v) => setThemeMode(v as ThemeMode)}
  options={[
    { value: 'system', label: '시스템 설정' },
    { value: 'light', label: '라이트' },
    { value: 'dark', label: '다크' },
  ]} />`,
            swift: `@AppStorage("themeMode") private var themeMode = "system"
@Environment(\\.tenseigo) private var ts // 지금 보이는 밝기(ts.theme) — 앱 루트의 .tenseigo 아래 화면(설정 화면)에서 읽는다. 루트 자신이 읽으면 늘 밝게다

// 설정 화면
TSegmentedControl("화면 모드", options: [
  TSegmentOption(value: "system", label: "시스템 설정"),
  TSegmentOption(value: "light", label: "라이트"),
  TSegmentOption(value: "dark", label: "다크"),
], value: $themeMode)

// 설정 화면의 테마 버튼 — 지금 보이는 밝기를 보여 주고, 누르면 그 반대로 고정한다
TThemeToggle(isDark: Binding(get: { ts.theme == .dark }, set: { themeMode = $0 ? "dark" : "light" }))

// 앱 루트 — nil 이면 기기 설정을 따라간다(SwiftUI 기본)
ContentView()
  .tenseigo(theme: themeMode == "light" ? .light : themeMode == "dark" ? .dark : nil)`,
            kotlin: `// 앱 설정 저장소(DataStore 등)에 둔다
var themeMode by rememberSaveable { mutableStateOf("system") }

TSegmentedControl(label = "화면 모드", options = listOf(
  TSegmentOption(value = "system", label = "시스템 설정"),
  TSegmentOption(value = "light", label = "라이트"),
  TSegmentOption(value = "dark", label = "다크"),
), value = themeMode, onValueChange = { themeMode = it })

// 앱 루트 — 기기 설정이 바뀌면 isSystemInDarkTheme() 가 다시 그린다
val dark = when (themeMode) { "light" -> false; "dark" -> true; else -> isSystemInDarkTheme() }
TenseigoProvider(theme = if (dark) TenseigoTheme.Dark else TenseigoTheme.Light) { App() }`,
          }}
        >
          <ThemeModeDemo />
        </Example>
        <Example
          title="서버에서 그리는 앱 — 쿠키로 첫 그림 맞추기"
          description="Next 처럼 서버가 먼저 그리는 앱은 서버가 브라우저의 저장값(localStorage)을 볼 수 없어, 그대로 두면 서버는 해를, 브라우저는 달을 그려 첫 그림이 어긋납니다. ThemeProvider 에 cookie 를 주면 밝기를 쿠키에도 적고, 서버는 그 쿠키를 parseThemeCookie 로 읽어 initial 로 넘깁니다. initial 이 있으면 서버와 브라우저가 같은 값으로 처음 그리고, 쿠키가 없는 첫 방문이면 그린 직후 저장된 값으로 맞춥니다. 시스템 설정이면 쿠키에는 마지막으로 본 밝기가 적혀 서버가 그 밝기로 그리고, 그 사이 기기가 바뀌었으면 그린 직후 한 번 맞춥니다(색은 첫 화면 스크립트가 이미 기기 밝기로 겁니다). 브라우저 전용 앱(이 문서 사이트)은 지금처럼 아무것도 주지 않습니다. 모양은 같습니다."
          code={{
            web: `// app/admin/layout.tsx (서버)
import { cookies } from 'next/headers';
import { parseThemeCookie } from '@tenseigo/ui/lib/themeInit';
import { ThemeProvider } from '@tenseigo/ui/theme/ThemeProvider';

const COOKIE = { name: 'tsg_admin_theme', path: '/admin' };
const initial = parseThemeCookie((await cookies()).get(COOKIE.name)?.value);

<ThemeProvider storageKey="tenseigo.admin" initial={initial} cookie={COOKIE}>
  …<ThemeToggle size="sm" />…
</ThemeProvider>`,
            swift: `// 앱은 서버가 먼저 그리지 않아 맞출 일이 없다 — 저장된 설정으로 바로 그린다
import TenseigoUI

@State private var dark = false

TThemeToggle(isDark: $dark, size: .sm)`,
            kotlin: `// 앱은 서버가 먼저 그리지 않아 맞출 일이 없다 — 저장된 설정으로 바로 그린다
import app.tenseigo.ui.TThemeToggle

TThemeToggle(size = TThemeToggleSize.Sm)`,
          }}
        >
          <span className="text-[14px] text-text-muted">웹(서버에서 그리는 앱)에만 해당합니다 — iOS·Android 는 앱이 직접 그립니다.</span>
        </Example>
      </Section>

      <Section title="변형과 크기">
        <VariantGrid columns={4}>
          {(['filled', 'tonal', 'outline', 'ghost'] as const).map((v) => (
            <Variant key={v} label={v} note="sm 32 · md 40 · lg 48">
              <IconButton label={`${v} 작게`} icon={Heart} variant={v} size="sm" />
              <IconButton label={`${v} 보통`} icon={Heart} variant={v} />
              <IconButton label={`${v} 크게`} icon={Heart} variant={v} size="lg" />
              <IconButton label={`${v} 비활성`} icon={Heart} variant={v} disabled />
            </Variant>
          ))}
        </VariantGrid>
      </Section>

      <Section title="만들어 쓰는 예" description="새 부품 없이 IconButton 에 Menu · 숫자 형식 도우미를 조합합니다.">
        <Example
          align="stretch"
          title="떠 있는 추가 버튼"
          description="목록 위 오른쪽 아래에 떠 있는 채움 버튼(lg)입니다. 누르면 고를 수 있는 동작이 버튼 위로 펼쳐지고, 펼쳐진 동안은 아이콘이 ✕ 로 바뀝니다. 목록 끝이 버튼에 가리지 않게 목록 아래에 버튼 높이만큼 여백을 둡니다."
          code={{
            web: `<div className="relative">
  <div className="h-full overflow-y-auto pb-24">…목록…</div>
  <div className="absolute end-4 bottom-4">
    <Menu label="단어 추가" open={open} onOpenChange={setOpen} placement="top" align="end"
      items={[
        { value: 'type', label: '직접 입력', icon: PenLine },
        { value: 'photo', label: '사진에서 가져오기', icon: Camera },
        { value: 'scene', label: '장면에서 가져오기', icon: Clapperboard },
      ]}
      onSelect={go}
      trigger={(p) => <IconButton {...p} label="단어 추가" icon={open ? X : Plus} variant="filled" size="lg" className="shadow-3" />} />
  </div>
</div>`,
            swift: `ZStack(alignment: .bottomTrailing) {
  WordList().safeAreaPadding(.bottom, 96)
  TMenu(label: "단어 추가", items: [
      .item(value: "type", label: "직접 입력", icon: TIcon.penLine),
      .item(value: "photo", label: "사진에서 가져오기", icon: TIcon.camera),
      .item(value: "scene", label: "장면에서 가져오기", icon: TIcon.clapperboard),
    ], onSelect: { go($0) },
    trigger: { toggle in
      TIconButton("단어 추가", icon: open ? TIcon.x : TIcon.plus, variant: .filled, size: .lg) { toggle() }
        .shadow(color: .black.opacity(ts.elevation[2].opacity), radius: ts.elevation[2].blur / 2, y: ts.elevation[2].y)
    })
  .padding(16)
}`,
            kotlin: `Box(Modifier.fillMaxSize()) {
  WordList(contentPadding = PaddingValues(bottom = 96.dp))
  TMenu(label = "단어 추가", items = listOf(
      TMenuEntry.Item(value = "type", label = "직접 입력", icon = TIcons.PenLine),
      TMenuEntry.Item(value = "photo", label = "사진에서 가져오기", icon = TIcons.Camera),
      TMenuEntry.Item(value = "scene", label = "장면에서 가져오기", icon = TIcons.Clapperboard),
    ), open = open, onOpenChange = { open = it }, onSelect = { go(it) },
    modifier = Modifier.align(Alignment.BottomEnd).padding(16.dp),
    trigger = { toggle ->
      TIconButton(label = "단어 추가", icon = if (open) TIcons.X else TIcons.Plus, variant = TIconButtonVariant.Filled,
        size = TIconButtonSize.Lg, modifier = Modifier.shadow(elevation = Tenseigo.elevation[2].blur / 2, shape = CircleShape, ambientColor = Color.Black.copy(alpha = Tenseigo.elevation[2].opacity), spotColor = Color.Black.copy(alpha = Tenseigo.elevation[2].opacity)), onPress = toggle)
    })
}`,
          }}
        >
          <FabDemo />
        </Example>

        <Example
          title="좋아요 · 찜 — 수와 함께"
          description="pressed 토글에 수를 붙입니다. 수는 formatNumber 의 notation: 'compact' 로 줄여 쓰고(12,346 → 1.2만), 버튼 이름에 넣지 않고 aria-describedby 로 이어 「좋아요, 8」처럼 읽힙니다. 수 칸은 폭을 잡아 두어 수가 바뀌어도 옆이 밀리지 않습니다."
          code={{
            web: `const [liked, setLiked] = useState(false);
const likes = base + (liked ? 1 : 0);

<IconButton label="좋아요" icon={Heart} pressed={liked} onPressedChange={setLiked}
  fillWhenPressed pop aria-describedby="likes" />
<span id="likes" className="min-w-8 tabular-nums">
  {formatNumber(likes, { locale: 'ko-KR', notation: 'compact' })}
</span>`,
            swift: `@State private var liked = false
var likes: Int { base + (liked ? 1 : 0) }

HStack(spacing: 0) {
  TIconButton("좋아요", icon: TIcon.heart, pressed: $liked, fillWhenPressed: true, pop: true)
    .accessibilityValue(likes.formatted(.number.notation(.compactName).locale(Locale(identifier: "ko_KR"))))
  Text(likes.formatted(.number.notation(.compactName).locale(Locale(identifier: "ko_KR"))))
    .monospacedDigit().accessibilityHidden(true)
}`,
            kotlin: `var liked by remember { mutableStateOf(false) }
val likes = base + if (liked) 1 else 0
val short = CompactDecimalFormat.getInstance(Locale.KOREA, CompactDecimalFormat.CompactStyle.SHORT).format(likes)

Row(verticalAlignment = Alignment.CenterVertically) {
  TIconButton(label = "좋아요", icon = TIcons.Heart, pressed = liked, onPressedChange = { liked = it },
    fillWhenPressed = true, pop = true, modifier = Modifier.semantics { stateDescription = short })
  Text(text = short, modifier = Modifier.clearAndSetSemantics { })
}`,
          }}
        >
          <LikeCountDemo />
        </Example>

        <Example
          title="「도움이 됐나요?」"
          description="두 버튼 중 하나만 눌립니다. 다른 쪽을 누르면 고른 것이 옮겨 가고, 같은 쪽을 다시 누르면 거둡니다. 고르면 「의견을 보내 주셔서 고마워요.」를 보여 주고 화면 읽기 프로그램에도 알립니다(announce). 그 글 자리는 미리 잡아 두어 아래가 밀리지 않습니다."
          code={{
            web: `const [vote, setVote] = useState<'up' | 'down' | null>(null);
const choose = (next, on) => { setVote(on ? next : null); if (on) announce('의견을 보내 주셔서 고마워요.'); };

<div role="group" aria-labelledby="helpful">
  <span id="helpful">도움이 됐나요?</span>
  <IconButton label="도움이 됐어요" icon={ThumbsUp} variant="outline" size="sm"
    pressed={vote === 'up'} onPressedChange={(on) => choose('up', on)} fillWhenPressed pop />
  <IconButton label="도움이 안 됐어요" icon={ThumbsDown} variant="outline" size="sm"
    pressed={vote === 'down'} onPressedChange={(on) => choose('down', on)} fillWhenPressed pop />
</div>`,
            swift: `// snippet: partial
@State private var vote: Vote? = nil

HStack {
  Text("도움이 됐나요?")
  TIconButton("도움이 됐어요", icon: TIcon.thumbsUp, variant: .outline, size: .sm,
    pressed: Binding(get: { vote == .up }, set: { choose(.up, $0) }), fillWhenPressed: true, pop: true)
  TIconButton("도움이 안 됐어요", icon: TIcon.thumbsDown, variant: .outline, size: .sm,
    pressed: Binding(get: { vote == .down }, set: { choose(.down, $0) }), fillWhenPressed: true, pop: true)
}
.accessibilityElement(children: .contain)
.accessibilityLabel("도움이 됐나요?")
// choose 안에서 AccessibilityNotification.Announcement("의견을 보내 주셔서 고마워요.").post()`,
            kotlin: `var vote by remember { mutableStateOf<Vote?>(null) }

Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.semantics { contentDescription = "도움이 됐나요?" }) {
  Text("도움이 됐나요?")
  TIconButton(label = "도움이 됐어요", icon = TIcons.ThumbsUp, variant = TIconButtonVariant.Outline, size = TIconButtonSize.Sm,
    pressed = vote == Vote.Up, onPressedChange = { choose(Vote.Up, it) }, fillWhenPressed = true, pop = true)
  TIconButton(label = "도움이 안 됐어요", icon = TIcons.ThumbsDown, variant = TIconButtonVariant.Outline, size = TIconButtonSize.Sm,
    pressed = vote == Vote.Down, onPressedChange = { choose(Vote.Down, it) }, fillWhenPressed = true, pop = true)
}
// choose 안에서 view.announceForAccessibility("의견을 보내 주셔서 고마워요.")`,
          }}
        >
          <HelpfulDemo />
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
