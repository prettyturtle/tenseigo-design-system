import SwiftUI
import TenseigoUI

/// Banner — 종류 다섯 · 닫기 + 버튼 · 좁을 때 버튼이 아래 줄로 · 열고 닫기
struct BannerPage: View {
  @Environment(\.tenseigo) private var ts
  @State private var event = true
  @State private var offline = false

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "화면 맨 위", note: "화면 맨 위 첫 줄에 둡니다. 닫으면 높이를 접고, 아래 내용은 withAnimation 으로 함께 올라옵니다(동작 줄이기에서는 투명도만).") {
        VStack(spacing: 0) {
          TBanner(open: event, tone: .accent, title: "봄 이벤트", text: "4월 20일까지 お花見 장면이 열려요.", onDismiss: { withAnimation(TenseigoEase.emphasized(TenseigoDuration.base)) { event = false } }) {
            TButton("보러 가기", variant: .secondary, size: .sm) {}
          }
          TBanner(open: offline, tone: .danger, icon: .wifiOff, title: "인터넷 연결이 끊겼어요", text: "답은 이 기기에 저장되고, 연결되면 보내요.")
          Text("화면 내용").tenseigoText(ts.type.body).foregroundStyle(ts.colors.text)
            .frame(maxWidth: .infinity, minHeight: TenseigoSpace.s16)
            .background(ts.colors.surface)
        }
        .clipShape(RoundedRectangle(cornerRadius: TenseigoRadius.md))
        HStack(spacing: TenseigoSpace.s2) {
          TButton(event ? "이벤트 띠 닫기" : "이벤트 띠 열기", variant: .secondary, size: .sm) { withAnimation(TenseigoEase.emphasized(TenseigoDuration.base)) { event.toggle() } }
          TButton(offline ? "다시 연결" : "연결 끊기", variant: .secondary, size: .sm) { withAnimation(TenseigoEase.emphasized(TenseigoDuration.base)) { offline.toggle() } }
        }
      }
      CatalogSection(title: "종류", note: "accent 는 계절 이벤트 같은 반가운 소식입니다. 위험은 하던 말을 끊고 바로 읽습니다.") {
        TBanner(tone: .info, title: "점검 안내", text: "12월 3일 새벽 2시부터 30분 동안 쉬어요.")
        TBanner(tone: .accent, title: "봄 이벤트", text: "4월 20일까지 열려요.")
        TBanner(tone: .success, title: "다시 연결됐어요", text: "저장해 둔 답을 보냈어요.")
        TBanner(tone: .warning, title: "저장 공간이 거의 찼어요")
        TBanner(tone: .danger, title: "인터넷 연결이 끊겼어요", text: "답은 이 기기에 저장돼요.")
      }
      CatalogSection(title: "좁을 때", note: "문장 자리가 모자라면 버튼이 아래 줄로 내려갑니다.") {
        TBanner(tone: .info, title: "새 버전이 나왔어요", text: "업데이트하면 바로 쓸 수 있어요.", onDismiss: {}) {
          TButton("업데이트", variant: .secondary, size: .sm) {}
        }
        .frame(maxWidth: TenseigoComponent.Popover.maxWidth)
      }
    }
  }
}
