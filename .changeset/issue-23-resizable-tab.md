---
'@tenseigo/ui': patch
'@tenseigo/design-tokens': patch
---

Resizable 에 `stackBelow` 를 주면 넓은 나란히 배치에서도 목록 패널(첫 패널 · `stackedHeight` 를 준 패널)에 Tab 이 한 번 더 멈추던 것을 고쳤습니다. 이 패널들은 실제로 위아래로 쌓여 높이가 묶인 동안에만 Tab 으로 가서 키보드로 스크롤합니다. 쌓기는 CSS 컨테이너 쿼리라 쌓였는지는 화면이 뜬 뒤에 틀의 배치를 읽어 알고, 서버 첫 화면에는 Tab 멈춤이 없어 하이드레이션 결과는 그대로입니다.
