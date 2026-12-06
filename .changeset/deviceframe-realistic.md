---
'@tenseigo/ui': minor
'@tenseigo/design-tokens': minor
---

DeviceFrame 에 실물 휴대폰 모양 `variant="realistic"` 을 더했습니다. 요즘 대표 휴대폰의 비율(화면 402 × 874pt)을 따라 금속 테 · 옆 버튼 · 화면 위 카메라 자리 · 상태 줄 · 홈 표시를 그리고, 로고 · 상표는 그리지 않습니다. 화면 폭은 `size` 의 폭(md 390 · sm 320)이고 칸이 더 좁으면 모든 치수가 같은 비율로 줄어듭니다(서버 그림과 첫 화면이 같도록 JS 측정 없이 CSS 로). `safeArea` 는 상태 줄 · 홈 표시 자리만큼 비우고, 끄면 내용이 상태 줄 밑까지 깔립니다. 태블릿(`lg`) · 브라우저는 기본 모양 그대로입니다. 주지 않으면 지금 그림 그대로입니다.

기기 몸체 색 토큰 `deviceFrame.metal` · `deviceFrame.metalHighlight` · `deviceFrame.bezel` 을 더했습니다. 밝게 · 어둡게 모드와 계절을 따르지 않습니다. 실물 모양의 1pt 를 정하는 `--device-pt` 를 `@tenseigo/ui/styles.css` 가 길이로 등록합니다.
