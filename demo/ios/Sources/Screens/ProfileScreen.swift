import SwiftUI
import TenseigoUI

/// 내 정보 — 얼굴 · 이름 · 학습 요약 · 메뉴 줄(장바구니 · 설정) · 로그아웃(확인 창)
struct ProfileScreen: View {
  @Environment(DemoStore.self) private var store
  @Environment(\.tenseigo) private var ts
  @Environment(DemoNavigator.self) private var nav
  @State private var confirmLogout = false

  var body: some View {
    TAppScreen {
      TTopBar(title: "내 정보", align: .start)
    } content: {
      VStack(alignment: .leading, spacing: TenseigoSpace.s6) {
        HStack(spacing: TenseigoSpace.s4) {
          TAvatar(name: store.userName, size: .lg, decorative: true)
          VStack(alignment: .leading, spacing: TenseigoSpace.s1) {
            Text(store.userName).tenseigoText(ts.type.headline).foregroundStyle(ts.colors.text)
            Text("7일 연속 학습 중").tenseigoText(ts.type.label).foregroundStyle(ts.colors.textMuted)
          }
        }
        TList {
          TListItem("장바구니", description: store.cartCount > 0 ? "\(store.cartCount)개 담음" : nil, leading: { TIcon(.shoppingCart, size: .md) }, chevron: true) { nav.push(.cart) }
          TListItem("설정", description: "알림 · 화면 모드 · 언어", leading: { TIcon(.settings, size: .md) }, chevron: true) { nav.push(.settings) }
        }
        TList {
          TListItem("로그아웃", leading: { TIcon(.logOut, size: .md) }, destructive: true) { confirmLogout = true }
        }
      }
    }
    .tDialog(isPresented: $confirmLogout, title: "로그아웃할까요?", description: "장바구니에 담은 클래스는 비워져요.", actions: [
      TDialogAction(value: "cancel", label: "취소", role: .cancel),
      TDialogAction(value: "logout", label: "로그아웃", role: .destructive),
    ], onRequestClose: { reason in
      confirmLogout = false
      if reason == "logout" { store.signOut() }
    })
  }
}
