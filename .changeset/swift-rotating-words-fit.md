---
'@tenseigo/ui': minor
'@tenseigo/design-tokens': minor
---

SwiftUI TRotatingWords 에 slotWidth(.current · .longest)를 더했습니다 — 기본 .current 는 자리 폭이 지금 낱말을 따라가고, 바뀔 때 폭이 base 동안 부드럽게 바뀌어 뒤 글이 따라옵니다(넓어지면 폭 먼저, 좁아지면 낱말이 나간 뒤). 예전처럼 가장 긴 낱말 폭에 고정하려면 slotWidth: .longest 를 줍니다. 가운데 맞춤에서 앞뒤 빈칸이 사라지던 것과, 큰 글자에서 앞 글 · 뒤 글이 글자마다 접히던 것도 고쳤습니다.
