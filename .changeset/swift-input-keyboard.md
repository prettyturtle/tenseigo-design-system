---
'@tenseigo/ui': minor
'@tenseigo/design-tokens': minor
---

SwiftUI 입력 부품의 키보드 · 포커스 동작을 iOS 앱 관례에 맞췄습니다. 모양은 그대로입니다.

- `TTextField` 비밀번호 보기 단추를 눌러도 키보드가 내려갔다 올라오지 않고, 커서 자리와 친 글이 이어집니다
- `TTextField` 에 `submitLabel:` 을 더했습니다(없으면 지금처럼 칸 종류로 정함). 반환 키가 없는 숫자판 · 전화 · 여러 줄 · 코드 칸은 포커스가 있을 때 키보드 위에 「완료」 막대가 붙습니다 — `TPhoneField` · `TMentionInput` 도 같습니다
- `TInlineEdit` 은 편집 중 키보드 위에 「취소 · 완료」 막대가 붙습니다
- `TTagInput` 은 빈 칸에서 화면 키보드의 지우기로 마지막 태그를 지웁니다
- `TSlider` · `TRangeSlider` 는 가로로 끌 때만 값을 잡고 세로 끌기는 화면 스크롤로 넘깁니다. 누른 자리로 바로 가고, 진동은 칸이 20개 이하일 때 칸마다, 더 촘촘하면 양 끝에서만 울립니다
- `TCascader` · `TTreeSelect` · `TTagInput` 추천 · `TMentionInput` 목록 줄은 누를 때 줄어들지 않고 회색 바탕으로 칠해집니다
- 고르기 시트 목록을 굴리면 키보드가 내려갑니다
- 새 기본 문구 `keyboardDone`(완료 · 完了)
- 자리표시를 주지 않은 입력칸(`TTextField` · 코드 칸 · `TMentionInput` · `TTagInput` · `TChatComposer`)에 칸 이름이 회색 자리표시로 그려지던 것을 고쳤습니다 — 웹처럼 비어 있고, 화면 읽기는 칸 이름을 그대로 읽습니다
- `TTextField` 코드 칸이 넓은 화면(아이패드)에서 칸마다 화면 폭을 나눠 가지며 길게 늘어나던 것을 고쳤습니다 — 웹처럼 칸은 `otp.cellWidth`(48)까지만, 남는 폭은 오른쪽에 둡니다
- 입력 중 입력칸 밖을 누르면 초점을 빼고 키보드를 내립니다(기본 켜짐). 끄려면 맨 바깥에 `.tenseigo(dismissesKeyboardOnTapOutside: false)`, 안쪽 `.tenseigo` 에 주면 그 영역만 꺼집니다. 눌러도 키보드를 남길 영역은 새 수식어 `.tenseigoKeepsKeyboard()` 로 표시합니다(꺼진 · 읽기 전용이면 `false` 를 넘김) — `TTextField`(보기 · 지우기 · 마이크 · 코드 칸) · `TTagInput` · `TMentionInput` · `TCombobox` · `TInlineEdit` · `TChatComposer` 와 `TMultiSelect` · `TTreeSelect` · `TCascader` 의 찾기 목록은 이미 표시되어 있습니다
- `TAppScreen` 본문을 끌어내리면 키보드도 따라 내려갑니다
- `TBottomCTA` 가 키보드 위로 올라오면 아래 여백이 space.3 이라 버튼이 키보드에 붙지 않습니다(`TWizard` 아래 버튼도 같습니다)
