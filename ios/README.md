# iOS (SwiftUI) — 만드는 중

SwiftUI 부품 패키지입니다. 최소 iOS 18, Swift 6 언어 모드. 패키지 정의는 저장소 맨 위의 `Package.swift` 이고(Swift Package Manager 는 맨 위 파일만 읽습니다), 코드는 이 폴더에 있습니다.

| 모듈 | 자리 | 내용 |
|---|---|---|
| `TenseigoTokens` | `Sources/TenseigoTokens/Tokens.swift` | 색 · 글자(후리가나 포함) · 간격 · 모서리 · 그림자 · 움직임 · 상태 투명도 · 아이콘 · 진동 · 글꼴 이름 · 부품 토큰(`TenseigoComponent.Button.heightMd` 처럼). `tokens/` 빌드(`pnpm --filter @tenseigo/design-tokens build`)가 만드는 파일이라 손으로 고치지 않습니다 — CI 가 다시 만든 결과와 대조합니다 |
| `TenseigoUI` | `Sources/TenseigoUI/` | 부품 · 테마 장치 · 글꼴. 가변 글꼴 Pretendard · Noto Sans JP 가 `Resources/Fonts` 에 들어 있어(출처 · 해시는 `FONTS.md`) 첫 `.tenseigoText` 때 등록되고, 글자는 글 하나(`Text` · `TRubyText`)에 `.tenseigoText(ts.type.body)` 로 입힙니다 — 묶음(VStack)에 걸면 위아래 여백이 묶음에 한 번만 붙습니다. 앱의 오픈소스 고지에 두 글꼴의 OFL 라이선스를 적으세요. 아이콘은 웹과 같은 판의 lucide 전체를 `TIcon.heart` · `TIcon(.gift, size: .lg)` 로 씁니다 — 자료(`Icons/TIcon+Names.swift`, `Resources/Icons/lucide.json`)는 `pnpm --filter @tenseigo/ui ios-icons` 가 만들고, lucide-react 를 올리면 다시 돌립니다(`web/ui/test/ios-icons.test.ts` 가 어긋남을 잡음). 고지에 lucide(ISC · 일부 MIT, `Resources/Icons/LICENSE-lucide.txt`)도 적으세요. 기본 문구는 웹과 같은 사전(`Text/`, `Resources/Text/ui-text.json` — `pnpm --filter @tenseigo/ui ios-ui-text` 가 `uiText.ts` 에서 만듦)을 `ts.messages` 로 읽습니다. 부품이 함께 쓰는 누름 · 포커스 · 진동 · 등장 도구는 `Interaction.swift` — 누름 `TPressStyle`, 포커스 고리 `.tenseigoFocusRing`, 누르는 영역 `.tenseigoHitArea`, 진동 `.tenseigoHaptic`, 등장 `.tenseigoAppear` · `TRiseTransition`. `import TenseigoUI` 하나로 토큰까지 쓸 수 있습니다. 앱 맨 위에 `.tenseigo(theme:season:density:reduceMotion:language:)` 를 걸고 화면에서는 `@Environment(\.tenseigo) private var ts` 로 모드에 맞는 토큰을 읽습니다(정하지 않은 값은 기기를 따름) |

- 부품마다 SwiftUI 로 만들었는지는 `PROGRESS.md`(진행표 — 계약마다 한 줄, 테스트가 실제와 대조)에 있습니다.
- 부품 코드는 토큰만 씁니다 — 색 · 간격 · 모서리 · 크기 · 시간 · 곡선 · 글자 · 투명도를 숫자나 시스템 값으로 쓰면 `web/ui/test/ios-tokens-only.test.ts` 가 막고(숫자를 상수에 담아도), 꼭 필요한 값은 줄 끝 주석에 `// tokens-only: 이유` 를 답니다(한 줄에 하나만).
- 부품의 모양 · 상태 · 접근성은 웹과 같은 계약 파일(`web/ui/src/<분류>/<이름>.contract.json`)을 기준으로 만듭니다. 목표 API 는 문서 사이트 각 부품 페이지의 SwiftUI 예제에 있습니다.

## 빌드 · 테스트

저장소 맨 위에서, iOS 시뮬레이터로 돌립니다. 지원 대상은 iOS 뿐입니다 — 맥에서 `swift build` 는 툴체인에 따라 되기도 하고(맥 기본 최소 버전이 높은 Swift 6.4 등) 안 되기도 해서(옛 툴체인은 SwiftUI 를 못 씀) 확인용으로 쓰지 않습니다.

```sh
xcodebuild test -scheme Tenseigo-Package -destination 'platform=iOS Simulator,name=<시뮬레이터 이름>'
```
