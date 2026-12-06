---
'@tenseigo/ui': minor
'@tenseigo/design-tokens': minor
---

SwiftUI 를 웹 0.11.0 에 맞췄습니다. WordEntry 에 layout(.horizontal · .stacked), AnswerLine · WordTile 에 size(.md · .sm), ScrollFog 에 fade(.md · .lg), ChatComposer 에 wrapSuggestions 를 더했습니다. 고친 것은 세 가지입니다. Menu 를 키보드로 시트로 열면 고른 항목(없으면 첫 항목)에 키보드 포커스를 두고, ListItem 의 긴 글자 값은 한 줄 말줄임으로 자르며, MatchPairs 는 좁은 칸에서 열 밖으로 밀리지 않습니다. ChatComposer 의 답변 예시 칩 줄은 넘칠 때 끝을 흐립니다. Swift 토큰에는 TenseigoContainer.matchPairs(296)가 새로 나갑니다. 새로 더한 값(layout · size · fade · wrapSuggestions)은 주지 않으면 지금 모양 그대로지만, 고친 세 가지와 칩 줄 흐림은 기본 모양 · 동작이 바뀝니다.
