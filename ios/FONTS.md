# 글꼴 — 손으로 바꾸지 않는다

SwiftUI 부품이 쓰는 가변 글꼴(`Sources/TenseigoUI/Resources/Fonts/`)입니다. 첫 `.tenseigoText(...)` 때 이 프로세스에 한 번 등록됩니다(UIKit 에서 이름으로 쓸 때는 `TenseigoFonts.register()`). 두 글꼴 모두 SIL Open Font License 1.1 이라 앱에 넣어 배포할 수 있고, 라이선스 글을 함께 둡니다.

| 파일 | 글꼴 | 받은 곳 | SHA-256 |
|---|---|---|---|
| `PretendardVariable.ttf` | Pretendard Variable 1.3.9 (굵기 45–930) | npm `pretendard@1.3.9` 의 `dist/public/variable/PretendardVariable.ttf` | `3090ccde0442bb347aa7685d9ba8b17436a60682df6e8f92a9a670de14056e22` |
| `NotoSansJP-Variable.ttf` | Noto Sans JP (굵기 100–900) | github.com/google/fonts 커밋 `295d98a7a0c17c68f1341eaeea354e7960ea70d3` 의 `ofl/notosansjp/NotoSansJP[wght].ttf` | `c2f3b4d463500a2ddcd3849cded1fceeb9fd6d1c32e6cbecd568453ba50fc68f` |

- `OFL-Pretendard.txt` · `OFL-NotoSansJP.txt` 는 각 글꼴과 같은 곳에서 받은 라이선스입니다.
- 글꼴을 올릴 때는 같은 곳에서 받아 위 표의 버전 · 해시와 `Tests/TenseigoUITests/FontTests.swift` 의 해시를 함께 고칩니다(테스트가 번들의 파일과 대조합니다). 파일 이름은 ASCII 만 씁니다(`[wght]` 처럼 괄호가 든 이름은 바꿔 둠).
- 웹 문서 사이트의 글꼴 버전(`site/index.html` 의 Pretendard v1.3.9)과 맞춥니다.
- 서브셋(쓰는 글자만 남긴 축소본)을 만들면 OFL 의 「고친 판」이 됩니다. Pretendard 는 이름을 예약해 두어 직접 만든 축소본은 이름을 바꿔야 하고, 그러면 코드가 찾는 글꼴 이름(`TenseigoFontFamily.names[0]`)도 바뀝니다 — 공식 축소본을 쓰거나 이름을 함께 고칩니다.
