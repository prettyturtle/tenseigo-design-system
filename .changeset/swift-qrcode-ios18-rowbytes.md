---
'@tenseigo/ui': patch
'@tenseigo/design-tokens': patch
---

SwiftUI QRCode 가 iOS 18 에서 판 전체를 검은 칸으로 그리던 것을 고쳤습니다 — 그리기 판의 줄 바이트 수를 4 의 배수로 맞춰, 기호가 제대로 나옵니다(iOS 26 은 원래 제대로 그렸습니다).
