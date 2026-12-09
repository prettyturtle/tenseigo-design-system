---
'@tenseigo/ui': minor
'@tenseigo/design-tokens': minor
---

SwiftUI TSpeechResult 에 낱말의 언어 `wordLang`(기본 `"ja"`)을 더했습니다. 일본어가 아닌 문장이면 언어를 넘깁니다(예: `"en"`). 낱말과 받아 적는 중인 글에만 그 언어가 붙어 VoiceOver 가 그 언어 발음으로 읽고, 판정 글자 · 「인식된 말 없음」 · 묶음 이름은 화면 언어 그대로입니다. 후리가나 표기를 읽지 않고 글자 그대로 기본 글꼴로 그리며, 기본 모양 · 글자만 모양 둘 다 됩니다. 주지 않으면 지금처럼 일본어입니다.
