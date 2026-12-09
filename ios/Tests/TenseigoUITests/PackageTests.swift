import SwiftUI
import Testing
import TenseigoUI

/// `import TenseigoUI` 하나로 토큰이 보이는지 — 쓰는 앱이 두 모듈을 따로 가져오지 않게
@Test func tokensAreReexported() {
  #expect(TenseigoSpace.s4 > 0)
  #expect(TenseigoColors.resolve(.light, .spring, .app).text != TenseigoColors.resolve(.dark, .spring, .app).text)
}
