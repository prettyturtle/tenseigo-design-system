---
'@tenseigo/ui': minor
'@tenseigo/design-tokens': minor
---

SwiftUI 화면 틀 · 행동 · 자료 표시 부품을 앱이 가져다 쓰기만 하면 되게 고쳤습니다.

- `TAppScreen(aside:)` 를 더했습니다 — 틀 폭이 1024 이상이면 본문 오른쪽 칸에 붙어 따라오고, 좁으면 본문 아래로 내려갑니다. 아이폰을 가로로 돌리면 위 막대와 아래 칸도 본문과 함께 흘러갑니다(DESIGN.md 6장 「가로 화면」).
- 시스템 「굵은 글씨」 설정을 모든 글자가 따릅니다. 아이패드 포인터를 올리면 누르는 부품이 옅게 덮입니다(웹 hover 와 같습니다).
- `TPagination` 번호 줄이 아이폰 폭을 넘치면 그 줄만 가로로 굴러갑니다. `TTable` 은 한 벌만 그리고, 이름이 없으면 「표」로, `TTimeline` 은 「타임라인」으로 읽습니다.
- 큰 글자에서 길게 누르면 크게 보기(`TTabBar` · `TIconButton` · `TButton` · `TTopBar` 제목 · `TTabs` · `TChip`)를 켰고, 큰 글자에서 넘치던 `TCard`(나눈 머리) · `TChip` · `TSplitButton` · `TCTABand` · `TPitchAccent` · `TKbd` 가 줄을 바꾸거나 쌓습니다.
- `TTree` 는 하드웨어 키보드 화살표로, `TEventCalendar` 일정은 Space 로 들고 화살표로 옮기고 읽기 프로그램 동작(하루 앞 · 뒤, 끝 시각)으로도 옮길 수 있습니다.
- `TChatThread` 는 넓은 화면에서 가운데 열에 놓이고, `TSidebar` 는 NavigationSplitView 칸 폭을 막대 폭에 맞춥니다. `TBottomCTA` 단추 줄은 폭이 바뀌어도 상태가 남습니다.

이전 버전에서 올리는 법

1. `TAppScreen<…>` 형을 직접 적었다면 새로 생긴 Aside 자리에 `EmptyView` 를 넣습니다.
