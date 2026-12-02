import SwiftUI
import TenseigoUI

/// CodeBlock — 기본(언어 · 복사) · 줄 번호 · 줄 바꿈 · 미리 칠한 색 · 기록 따라가기(줄 수준)
struct CodeBlockPage: View {
  @Environment(\.tenseigo) private var ts
  @State private var log: [String] = ["INFO 서버 시작", "DEBUG 설정 읽음", "WARN 음성 파일 2개 없음"]

  private let source = """
    import { Button } from '@tenseigo/ui/actions/Button';

    export function Save({ onSave }: { onSave: () => void }) {
      return <Button onClick={onSave}>저장</Button>; // 아주 긴 줄은 칸 안에서만 가로로 굴러갑니다 — 줄 바꿈 버튼으로 바꿀 수 있습니다
    }
    """

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "기본", note: "고정폭 글자 · 언어 표시 · 복사 버튼입니다. 긴 줄은 코드 칸 안에서만 가로로 굴러갑니다.") {
        TCodeBlock(code: "pnpm --filter @tenseigo/web dev", lang: "sh")
      }
      CatalogSection(title: "줄 번호 · 줄 바꿈", note: "줄 번호는 읽지도, 복사에 섞이지도 않습니다. 줄 바꿈 버튼은 눌림 상태로 켜고 끕니다.") {
        TCodeBlock(code: source, lang: "tsx", lineNumbers: true, wrapToggle: true)
      }
      CatalogSection(title: "미리 칠한 색", note: "색칠 엔진은 부품 밖에 둡니다. 서버에서 칠한 조각을 밝게 · 어둡게 두 벌의 색으로 넘깁니다.") {
        TCodeBlock(code: "let ok = true", lang: "swift", tokens: [[
          .init("let", light: ts.colors.accentStrong, dark: ts.colors.accentStrong),
          .init(" ok = "),
          .init("true", light: ts.colors.success, dark: ts.colors.success),
        ]])
      }
      CatalogSection(title: "기록 따라가기", note: "새 줄이 붙으면 맨 아래로 따라갑니다. 위로 굴려 읽는 중이면 멈춥니다. 오류 · 경고 줄은 바탕을, 디버그 줄은 글자를 흐리게 칠합니다.") {
        TCodeBlock(code: log.joined(separator: "\n"), lineNumbers: true, follow: true, lineLevel: { line, _ in
          line.contains("ERROR") ? .error : line.contains("WARN") ? .warning : line.contains("DEBUG") ? .debug : .info
        })
        .frame(maxHeight: TenseigoSpace.s16 * 2)
        TButton("줄 더하기", variant: .secondary, size: .sm) {
          log.append(log.count % 3 == 0 ? "ERROR 저장 실패 \(log.count)" : "INFO 요청 \(log.count)")
        }
      }
    }
  }
}
