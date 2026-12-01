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
    .target(name: "TenseigoUI", dependencies: ["TenseigoTokens"], path: "ios/Sources/TenseigoUI"),
    .testTarget(name: "TenseigoUITests", dependencies: ["TenseigoUI"], path: "ios/Tests/TenseigoUITests"),
  ],
  swiftLanguageModes: [.v6]
)
