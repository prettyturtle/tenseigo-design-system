---
'@tenseigo/ui': patch
'@tenseigo/design-tokens': patch
---

SwiftUI Spinner · Progress(끝없음) · Skeleton 의 숨쉬기와 막대 흐름, ChatThread 입력 중 점, AudioButton 파형이 앱이 뜨는 첫 화면에 처음부터 있으면 한 번 움직이고 멈추던 것을 고쳤습니다(동작 줄이기 켬 · 끔 모두). 되풀이하는 움직임을 키프레임으로 걸고, 같은 곡선을 키프레임에 쓰는 토큰 TenseigoCurve(standard · enter · exit · emphasized)를 더했습니다.
