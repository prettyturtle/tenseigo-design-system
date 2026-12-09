import Testing
@testable import TenseigoUI

@Suite struct LoadingOverlayRules {
  @Test func showsAtOnceOnlyWithoutDelay() {
    #expect(LoadingOverlayModifier.showsAtOnce(loading: true, delay: .zero))
    #expect(!LoadingOverlayModifier.showsAtOnce(loading: true, delay: .milliseconds(400)))
    #expect(!LoadingOverlayModifier.showsAtOnce(loading: false, delay: .zero))
  }
}

@Suite struct LoadingOverlayDone {
  /// 막이 보였던 기다림만 끝을 알린다
  @Test func announcesDoneOnlyAfterTheVeilShowed() {
    #expect(LoadingOverlayModifier.announcesDone(wasShown: true, loading: false))
    #expect(!LoadingOverlayModifier.announcesDone(wasShown: false, loading: false))
    #expect(!LoadingOverlayModifier.announcesDone(wasShown: true, loading: true))
  }

  @Test func doneTextComesFromTheDictionary() {
    #expect(TenseigoMessages.builtin(.ko).ui.loadingDone == "완료했어요")
    #expect(TenseigoMessages.builtin(.ja).ui.loadingDone == "完了しました")
  }
}
