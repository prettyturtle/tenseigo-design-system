---
'@tenseigo/ui': patch
'@tenseigo/design-tokens': patch
---

SwiftUI 부품의 동작 결함을 실기기 점검으로 고쳤습니다 — 모양은 그대로입니다.

- `TTextField` 비밀번호 보기 단추가 눌러도 곧바로 다시 가려지던 것(가린 칸 ↔ 보이는 칸을 바꾸는 순간의 포커스 풀림을 「칸을 떠남」으로 봄)
- `TTabBar` 숫자 · 점 배지가 막대 위로 삐져나가 잘리던 것 — 웹처럼 아이콘 칸(56×32) 위끝에, 칸 가운데에서 8 오른쪽(아이콘 오른쪽 위)에 둡니다
- `.tLightbox` 옆으로 밀어 넘기면 그림이 가운데로 튕겨 돌아온 뒤 바뀌던 것 — 미는 쪽으로 빠지고 다음 그림이 반대쪽에서 들어옵니다. 아래로 밀어 닫으면 놓은 자리에서 아래로 마저 내려가며 사라집니다
- `TSteps` 끝낸 단계로 바뀔 때 체크가 튀어나오지 않던 것(`onStepPress` 를 줄 때)
- `TBondHearts` 새 하트의 고리가 퍼지지 않고 작은 원으로 멈춰 있던 것
- `TCountdown` 끝나는 때를 바꾼 뒤 째깍임이 멈춰 보일 수 있던 것
- `TTagInput` 완료로 태그를 넣으면 키보드가 내려가 다음 태그를 칠 수 없던 것
- `TMultiSelect` 고른 태그 위를 누르면 목록이 열리지 않던 것
- `TTreeSelect` 찾는 중에 펼치기 · 접기 단추가 아무 일도 안 하던 것
- `TCheckbox` · `TNumberStepper` · `TImageCropper` · `TPhotoAttach` 꺼진 상태에서 화면 읽기 동작이나 끌어 놓기가 먹던 것
