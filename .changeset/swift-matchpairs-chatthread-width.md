---
'@tenseigo/ui': minor
'@tenseigo/design-tokens': minor
---

SwiftUI ChatThread 에 contentMaxWidth 를 더했습니다(웹 contentClassName 과 같음). 굴림 칸은 화면 폭 그대로 두고 메시지만 그 폭의 가운데 열로 모읍니다. 안 주면 예전처럼 sheet.maxWidth 입니다. SwiftUI MatchPairs 는 라틴 글자 낱말을 띄어 쓴 낱말 단위로 줄을 바꿔 칸에 들어가면 중간에서 끊지 않고 줄마다 가운데에 두며, 가나 · 한자 낱말은 줄을 바꾸면 도장 자리를 양쪽에 비운 폭으로 감싸 칸 가운데에 둡니다(웹 #37 · #38 과 같음).
