---
'@tenseigo/ui': patch
'@tenseigo/design-tokens': patch
---

SwiftUI 부품 접근성 고침 — 큰 글자에서 글이 잘리지 않고, 화면에 안 보이는 글이 VoiceOver · 접근성 검사에 남지 않습니다. Avatar · Checklist 의 머리글자 · 번호는 그림으로 그려 이름은 한 번만 읽고, Brand · DatePicker · TimePicker · PhotoAttach · QRCode 는 큰 글자에서 줄을 바꿔 칸이 자랍니다. CharacterCard · SpeakerBubble · RubyText 의 가린 글은 그리지 않고 자리만 잡으며, ChatThread 의 읽음 표시와 ProgressDots 의 읽기 영역, RadioTaisoCard 날짜 칸의 큰 글자 상한, 입력칸 도움말 줄의 빈 요소를 고쳤습니다. 기본 크기의 모양은 그대로입니다.
