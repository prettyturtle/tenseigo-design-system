---
'@tenseigo/ui': minor
'@tenseigo/design-tokens': minor
---

SpeechResult 에 누락 판정 `judge: 'missing'`(본보기 문장에 있는데 말하지 않은 낱말)과 표 칸에 넣는 글자만 모양 `variant="compact"` 를 더했습니다. 누락은 바탕을 칠하지 않고 짧은 점선 테두리(`color.borderInput`)와 옅은 글자(`color.textMuted`)로 빈자리를 보이며, 화면 읽기는 낱말 뒤에 「, 누락」(일본어 「, 言い漏れ」)을 붙여 읽습니다. compact 는 점수 · 듣기 버튼 · 낱말 상자 없이 판정 바탕과 밑줄(비슷함 긴 점선 · 오답 실선 · 누락은 옅은 글자 색 `color.textMuted` 의 짧은 점선)만 칠한 글이 놓인 칸의 글 크기로 흐르며 칸 폭에서 줄을 바꾸고, 낱말도 받아 적는 중인 글도 없으면 「인식된 말 없음」(일본어 「認識された言葉なし」)을 보입니다. 관리 화면 표에서는 `label` 을 「인식 결과」처럼 넘깁니다(기본 「내가 말한 문장」은 학습자 시점). 학습 문구 사전(`LearnText`)에 판정 이름 `missing` 을, 문구 사전(`UiText`)에 `speechEmpty` 를 더했습니다. 정답 · 비슷함 · 오답의 모양과 variant 를 주지 않은 그림은 그대로입니다. `SpeechJudge` 로 빠짐없는 표나 switch 를 만든 코드는 `'missing'` 칸을 더해야 합니다.
