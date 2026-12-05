---
'@tenseigo/ui': minor
'@tenseigo/design-tokens': minor
---

SpeechResult 에 낱말의 언어 `wordLang`(BCP 47, 기본 `ja`)을 더했습니다. 영어처럼 일본어가 아닌 문장이면 `wordLang="en"` 처럼 넘깁니다. 낱말과 받아 적는 중인 글(`interim`)에만 그 `lang` 이 붙어 화면 읽기가 그 언어 발음으로 읽고, 판정 글자(「, 정답」 등) · 「인식된 말 없음」 · 묶음 이름은 화면 언어 그대로 읽습니다. 일본어가 아니면 후리가나 표기를 읽지 않고 글자 그대로 기본 글꼴로 그리며, 기본 모양과 글자만 모양(`variant="compact"`) 둘 다 됩니다. 묶음 전체에 `lang` 을 주면 판정 글자까지 그 언어로 읽히므로 `wordLang` 을 씁니다. 주지 않으면(또는 `ja` · `ja-JP` · 빈 값) 지금 그림 그대로입니다.
