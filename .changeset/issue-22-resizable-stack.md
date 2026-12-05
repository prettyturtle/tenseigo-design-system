---
'@tenseigo/ui': minor
'@tenseigo/design-tokens': minor
---

Resizable 에 좁은 칸에서 패널을 위아래로 쌓는 `stackBelow`(`sm` · `md` · `lg` · `xl`)를 더했습니다. 좌우 배치에서 가장 가까운 `@container` 칸(AdminShell 의 틀 등)의 폭이 그 breakpoint(640 · 768 · 1024 · 1280)보다 좁으면, 손잡이를 숨기고(Tab · 읽어 주기에서도 빠짐) 첫 패널은 화면 높이의 40% 안에서 스크롤, 나머지 패널은 내용 길이대로 이어지게 쌓습니다. 넓어지면 조절해 둔 크기로 돌아오고, 쌓인 동안은 저장한 크기(`storageKey`)를 덮어쓰지 않습니다. 대화처럼 자기 칸 안에서 스크롤해야 하는 패널은 `stackedHeight`(숫자는 px, 문자열은 CSS 길이)로 쌓였을 때의 높이를 줍니다. CSS 컨테이너 쿼리로만 바뀌어 서버 첫 화면과 같습니다. 주지 않으면 지금 그대로입니다. 위에 `@container` 칸이 없으면 쌓이지 않고, 사이에 다른 `@container` 칸(FormSection · DataTable 등)이 있으면 그 칸 폭으로 잽니다.
