# Tenseigo Design — 문서 사이트

`web/ui` 의 부품을 shadcn 문서처럼 왼쪽 내비게이터 + 종류별 페이지로 보고 만져 보는 사이트입니다. 디자인 정본은 루트의 `DESIGN.md` 와 시안 C(`docs/design/concept-c-seasons.html`)입니다.

```sh
pnpm install
pnpm dev                                   # 토큰·부품을 빌드하고 http://localhost:5190 을 띄운다
pnpm check                                 # build · typecheck · test · lint 전부
pnpm --filter @tenseigo/design build && pnpm --filter @tenseigo/design preview   # 빌드본을 http://localhost:5191 에
SMOKE_URL=http://localhost:5191 pnpm --filter @tenseigo/design smoke             # 콘솔 오류 · 넘침 · 들썩임 · 후리가나 (Chrome + WebKit)
pnpm --filter @tenseigo/design hydration                                       # 페이지마다 서버 그림 → Chrome 이어받기, 어긋나면 실패 (HYDRATION_ONLY=<경로 일부>)
```

**배포(GitHub Pages)**: main 에 push 하면 `.github/workflows/pages.yml` 이 `SITE_BASE=/tenseigo-design-system/` 로 빌드해 https://prettyturtle.github.io/tenseigo-design-system/ 에 올립니다. 깊은 주소로 바로 들어오거나 새로고침하면 Pages 가 `404.html` 을 주므로, 워크플로가 같은 앱을 `404.html` 로도 둡니다(라우터가 `basepath` 로 주소를 이어받음).

**원본 부품을 바로 읽는다**: 이 사이트는 `@tenseigo/ui` 를 빌드본(dist)이 아니라 원본(src)으로 읽습니다 — `vite.config.ts` 의 `resolve.conditions` 와 `tsconfig.json` 의 `customConditions` 에 건 `tenseigo-source` 조건 덕분입니다. 부품을 고치면 빌드 없이 바로 보입니다.

**예제 자산은 `asset()` 으로**: `public/` 의 그림·소리·영상(`/characters/…`, `/audio/…`, `/video/…`)을 실제로 쓸 때는 `asset('/characters/avatar.png')`(`../../kit`)로 감쌉니다. 하위 경로에 올라가도 깨지지 않게 앞에 base 를 붙입니다. 화면에 보여 주는 예제 코드(템플릿 문자열) 안의 경로는 쓰는 앱의 모양이라 그대로 둡니다. `pnpm lint` 가 감싸지 않은 경로를 잡습니다.

## 부품 하나 더하기

1. **부품** `web/ui/src/<분류>/<이름>.tsx` — 부품 하나 = 파일 하나, `export function <이름>`.
2. **계약** `web/ui/src/<분류>/<이름>.contract.json` — 첫 줄에 `"$schema": "../../contract.schema.json"` 을 두면 편집기가 필드를 채워 줍니다. 스키마 정본은 `web/ui/contract.schema.json`, TS 타입은 `@tenseigo/ui/lib/contract`. `pnpm --filter @tenseigo/ui test` 가 모든 계약을 스키마로 검사하고, 적은 토큰이 실제로 있는지도 봅니다. 백오피스 전용 부품만 예외입니다.
3. **문서 페이지** `site/src/pages/<분류>/<이름>.page.tsx` — 저장하면 사이드바에 저절로 나타납니다. 공유 목록 파일은 없습니다.

분류 폴더 이름: `foundations` `actions` `inputs` `feedback` `overlays` `navigation` `data-display` `learning` `stamps` `marketing` `backoffice`.

### 페이지 모양

```tsx
import { Button } from '@tenseigo/ui/actions/Button';
import contract from '@tenseigo/ui/actions/Button.contract.json';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'Button',            // 사이드바 · 머리 제목
  category: 'actions',       // 폴더 이름과 같아야 한다
  order: 1,                  // 분류 안 순서
  description: '한 줄 설명 — 검색에도 쓴다',
  status: 'stable',          // stable | beta | draft
};

export default function ButtonPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { Button } from '@tenseigo/ui/actions/Button';" />
      <Section title="예제"><Example code={`<Button>계속하기</Button>`}><Button>계속하기</Button></Example></Section>
      <Section title="변형과 상태"><VariantGrid columns={4}><Variant label="primary">…</Variant></VariantGrid></Section>
      <Section title="속성"><PropsTable props={contract.props} /></Section>
      <Section title="플랫폼 계약"><ContractPanel contract={contract} /></Section>
    </>
  );
}
```

페이지 순서: 머리 → 라이브 예제(누르고 입력 가능, 코드 + 복사) → 변형·상태 갤러리 → 속성 표 → 플랫폼 계약(접근성 · SwiftUI · Compose 포함). 참고 구현은 `pages/actions/Button.page.tsx`, `IconButton`, `feedback/Toast`, `InlineAlert`, `learning/RubyText`, `Stamp` 입니다.

## 네이티브와 같은 UI/UX (사용자에게 보이는 모든 부품, 백오피스 제외)

웹 구현이 기준이 아니라 **계약 파일이 기준**입니다. 웹은 계약의 첫 구현이고, iOS(SwiftUI)·Android(Compose)는 같은 계약을 보고 만듭니다. 문서 페이지의 "플랫폼 계약" 섹션은 `<ContractPanel contract={contract} />` 가 계약 파일을 그대로 읽어 그립니다.

| 계약 필드 | 적는 것 |
|---|---|
| `anatomy` | 부분 이름 (container · label · icon …) — 세 플랫폼이 같은 이름으로 부른다 |
| `props` | 이름 · 타입 · 기본값. **웹 전용 타입 금지** — `className`·`style`·`ReactNode`·이벤트 객체·함수 시그니처 대신 `slot`(내용 자리) · `icon` · `action`(누르면 부르는 일) · `event(값)` · `'a' \| 'b'` · `pt` · `ms` · `deg`. 웹 이름이 다르면 `platform.web` 에 적는다 (예: body = children) |
| `variants` · `states` | 상태는 표준 id 먼저: default · hover(웹 장식) · pressed · focused · disabled · loading · selected · checked · expanded · correct · wrong · error · success · readOnly |
| `sizes` | pt. 큰 글자 설정에서는 최소값 |
| `tokens` · `motion` | 쓰는 토큰 이름. motion 은 상태 전환마다 `motion.*` 토큰과 동작 줄이기에서의 모양 |
| `haptics` | `haptic.selection` · `haptic.success` · `haptic.error` |
| `gestures` | 누르기 말고 손짓(길게 누르기·끌기·밀기)을 쓰면 **대체 수단**과 함께 |
| `a11y` | 역할 · 읽는 이름 · 키보드/스위치 제어 · `minTouch`(누를 수 있으면 44 이상) · `largeText`(큰 글자에서 어떻게 되는지) |
| `platform` | web · swiftui · compose 구현 한두 줄 + `notes`(주의점) |

규칙 (스키마·lint·smoke 가 기계로 보는 것은 ✓):
- **토큰만** ✓ — 임의 길이·시간(`w-[37px]`, `[700ms]`), 간격 눈금 밖(`px-4.5`, `gap-7`), `cubic-bezier(` 를 lint 가 막습니다. 필요한 값이 없으면 `tokens/tokens/` 에 토큰을 먼저 더합니다(같은 PR 이라도 토큰 변경을 따로 적어 주세요).
- **터치 우선** — 올림(hover)은 장식만(`pressable` 의 상태 겹). 기능을 올림·오른쪽 클릭·키보드 전용에 두지 않습니다.
- **네이티브에 짝이 있는 기법만** — 레이아웃 전환은 matchedGeometryEffect/SharedTransition 으로, 획 그리기는 Path.trim/PathMeasure 로, 파티클은 Canvas 로 옮길 수 있게. `:has` 로 상태 바꾸기, backdrop-filter, mix-blend, 복잡한 filter, 스크롤 연동 전용 기능, DOM 측정에만 기대는 배치로 정체성을 만들지 않습니다(쓰면 계약 `platform.notes` 에 네이티브 대응을 적기 — 예: RubyText).
- **상태는 props 로만** — 제어(`pressed` + `onPressedChange`)와 비제어(`defaultPressed`) 둘 다. DOM 을 직접 바꿔 생기는 숨은 상태 금지.
- **큰 글자** — 웹 글자 토큰은 `rem` 으로 나가 브라우저 글자 크기 설정을 따릅니다. 높이는 `min-h-*` 로, 글을 자르지 않습니다. jaLine·후리가나 비율 유지.
- **SVG 원본 하나** — 아이콘은 lucide(+ 자체 SVG), 도장은 100×100 path. 세 플랫폼이 같은 원본에서 자산을 만듭니다.

## 쓰는 법

**가져오기** — 부품은 하위 경로로 하나씩: `@tenseigo/ui/<분류>/<이름>`. 도우미는 `@tenseigo/ui/lib/cn` · `lib/usePress` · `lib/motion`, 모드는 `@tenseigo/ui/theme/ThemeProvider` (`useTheme`). `web/ui` 안에서는 상대 경로에 확장자를 붙입니다 (`'../lib/cn.ts'`, `'../icons/Icon.tsx'`).

**토큰 → Tailwind 클래스** (값을 직접 쓰지 않습니다 — lint 가 `#hex` · `rgb()` 를 잡습니다)

| 무엇 | 클래스 |
|---|---|
| 색 | `bg-surface` `bg-surface-2` `text-text` `text-text-muted` `text-accent-strong` `bg-accent-soft` `border-border-strong` `outline-focus` `bg-correct-soft` … (`--color-*` 이름 그대로) |
| 컴포넌트 토큰 | `bg-(--button-primary-bg)` 처럼 변수로 |
| 글자 | `text-display` `text-title` `text-headline` `text-ja-line` `text-body` `text-label` `text-caption` (크기·행간·굵기·자간이 함께, 밀도에 따라 바뀜). 발음 줄은 `pron`, 일본어는 `jp` |
| 간격 | `p-4` = space.4 = 16 (`--spacing: 4px`) |
| 모서리 · 그림자 | `rounded-sm/md/lg/xl/full` · `shadow-1/2/3` |
| 시간 · 곡선 | `duration-instant/fast/base/slow/deliberate` + `ease-standard/enter/exit/emphasized` |
| 스프링 (CSS) | `spring-snappy` `spring-gentle` `spring-bouncy` — 곡선과 길이를 함께 건다. `ease-snappy` 는 곡선만 |
| 모드 변형 | `dark:` `reduced:` (동작 줄이기) `admin:` |
| 누름 · 터치 | `pressable` (+ `usePress()` 의 `pressProps`) — 누름 확대 + 상태 겹(올림 8% · 백오피스 누름 12%) · `hit-area` (보이는 크기가 작아도 44×44) · `disabled-state` (state.disabled) · `tint-current` (내용 색 12% 바탕) |

**스프링 (Motion)** — `const m = useMotionTokens(); transition={m.spring('bouncy')}`. 밀도(admin 은 튕김 없음)와 동작 줄이기(짧은 페이드)를 알아서 따릅니다. 동작 줄이기면 `m.reduced` 를 보고 이동·확대 대신 투명도만 움직이세요.

**아이콘** — 등록 없이 lucide 컴포넌트를 바로 넘깁니다: `<Icon icon={Heart} size="sm|md|lg" />` (`@tenseigo/ui/icons/Icon`, 크기 icon.size 16·20·24, 선 icon.stroke 1.75). 자체 아이콘은 `web/ui/src/icons/<이름>.tsx` 에 `createLucideIcon('Name', [['path', { d: '…', key: 'a' }]])` 로 만들면 같은 방식으로 씁니다.

**알림** — 화면 전체에 대한 잠깐의 알림은 `toast()` (전역, `<Toaster />` 는 앱 루트에 하나), 카드·시트 안의 그 자리 알림은 `<InlineAlert>` (지역).

## 품질 기준 (모든 부품)

- [ ] **들썩임 0** — 누르고 고르는 동안 이웃이 0.5px 넘게 움직이지 않는다. 선택 표시는 굵기·테두리 추가 대신 inset 그림자·색으로, 로딩은 라벨 자리를 지키고 겹쳐서. 누름은 `scale` (레이아웃 밖).
- [ ] **계약** — `.contract.json` 이 스키마를 통과하고, 문서 페이지에 "플랫폼 계약" 섹션(`ContractPanel`)이 있다.
- [ ] **반응이 보인다** — 모든 버튼에 `pressable` + `usePress`. 다시 재생하는 움직임은 이전 것을 끊고 즉시 비운 뒤 다시 채운다 (`key` 바꾸기 · `getAnimations().cancel()`).
- [ ] **동작 줄이기** — 사이트 토글과 OS 설정 모두. 이동·확대 대신 투명도.
- [ ] **대비** — 다크 × 4계절에서 글자 4.5 · UI 3 이상. 새 색 쌍은 `tokens/tokens/contrast.json` 에 더하면 빌드가 24 조합을 검사한다.
- [ ] **IME** — 일본어 입력 검사는 `e.nativeEvent.isComposing` 중 건너뛰고 `compositionend` 뒤에. 변환 중 Enter 는 제출이 아니다.
- [ ] **모달** — 가운데, Esc 로 닫힘, 포커스 가둠·복귀. 전역 리셋이 `dialog { margin:auto }` 를 지우는 함정 주의.
- [ ] **접근성** — 이름, 키보드, 터치 영역 44×44 (`hit-area`).
- [ ] **웹 전용 효과 금지** — 강한 backdrop-filter 흐림, mix-blend, 복잡한 filter.
- [ ] **상태는 속성으로** — 열림·선택·켜짐은 부모가 prop 으로 (DESIGN.md 5장 계약).
- [ ] **`'use client'`** — 훅·브라우저 기능을 쓰는 파일 첫 줄.
- [ ] `pnpm check` · `hydration` · `smoke` 통과.
  `hydration` 은 서버 그림과 브라우저 첫 그림을 비교합니다. 렌더 중 `new Date()` · 시간대·언어를 정하지 않은 날짜 · `window` 분기 · 난수가 있으면 실패합니다 — 예제 페이지 코드도 마찬가지입니다(예: 오늘 날짜는 고정 값이나 effect 로).
  smoke 의 누름 검사는 미리보기 칸 안 모든 요소가 0.5px 넘게 움직이면 실패합니다. 예외는 셋입니다: 눌러서 사라지는 버튼, `aria-expanded` 펼침 버튼(누른 뒤 비교 생략), 그리고 **누르면 내용이 바뀌는 것이 일인 영역**(행 순서 바꾸기·행 더하기)에 붙이는 `data-smoke-dynamic` — 그 안 요소는 재지 않고 바깥 이웃은 계속 잽니다. 꼭 필요한 곳에만 붙이세요.

## 공용 파일은 따로

토큰(`tokens`), 사이트 셸(`site/src/shell`, `kit`, `home`, `router.tsx`, `main.tsx`, `styles.css`), 모든 `package.json`, `web/ui/src/{lib,theme,icons}`, `web/ui/src/styles.css` 는 여러 부품에 한꺼번에 영향을 줍니다. 부품 하나를 고치는 PR 에 섞지 말고, 바꿔야 하면 따로 PR 을 냅니다. 파일을 통째로 다시 쓰지 않고 필요한 부분만 고칩니다.

## 예제 코드는 세 언어로 — 웹 · SwiftUI · Compose

사용자에게 보이는 부품(백오피스 제외)의 `<Example>` 은 `code` 에 문자열 대신 `{ web, swift, kotlin }` 을 넘긴다. 문서에는 언어별 탭으로 보이고, 한 번 고른 언어는 사이트 전체에 기억된다. 앱 코드는 아직 없는 네이티브 라이브러리의 **목표 API** 다 — 계약 파일(`*.contract.json`)이 정본이고, 예제는 그 계약을 그대로 옮긴다. 테스트가 사용자 대면 분류의 모든 예제에 세 언어가 있는지 검사한다.

**공통 규칙**
- 부품 이름은 웹 이름 앞에 `T` 를 붙인다: `Button` → `TButton`, `InlineAlert` → `TInlineAlert`. (SwiftUI·Compose 기본 부품과 이름이 겹치지 않게.)
- 속성 이름·값은 계약의 `props` 그대로. 웹 전용 이름은 계약의 `platform.web` 이 알려 준다(웹 `onClick` = 계약 `onPress`, 웹 `children` = 계약 `body`/`text`).
- 후리가나 표기는 세 플랫폼 모두 같은 문자열: `"お{疲|つか}れ{様|さま}"`.
- 토큰은 계약에 적힌 이름만. 값(숫자·색 코드)을 예제에 쓰지 않는다.

**SwiftUI** (모듈 `TenseigoUI`)
- 루트: `.tenseigo(theme:season:density:reduceMotion:language:)` 수식어(정하지 않은 값은 기기를 따름)가 환경 값 `\.tenseigo` 를 내려 준다. 화면에서는 `@Environment(\.tenseigo) private var ts` 후 `ts.colors.textMuted`, `ts.type.jaLine`, `ts.springs.bouncy`. 크기는 `TenseigoSpace.s4`, `TenseigoRadius.lg`.
- 열거형은 소문자 케이스: `variant: .secondary`, `size: .lg`, `tone: .warning`.
- 누름(onPress)은 맨 끝 클로저: `TButton("계속하기") { start() }`. 다른 콜백은 이름 붙인 클로저: `onDismiss: { … }`.
- 아이콘: `TIcon.trash2` (lucide 이름의 camelCase). 텍스트 첫 인자는 이름 없이: `TButton("나중에", variant: .secondary) { }`.
- 상태: `@State private var open = true` 와 `$open` 바인딩(제어 모드), 비제어는 초기값 인자.
- 글자 스타일·그림자: 글자는 `.tenseigoText(ts.type.body)` 수식어(크기·줄 높이·자간을 함께, 글 하나에), 일본어 글은 `.tenseigoText(ts.type.jaLine, family: .jp)`, 그림자는 `ts.elevation[1]` (`shadow-1·2·3` = 0부터 센 `[0]·[1]·[2]`).

**Compose** (패키지 `app.tenseigo.ui`)
- 루트: `TenseigoProvider(theme = …, season = …, density = …) { … }`. 화면에서는 `Tenseigo.colors.textMuted`, `Tenseigo.type.jaLine`, `Tenseigo.springs.bouncy`. 크기는 `TenseigoSpace.s4`, `TenseigoRadius.lg`.
- 열거형은 `T<부품><속성>` 이름에 파스칼 케이스: `variant = TButtonVariant.Secondary`, `tone = TInlineAlertTone.Warning`.
- 이름 붙인 인자만 쓴다: `TButton(text = "계속하기", onPress = { start() })`. 콜백은 `onPress`, `onDismiss` 처럼 계약 이름 그대로.
- 아이콘: `TIcons.Trash2` (lucide 이름의 PascalCase).
- 상태: `var open by remember { mutableStateOf(true) }`.
- 글자 스타일·그림자: 글자는 `style = Tenseigo.type.jaLine` (자식에게 내릴 때는 `ProvideTextStyle(Tenseigo.type.jaLine) { … }`), 그림자는 `Tenseigo.elevation[1]` (`shadow-2`).

## 변경 기록 (Changelog)

부품·토큰·계약·문서 규칙을 바꾸면 `src/changelog/entries.ts` 맨 위 「다음 버전」(`version: NEXT`) 묶음에 한 줄을 더하고, `pnpm changeset` 으로 changeset 파일도 하나 만든다. 쓰는 쪽이 코드를 고쳐야 하면 그 묶음의 `upgrade` 에 「이전 버전에서 올리는 법」을 적는다. 사이트 왼쪽 목록의 "변경 기록"(`/changelog`)이 이 파일을 그리고, 버전을 올릴 때 `scripts/stamp-changelog.ts` 가 「다음 버전」에 번호와 날짜를 찍는다. `test/changelog.test.ts` 가 버전 순서, 맨 위 버전 = 패키지 버전, `page` 주소가 실제 페이지인지 검사한다.
