---
'@tenseigo/ui': minor
'@tenseigo/design-tokens': minor
---

SwiftUI 입력 부품을 앱이 따로 손보지 않아도 되게 고쳤습니다.

- 키보드: 키보드 종류를 주지 않으면 자동 채우기 종류로 고르고(이메일 · 웹 주소(URL) · 전화), 이메일 · 웹 주소(URL) · 아이디 칸은 첫 글자를 대문자로 바꾸지 않습니다. `TTextField` · `TTagInput` · `TCombobox` · `TPhoneField` 에 `onNext` 가 생겨, 주면 반환 키와 키보드 위 막대가 「다음」이 되고 다음 칸으로 초점을 넘깁니다. 칸 밖을 눌러 키보드를 내릴 때, 누른 버튼이 다른 칸으로 초점을 옮겼으면 그 칸의 키보드는 그대로 둡니다.
- 입력기 조합: `TTagInput` 은 일본어 · 한국어를 조합하는 동안 쉼표로 나누지 않고, 칸을 떠나면 친 글을 태그로 넣습니다. `TInlineEdit` 의 글자 수 상한과 `TMentionInput` 의 찾기는 조합이 끝난 뒤에 겁니다. `TChatComposer` 는 조합 중에 보내도 확정한 글을 보내고 칸을 비웁니다.
- 목록: `TCombobox` 는 칸 아래 자리가 키보드에 가리면 목록을 칸 위로 엽니다. `TTagInput` · `TMentionInput` 의 추천 목록은 열리면 키보드에 가리지 않게 화면을 굴립니다. 하드웨어 키보드의 ↑↓ · Return 으로 추천 · 보기를 고릅니다.
- 넓은 화면: `TCascader` · `TTreeSelect` 는 아이패드 · 맥에서 칸에 붙는 팝오버로 엽니다. `TSelect` · `TMultiSelect` · `TCombobox` 와 함께, 열린 채 기기를 돌리거나 창 크기가 바뀌어도 연 모양을 지킵니다. `TSignaturePad` 는 그은 때의 칸 비율을 저장해 칸 폭이 바뀌어도 서명을 늘이지 않습니다(`Value.aspect`).
- `TChatComposer`: `sendDisabled` 로 보내기만 끄면 칸과 키보드가 그대로입니다. 보낸 뒤나 fill 칩을 고른 뒤에는 키보드를 올리지 않습니다. 하드웨어 키보드의 Return 은 보내기(Shift+Return 은 줄바꿈)이고, 바탕은 홈 표시줄까지 내려갑니다.
- 읽기 프로그램: `TTextField` · `TNumberStepper` · `TRadioGroup` 의 오류는 값과 함께, `TCheckbox` 는 이름 뒤에 읽어 힌트를 끈 사람도 듣습니다. `TSelect`(시트) · `TMultiSelect` · `TCombobox` · 날짜 · 시각 고르기는 펼침 · 접힘을 읽습니다. `TSwitch` 는 기기의 「켬/끔 레이블」을 켰을 때만 길에 I · O 표시를 그립니다.
- `TCascader` · `TTreeSelect` · `TMultiSelect` 의 찾기 칸은 `TTextField` 검색 칸이라 초점 고리 · 지우기 단추가 웹과 같습니다.

이전 버전에서 올리는 법

1. 상대가 답하는 동안 보내기를 막으려고 `disabled: true` 로 두던 `TChatComposer` 는 `sendDisabled: true` 로 바꿉니다. `disabled` 는 칸까지 꺼 키보드가 내려갑니다.
2. 다음 칸으로 넘기려고 `submitLabel: .next` 와 `onSubmit` 에서 초점을 옮기던 칸은 `onNext:` 하나로 바꿀 수 있습니다(그대로 둬도 됩니다).
3. `TSignaturePad.Value` 를 저장하는 앱은 `aspect` 도 함께 저장합니다. 없으면 예전처럼 칸에 맞춰 그립니다.
