---
'@tenseigo/ui': patch
'@tenseigo/design-tokens': patch
---

Menu 를 시트로 열 때(`presentation="sheet"`, 휴대폰의 `"auto"`) 손가락이나 마우스로 열면 첫 항목에 포커스 선이 그려져 이미 고른 것처럼 보이던 것을 고쳤습니다. 모바일 Safari 는 누른 버튼에 포커스를 주지 않아, 첫 항목으로 옮긴 포커스가 포커스 선으로 보였습니다. 이제 손가락 · 마우스 · 펜으로 열면 시트에 포커스를 두고, 시트에서 ↓ · Home 은 첫 항목, ↑ · End 는 끝 항목으로 가며 Tab 은 손잡이를 거쳐 항목으로 갑니다. iOS VoiceOver · Android TalkBack 으로 열어도 손가락으로 연 것처럼 시트에 포커스가 가고, 다음 항목으로 넘기면 첫 항목입니다. 키보드(Enter · Space)로 열면 지금처럼 첫 항목(또는 고른 항목)에 포커스가 갑니다. Sheet 가 항목 대신 시트에 포커스를 줄 때(항목이 없는 Sheet 포함)는 시트가 포커스 선 대상(`:focus-visible`)이 되지 않습니다 — 시트 바탕은 원래 포커스 선을 그리지 않으므로 보이는 모양은 같습니다. 떠 있는 메뉴(`presentation="popover"`, 기본)와 ActionSheet 는 그대로입니다.
