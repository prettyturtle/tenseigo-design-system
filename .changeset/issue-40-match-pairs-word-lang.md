---
'@tenseigo/ui': minor
'@tenseigo/design-tokens': minor
---

MatchPairs 에 낱말의 언어 `wordLang`(기본 `'ja'`)을 더했습니다. 영어 낱말도 일본어로 표시되어, 칸에 안 들어가는 `pronunciation` 이 하이픈 없이 「pronunciatio / n」 처럼 끊기고 화면 읽기도 일본어 음성으로 읽었습니다. 이제 `wordLang="en"` 처럼 주면 낱말에 그 언어가 붙어 화면 읽기가 영어로 읽고, 작게 그려도 칸에 안 들어가는 낱말만 그 언어 사전의 음절 자리에서 하이픈으로 끊습니다(「pronuncia- / tion」). 칸에 들어가는 낱말은 글자 크기 · 자리가 그대로입니다. 일본어가 아니면 후리가나 표기를 읽지 않고 적힌 글자 그대로 그립니다. 주지 않으면 지금 모양 그대로입니다(서버 그림도 그대로).
