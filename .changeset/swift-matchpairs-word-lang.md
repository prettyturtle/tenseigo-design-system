---
'@tenseigo/ui': minor
'@tenseigo/design-tokens': minor
---

SwiftUI MatchPairs 에 낱말의 언어 wordLang(기본 "ja")을 더했습니다(웹 0.13.0 과 같음). 일본어가 아니면 낱말을 적힌 글자 그대로 그 언어로 읽고, 작게 그려도 칸에 안 들어가는 한 낱말만 그 언어 사전의 음절 자리에서 하이픈을 넣어 줄을 바꿉니다. 들어가는 낱말과 띄어 쓴 구는 모양이 그대로입니다. SwiftUI SpeechResult 의 wordLang 도 앞뒤 공백을 떼고 읽기 언어로 씁니다.
