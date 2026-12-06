# 예제 앱 — demo/ios

Swift 패키지 `TenseigoUI` 의 부품만 조합해 만든 일본어 학습 클래스 앱입니다(가상의 서비스). 서버 없이 앱 안의 자료로만 움직입니다.

| 화면 | 쓴 부품 |
|---|---|
| 스플래시 · 온보딩 | TBrand · TStamp · TCarousel · TButton |
| 로그인 · 가입 | TSocialButton · TTextField · TInlineAlert · TErrorSummary · TAgreement · TBottomCTA · `.tSheet` |
| 홈 | TAppScreen · TTopBar · TScreenTop · TCard · TSkeleton · TLoadMore · TResult · `.tIndicator` |
| 검색 | TTextField · TChip · TScrollFog · TEmptyState |
| 알림 | TListItem · TRelativeTime · 시스템 `.swipeActions` · `.contextMenu` |
| 상세 · 장바구니 · 결제 | TCarousel · TTagGroup · TRating · TPrice · TNumberStepper · TRadioGroup · `.tDialog` · TResult |
| 아래 탭 | TTabBar(시스템 탭 막대는 숨기고 탭마다 NavigationStack) |

## 실행

```sh
cd demo/ios
xcodegen
open TenseigoDemo.xcodeproj
```

`.xcodeproj` 는 `project.yml` 에서 만들고 git 에 올리지 않습니다.

## 볼 만한 곳

- **실패 화면** — 홈에서 처음 당겨서 새로고침하면 한 번 실패해 실패 화면과 「다시 시도」가 나옵니다. 더 불러오기는 두 번째에 한 번 실패해 목록 끝에 「다시 시도」가 나옵니다.
- **로그인 실패** — 이메일 로그인은 비밀번호가 가입 규칙(영문과 숫자를 섞어 8자 이상)에 맞지 않으면 실패 안내를 보입니다.
- **바로 구매** — 고른 한 줄만 결제하고 장바구니는 그대로 둡니다. 같은 클래스와 기간을 다시 담으면 담지 않고 알려 줍니다.

## 테스트

```sh
cd demo/ios
xcodegen
xcodebuild test -project TenseigoDemo.xcodeproj -scheme TenseigoDemo -destination 'platform=iOS Simulator,name=iPhone 16'
```

- `Tests` — 화면 밖 규칙(가격 · 검색 · 입력 검사 · 장바구니 · 피드 실패 차례)을 Swift Testing 으로 고정합니다.
- `UITests` — 처음 켜서 결제를 마치고 홈으로 돌아오는 흐름, 탭을 오가도 검색어가 남는지, 화면마다 접근성 검사를 봅니다. 시작 화면과 모드는 개발 빌드 실행 인자(`-demo.start fresh|login|home` · `-demo.theme` · `-demo.season` · `-demo.language`)로 고정합니다. 출시 빌드에서는 이 인자를 읽지 않습니다.
