# iOS (SwiftUI) — 만드는 중

[English](README.md) | 한국어

SwiftUI 부품 패키지입니다. 최소 iOS 18, Swift 6 언어 모드. 패키지 정의는 저장소 맨 위의 `Package.swift` 이고(Swift Package Manager 는 맨 위 파일만 읽습니다), 코드는 이 폴더에 있습니다. 앱에 넣는 법은 [맨 위 README 의 iOS 절](../README.ko.md#ios-swiftui)에 있습니다.

| 모듈 | 자리 | 내용 |
|---|---|---|
| `TenseigoTokens` | `Sources/TenseigoTokens/Tokens.swift` | 색 · 글자(후리가나 포함) · 간격 · 모서리 · 그림자 · 움직임 · 상태 투명도 · 아이콘 · 진동 · 글꼴 이름 · 부품 토큰(`TenseigoComponent.Button.heightMd` 처럼). `tokens/` 빌드(`pnpm --filter @tenseigo/design-tokens build`)가 만드는 파일이라 손으로 고치지 않습니다 — CI 가 다시 만든 결과와 대조합니다 |
| `TenseigoUI` | `Sources/TenseigoUI/` | 부품 · 테마 장치 · 글꼴. 가변 글꼴 Pretendard · Noto Sans JP 가 `Resources/Fonts` 에 들어 있어(출처 · 해시는 `FONTS.md`) 첫 `.tenseigoText` 때 등록되고, 글자는 글 하나(`Text`)에 `.tenseigoText(ts.type.body)` 로 입힙니다(후리가나 `TRubyText` 는 크기를 계산해야 해서 `style:` 인자로 받습니다) — 묶음(VStack)에 걸면 위아래 여백이 묶음에 한 번만 붙습니다. 앱의 오픈소스 고지에 두 글꼴의 OFL 라이선스를 적으세요. 아이콘은 웹과 같은 판의 lucide 전체를 `TIcon.heart` · `TIcon(.gift, size: .lg)` 로 씁니다 — 자료(`Icons/TIcon+Names.swift`, `Resources/Icons/lucide.json`)는 `pnpm --filter @tenseigo/ui ios-icons` 가 만들고, lucide-react 를 올리면 다시 돌립니다(`web/ui/test/ios-icons.test.ts` 가 어긋남을 잡음). 고지에 lucide(ISC · 일부 MIT, `Resources/Icons/LICENSE-lucide.txt`)도 적으세요. 기본 문구는 웹과 같은 사전(`Text/`, `Resources/Text/ui-text.json` — `pnpm --filter @tenseigo/ui ios-ui-text` 가 `uiText.ts` 에서 만듦)을 `ts.messages` 로 읽습니다. 부품이 함께 쓰는 누름 · 포커스 · 진동 · 등장 도구는 `Interaction.swift` — 누름 `TPressStyle`, 포커스 고리 `.tenseigoFocusRing`, 누르는 영역 `.tenseigoHitArea`, 진동 `.tenseigoHaptic`, 등장 `.tenseigoAppear` · `TRiseTransition`. `import TenseigoUI` 하나로 토큰까지 쓸 수 있습니다. 앱 맨 위에 `.tenseigo(theme:season:density:reduceMotion:language:)` 를 걸고 화면에서는 `@Environment(\.tenseigo) private var ts` 로 모드에 맞는 토큰을 읽습니다(정하지 않은 값은 기기를 따름) |

- 부품마다 SwiftUI 로 만들었는지는 `PROGRESS.md`(진행표 — 계약마다 한 줄, 테스트가 실제와 대조)에 있습니다.
- 부품 코드는 토큰만 씁니다 — 색 · 간격 · 모서리 · 크기 · 시간 · 곡선 · 글자 · 투명도를 숫자나 시스템 값으로 쓰면 `web/ui/test/ios-tokens-only.test.ts` 가 막고(숫자를 상수에 담아도), 꼭 필요한 값은 줄 끝 주석에 `// tokens-only: 이유` 를 답니다(한 줄에 하나만).
- 부품의 모양 · 상태 · 접근성은 웹과 같은 계약 파일(`web/ui/src/<분류>/<이름>.contract.json`)을 기준으로 만듭니다. 목표 API 는 문서 사이트 각 부품 페이지의 SwiftUI 예제에 있습니다.

## 빌드 · 테스트

저장소 맨 위에서, iOS 시뮬레이터로 돌립니다. 지원 대상은 iOS 뿐입니다 — 맥에서 `swift build` 는 툴체인에 따라 되기도 하고(맥 기본 최소 버전이 높은 Swift 6.4 등) 안 되기도 해서(옛 툴체인은 SwiftUI 를 못 씀) 확인용으로 쓰지 않습니다.

```sh
xcodebuild test -scheme Tenseigo-Package -destination 'platform=iOS Simulator,name=<시뮬레이터 이름>'
```

CI(`.github/workflows/ci.yml` 의 `ios` job, macOS)는 PR 마다 패키지 테스트와 카탈로그 UI 테스트를 돌립니다. 가장 새 정식 Xcode 와 가장 새 iOS 의 iPhone 시뮬레이터를 고르고, XcodeGen 은 판 · 해시를 고정해 받습니다.

## 카탈로그 앱

`Catalog/` 는 부품을 시뮬레이터 · 기기에서 직접 보는 앱입니다. 저장소의 패키지를 로컬 경로로 쓰므로 부품을 고치면 바로 보입니다. Xcode 프로젝트는 [XcodeGen](https://github.com/yonaskolb/XcodeGen) 이 `Catalog/project.yml` 에서 만들고 git 에 올리지 않습니다.

```sh
brew install xcodegen          # 처음 한 번
cd ios/Catalog && xcodegen     # TenseigoCatalog.xcodeproj 를 만든다 — project.yml 을 고친 뒤에도(Swift 파일을 더하는 것은 자동 반영)
open TenseigoCatalog.xcodeproj
```

기기에 올릴 때는 서명할 팀을 환경 변수로 넘겨 프로젝트를 만듭니다 — `TENSEIGO_TEAM=<팀 ID> xcodegen`. 팀 ID 는 `project.yml` 에 적지 않습니다(xcodegen 을 다시 돌리면 Xcode 에서 고른 팀이 지워지므로 이 방법을 씁니다). 팀 ID 는 Xcode › 설정 › Accounts 에서 봅니다. 결제하지 않은 Apple ID 의 무료 Personal Team 도 되지만, 처음 설치하면 기기의 설정 › 일반 › VPN 및 기기 관리에서 개발자를 신뢰해야 열리고 7일마다 다시 설치합니다. 예전에 유료 회원이었다가 끊은 Apple ID 는 무료 팀으로 돌아가지 않고 옛 기기 목록이 남아 새 기기를 못 넣을 수 있으니, 그때는 결제한 적 없는 다른 Apple ID 를 씁니다.

첫 화면은 기초 페이지와 분류, 분류 안은 문서 사이트 옆 메뉴와 같은 묶음 · 순서(묶음 밖은 페이지 순서)의 부품 목록입니다(찾기는 이름 · 한 줄 설명). 모든 화면 위의 전환 막대로 밝기 · 계절 · 화면 종류 · 글자 크기 · 동작 줄이기 · 언어를 바꿉니다 — 고른 값은 앱을 다시 열어도 남습니다.

- 부품 목록(`Catalog/Resources/catalog.json`)은 `pnpm --filter @tenseigo/ui ios-catalog` 가 계약 · 진행표(`PROGRESS.md`) · 문서 사이트 묶음 · 페이지 순서에서 만듭니다. 손으로 고치지 않고, 어긋나면 `web/ui/test/ios-catalog.test.ts` 가 잡습니다.
- 부품을 만들면 `Catalog/Sources/Pages.swift` 의 `ComponentPages` 에 그 부품 페이지를 한 줄 더합니다. 아직 없는 부품은 계약의 한 줄 설명과 만들 단계를 보입니다.
- 카탈로그 코드도 부품처럼 토큰만 씁니다(`ios-tokens-only` 검사 대상).
- 개발 빌드는 실행 인자 `-route foundation:color` · `category:actions` · `component:Badge` 로 그 페이지부터 엽니다(화면 사진 · UI 테스트용).
- UI 테스트(`Catalog/UITests`)는 첫 화면 · 기초 페이지 · 분류 · 만든 부품 페이지를 모두 열고 접근성 검사(`performAccessibilityAudit` — 대비 · 요소 감지 · 누르는 영역 · 읽어 주는 이름 · 큰 글자 · 잘린 글 · 특성)를 밝게 + 봄, 어둡게 + 가을 두 모드로 합니다(모드를 고정해 날짜 · 시뮬레이터 설정과 상관없이 같은 결과). 부품을 진행표에서 「있음」으로 바꾸면 그 페이지도 자동으로 검사됩니다.

```sh
cd ios/Catalog && xcodegen && xcodebuild test -project TenseigoCatalog.xcodeproj -scheme TenseigoCatalog -destination 'platform=iOS Simulator,name=<시뮬레이터 이름>'
```

앱 아이콘은 저장소 공용 로고 표식(`web/ui/brand/favicon.svg`)에서 바탕 모서리만 뺀 그림입니다(iOS 가 모서리를 스스로 깎습니다). 로고 틀을 바꾸면 `pnpm --filter @tenseigo/ui ios-app-icon` 을 다시 돌립니다 — PNG 는 맥에서 `rsvg-convert`(`brew install librsvg`)로 히라기노 글꼴로 그리며(글꼴이 없으면 스크립트가 멈춤), 그린 SVG 의 해시를 `Catalog/AppIcon.png.sha256` 에 남깁니다. `web/ui/test/ios-app-icon.test.ts` 가 SVG 와 원본, PNG 도장과 SVG 가 어긋나면 잡습니다.
