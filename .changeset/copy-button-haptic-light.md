---
'@tenseigo/ui': patch
'@tenseigo/design-tokens': patch
---

CopyButton 이 복사했을 때의 진동을 `haptic.success`(두 번 톡톡)에서 `haptic.selection`(짧은 한 번)으로 낮췄습니다 — 자주 누르는 작은 동작에 「성공」 진동은 셌습니다. 웹은 selection 진동이 없어 이제 울리지 않습니다.
