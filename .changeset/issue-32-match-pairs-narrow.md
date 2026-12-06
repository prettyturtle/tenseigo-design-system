---
'@tenseigo/ui': patch
'@tenseigo/design-tokens': patch
---

MatchPairs 가 좁은 칸(대화 카드 안처럼 담는 폭이 약 300 이하)에서 깨지던 것을 고쳤습니다. 긴 뜻 · 낱말이 칸을 줄 밖으로 밀어내지 않고 칸 안에서 줄을 바꿉니다. 글이 칸에 들어가지 않을 때만 도장 자리가 없는 왼쪽 여백을 `space.1` 까지 줄여 써서, 담는 폭 300 에서도 「こんにちは」 같은 다섯 글자 낱말이 한 줄에 들어갑니다. 담는 폭이 256 보다 좁으면 낱말 글자를 `type.jaLine` 에서 `type.body` 로 한 단계 작게 그립니다(MatchPairs 가 `@container` 가 됩니다). 글이 들어가는 칸은 지금과 모양이 같습니다. 넘침을 막으려고 MatchPairs 바깥에 붙인 `overflow-wrap: anywhere` 는 이제 걷어 내도 됩니다.
