// swift-tools-version: 6.0
// Tenseigo 디자인 시스템 — SwiftUI 패키지. 코드는 ios/ 아래에 있다(SwiftPM 은 저장소 맨 위의 Package.swift 만 읽는다).
import PackageDescription

let package = Package(
  name: "Tenseigo",
  platforms: [.iOS(.v18)],
  products: [
    .library(name: "TenseigoUI", targets: ["TenseigoUI"]),
    .library(name: "TenseigoTokens", targets: ["TenseigoTokens"]),
  ],
  targets: [
    // tokens/ 빌드가 만드는 Tokens.swift 하나만 — 손으로 고치지 않고, 같은 폴더에 다른 파일이 들어와도 컴파일하지 않는다(CI 가 빌드 결과와 대조)
    .target(name: "TenseigoTokens", path: "ios/Sources/TenseigoTokens", sources: ["Tokens.swift"]),
    // 글꼴(Pretendard · Noto Sans JP 가변)과 라이선스, lucide 아이콘 경로(web/ui/scripts/ios-icons.ts 가 만듦)와 라이선스, 도장 자료 stamps.json(ios-stamps.ts 가 만듦), 기본 문구 사전(ios-ui-text.ts 가 만듦)을 폴더째 넣는다
    // hako-debt: 두 글꼴 전체(약 16MB)를 넣는다. 쓰는 앱의 용량이 문제되면 서브셋 생성이나 글꼴을 따로 고를 수 있는 product 로 나눈다(서브셋의 이름 문제는 ios/FONTS.md)
    .target(name: "TenseigoUI", dependencies: ["TenseigoTokens"], path: "ios/Sources/TenseigoUI", resources: [.copy("Resources/Fonts"), .copy("Resources/Icons"), .copy("Resources/Text")]),
    .testTarget(name: "TenseigoUITests", dependencies: ["TenseigoUI"], path: "ios/Tests/TenseigoUITests"),
    // 문서 사이트의 SwiftUI 예제를 감싸 컴파일만 한다(web/ui/scripts/ios-doc-snippets.ts). 앱 쪽 이름은 편집기 자리표시라 경고로 낮춘다 — 제품이 아닌 테스트 타깃이라 쓰는 앱에는 실리지 않는다
    .testTarget(name: "DocSnippetsTests", dependencies: ["TenseigoUI"], path: "ios/Tests/DocSnippets", swiftSettings: [.unsafeFlags(["-Xfrontend", "-warn-on-editor-placeholder"])]),
  ],
  swiftLanguageModes: [.v6]
)
