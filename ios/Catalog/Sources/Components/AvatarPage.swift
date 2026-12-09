import SwiftUI
import TenseigoUI

/// 아바타 — sm · md · lg · xl, 그림 · 머리글자 · 직접 그린 얼굴, accent · neutral, 실패, 꾸밈
struct AvatarPage: View {
  @Environment(\.tenseigo) private var ts

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "크기", note: "28 · 44 · 64 · 96 입니다. 머리글자는 원 크기에 맞춘 고정 비율이라 큰 글자 설정을 따르지 않습니다.") {
        HStack(alignment: .bottom, spacing: TenseigoSpace.s3) {
          ForEach(TAvatarSize.allCases, id: \.self) { s in
            TAvatar(name: "大地", size: s)
          }
        }
        HStack(alignment: .bottom, spacing: TenseigoSpace.s3) {
          ForEach(TAvatarSize.allCases, id: \.self) { s in
            TAvatar(name: "Mina Kim", size: s, src: SamplePicture.face)
          }
        }
      }
      CatalogSection(title: "머리글자", note: "한자 · 가나 · 한글은 첫 글자 하나, 로마자는 앞 두 낱말의 첫 글자입니다. accent 는 계절 포인트, neutral 은 회색 바탕입니다.") {
        HStack(spacing: TenseigoSpace.s3) {
          TAvatar(name: "大地")
          TAvatar(name: "さくら")
          TAvatar(name: "사쿠라")
          TAvatar(name: "Mina Kim", tone: .neutral)
          TAvatar(name: "다이치 선배", initials: "DS", tone: .neutral)
        }
      }
      CatalogSection(title: "그림 · 직접 그린 얼굴 · 실패", note: "그림 주소를 받으면 원을 채웁니다. 3D 캐릭터처럼 얼굴을 직접 그릴 수도 있습니다. 못 불러오면 머리글자로 돌아갑니다.") {
        HStack(spacing: TenseigoSpace.s3) {
          TAvatar(name: "사쿠라", src: SamplePicture.face)
          TAvatar(name: "다이치 선배") {
            ZStack {
              LinearGradient(colors: [ts.colors.seasonSpring, ts.colors.accentSoft], startPoint: .top, endPoint: .bottom)
              TIcon(.userRound, size: .lg).foregroundStyle(ts.colors.accentStrong)
            }
          }
          TAvatar(name: "깨진 그림", src: "data:,")
        }
      }
      CatalogSection(title: "꾸밈", note: "옆에 이름이 글자로 있으면 decorative 로 읽기에서 뺍니다.") {
        HStack(spacing: TenseigoSpace.s2) {
          TAvatar(name: "다이치", size: .sm, decorative: true)
          Text("다이치 선배 · 배구부 2학년").tenseigoText(ts.type.body).foregroundStyle(ts.colors.text)
        }
      }
    }
  }
}
