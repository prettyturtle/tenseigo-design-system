---
'@tenseigo/ui': minor
'@tenseigo/design-tokens': minor
---

ContentDiff 가 대사가 아닌 여러 줄 글도 비교합니다. before · after 의 `lines` 에 문자열을 한 줄씩 넣으면(`text.split(/\r?\n/)`) 인물 · 일본어 · 한국어 칸 없이 글만 보이고, 줄 맞춤 · 바뀐 줄 · 더한 줄 · 뺀 줄 · 바뀐 글자 표시는 장면과 같습니다. 빈 문자열은 빈 줄로 한 줄을 차지하고, 긴 줄은 칸 안에서 접히며 앞 공백(들여쓰기)은 그대로 둡니다. 여러 줄 글 버전의 타입 `TextVersion` 을 더했습니다. before · after 는 둘 다 장면이거나 둘 다 글이어야 하며, 섞어 넘기면 타입 오류가 납니다. 줄 맞춤은 수백 줄까지의 글에 맞춰져 있습니다. 장면(`SceneLine[]`)을 넘기는 코드는 그대로입니다.
