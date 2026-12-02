import SwiftUI
import TenseigoUI

/// 긴 글 — md 문서 · sm 짧은 설명
struct ProsePage: View {
  private let terms = """
    # 서비스 이용약관
    이 약관은 회사가 제공하는 학습 서비스의 이용 조건을 정합니다. **유료 구독**을 시작하기 전에 꼭 읽어 주세요.

    ## 제1조 목적
    이 약관은 회원과 회사 사이의 *권리와 의무*를 정하는 것을 목적으로 합니다.

    ## 제2조 구독과 해지
    1. 구독은 매달 같은 날 자동으로 갱신됩니다.
    2. 언제든 [설정](https://tenseigo.example/settings)에서 해지할 수 있습니다.
      - 해지해도 남은 기간 끝까지 쓸 수 있습니다.

    > 결제 수단을 바꾸면 다음 갱신부터 새 수단으로 결제합니다.

    ### 요금
    | 요금제 | 가격 | 갱신 |
    |---|---|---|
    | 월간 | 9,900원 | 매달 |
    | 연간 | 79,000원 | 매년 |

    ---

    #### 문의
    문의는 `help@tenseigo.example` 로 보내 주세요.
    """

  private let note = """
    ## 「〜てください」
    부탁할 때 씁니다. 동사 て형 뒤에 붙입니다.

    - 待ってください — 기다려 주세요
    - 教えてください — 가르쳐 주세요

    ```
    待つ → 待って → 待ってください
    ```
    """

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "md — 문서", note: "약관 · 개인정보 처리방침 · 도움말 문서에 씁니다. 한 줄 길이를 약 65글자 폭으로 묶습니다.") {
        TProse(markdown: terms)
      }
      CatalogSection(title: "sm — 짧은 설명", note: "시트 · 팝오버 안의 문법 메모처럼 짧은 글에 씁니다. 제목과 간격이 한 단계씩 작습니다.") {
        TProse(markdown: note, size: .sm)
      }
    }
  }
}
