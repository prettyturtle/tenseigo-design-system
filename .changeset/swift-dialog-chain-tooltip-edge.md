---
'@tenseigo/ui': patch
'@tenseigo/design-tokens': patch
---

SwiftUI Dialog 가 앞 창이 완전히 내려간 뒤에 onClosed 를 불러, 거기서 연 다음 창이 뜨지 않던 것을 고쳤습니다. SwiftUI Tooltip 의 말풍선은 감싼 굴림 칸의 가장자리 space.3 안으로 가로로 당겨져, 화면 끝이나 아이패드 나눈 화면의 칸 끝에서 잘리거나 옆 칸에 가려지지 않습니다.
