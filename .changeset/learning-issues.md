---
'@tenseigo/ui': minor
'@tenseigo/design-tokens': minor
---

학습 부품 개선 요청 세 가지를 반영합니다.

- AudioButton 천천히 버튼의 글자가 일본어 `ゆっくり` 로 고정되어 있던 것을 고칩니다. 이제 문구 사전의 새 키 `audioSlow`(한국어 「천천히」 · 일본어 「ゆっくり」)를 따릅니다. 한국어 화면에서는 「천천히」로 보입니다. 글자의 언어(`lang`)는 글자가 내장 사전 글자와 같으면 그 사전 언어(ko · ja), 앱이 넘긴 글자면 화면 언어 태그입니다. 사전에 없는 언어는 `UiTextProvider` 의 `messages.learn.audioSlow` 로 넘깁니다.
  - 한국어 화면에서도 예전처럼 「ゆっくり」를 보이려면 `messages={{ learn: { audioSlow: 'ゆっくり' } }}` 로 덮습니다. 그러면 예전처럼 일본어 글꼴과 `lang="ja"` 가 붙습니다.
- ChatComposer 에 `autoFocus` 와 `ref`(입력칸 textarea)를 더합니다. `autoFocus` 는 화면이 뜬 뒤 스크롤 없이 칸에 커서를 두고, `disabled` 가 풀릴 때도 포커스가 아무 데도 없으면 다시 둡니다. 이미 다른 칸 · 버튼에 있는 포커스는 처음에도 가져오지 않습니다(브라우저 기본 autofocus 와 같음).
- Flashcard 에 `swipeHint` 를 더합니다. 켜면 카드 아래에 밀기 방향 안내(← 다시 · 알아요 →)가 늘 보입니다. 기본은 꺼져 있어 지금 모양 그대로입니다.
