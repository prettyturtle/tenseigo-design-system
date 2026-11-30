import { Prose } from '@tenseigo/ui/data-display/Prose';
import contract from '@tenseigo/ui/data-display/Prose.contract.json';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';
import { A11yNotes } from '../backoffice/AdminKit.tsx';

export const meta: PageMeta = {
  title: 'Prose',
  category: 'data-display',
  order: 27,
  description: '긴 글 상자. 약관 · 개인정보 처리방침 · 도움말 · 문법 메모처럼 그냥 HTML 로 쓴 글에 글자와 간격 토큰을 입히고 한 줄 길이를 읽기 좋게 묶습니다.',
  status: 'beta',
};

function Terms() {
  return (
    <>
      <h1>서비스 이용약관</h1>
      <p>
        이 약관은 Tenseigo 가 제공하는 학습 서비스를 이용할 때의 권리와 의무를 정해요. <strong>유료 구독</strong>은 결제한 날부터 바로 적용돼요.
      </p>
      <h2>제2조 구독과 해지</h2>
      <ol>
        <li>구독은 월간 · 연간 두 가지예요.</li>
        <li>
          해지는 언제든 할 수 있어요. 남은 기간은 <mark>다음 결제일까지</mark> 그대로 쓸 수 있어요.
          <ul>
            <li>연간 구독은 남은 달만큼 환불돼요.</li>
          </ul>
        </li>
      </ol>
      <blockquote>환불 기준은 「요금제」 화면에서도 볼 수 있어요.</blockquote>
      <h3>문의</h3>
      <p>
        궁금한 점은 <a href="#prose-terms">고객센터</a>에 남겨 주세요.
      </p>
    </>
  );
}

function Grammar() {
  return (
    <>
      <h2>て형 만들기</h2>
      <p>
        동사 끝을 바꿔 <code>て</code> 를 붙여요. 「~하고」 「~해서」처럼 문장을 이을 때 써요.
      </p>
      <table>
        <thead>
          <tr>
            <th>사전형</th>
            <th>て형</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td lang="ja">書く</td>
            <td lang="ja">書いて</td>
          </tr>
          <tr>
            <td lang="ja">飲む</td>
            <td lang="ja">飲んで</td>
          </tr>
        </tbody>
      </table>
      <pre>
        <code>{'行く → 行って (예외)'}</code>
      </pre>
      <hr />
      <p>
        <em>예외</em> 하나만 외우면 돼요.
      </p>
    </>
  );
}

export default function ProsePage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { Prose } from '@tenseigo/ui/data-display/Prose';" />
      <Section title="예제">
        <Example
          align="start"
          description="안의 h1 · p · ol · blockquote · a 에 클래스를 달지 않았습니다. 글자 크기 · 간격 · 링크 모양은 Prose 가 토큰으로 입힙니다."
          code={{
            web: `<Prose>
  <h1>서비스 이용약관</h1>
  <p>이 약관은 … <strong>유료 구독</strong>은 …</p>
  <h2>제2조 구독과 해지</h2>
  <ol><li>…</li></ol>
</Prose>`,
            swift: `TProse(markdown: """
# 서비스 이용약관
이 약관은 … **유료 구독**은 …
## 제2조 구독과 해지
1. …
""")`,
            kotlin: `TProse(
  markdown = """
    # 서비스 이용약관
    이 약관은 … **유료 구독**은 …
    ## 제2조 구독과 해지
    1. …
  """.trimIndent(),
)`,
          }}
        >
          <Prose id="prose-terms">
            <Terms />
          </Prose>
        </Example>
      </Section>
      <Section title="크기" description="md 는 문서 화면, sm 은 시트 · 팝오버 안의 짧은 설명과 문법 메모에 씁니다. 표 · 코드 · 구분선 · 강조도 같은 토큰으로 그립니다.">
        <VariantGrid columns={2}>
          <Variant label="sm" note="문법 메모">
            <Prose size="sm">
              <Grammar />
            </Prose>
          </Variant>
          <Variant label="md" note="기본">
            <Prose>
              <Grammar />
            </Prose>
          </Variant>
        </VariantGrid>
      </Section>
      <Section
        title="줄바꿈"
        description={'한국어는 어절(띄어쓰기) 사이에서만 줄을 바꾸고, 일본어는 작은 가나 · 장음 · 문장 부호를 줄 앞에 두지 않습니다(금칙 처리). Prose 가 따로 정하지 않고 공통 CSS(styles.css)의 lang 규칙을 물려받으므로, 일본어 글에는 lang="ja" 를 답니다.'}
      >
        <Example
          align="start"
          description="좁은 칸(폭 12em)에서 「배울 수 있어요」가 「배울 수 있어」 / 「요」로 갈리지 않고, 「ちょっと」의 っ가 줄 앞에 오지 않습니다. 칸보다 긴 주소만 아무 데서나 끊습니다."
          code={{
            web: `<Prose size="sm">
  <p>…한국어 문단…</p>
  <p lang="ja">…日本語の段落…</p>
</Prose>`,
            swift: `// SwiftUI Text 의 기본 줄바꿈(standard 전략 — hangulWordPriority 포함)이 한국어는 어절 단위로, 일본어는 금칙 처리해 꺾는다
TProse(markdown: koMarkdown)
Text(jaLine).environment(\\.locale, Locale(identifier: "ja"))`,
            kotlin: `// 한국어 — 어절 단위 (WordBreak.Phrase, Android 13+)
Text(koText, style = TTheme.type.body.copy(lineBreak = LineBreak(LineBreak.Strategy.HighQuality, LineBreak.Strictness.Normal, LineBreak.WordBreak.Phrase)))
// 일본어 — 금칙 strict
Text(jaText, style = TTheme.type.body.copy(localeList = LocaleList("ja"), lineBreak = LineBreak(LineBreak.Strategy.HighQuality, LineBreak.Strictness.Strict, LineBreak.WordBreak.Default)))`,
          }}
        >
          <Prose size="sm" className="w-[12em]">
            <p>오늘 장면에서는 처음 만난 선배에게 인사하는 표현을 배울 수 있어요.</p>
            <p lang="ja">ちょっと待ってください。先輩、おはようございます！</p>
            <p>자세한 설명은 https://tenseigo.example/help/greetings-for-seniors 에 있어요.</p>
          </Prose>
        </Example>
      </Section>

      <Section title="접근성">
        <A11yNotes
          items={[
            '안의 HTML 의미를 그대로 둡니다 — 제목 단계 · 목록 · 표를 읽어 주기가 문서 구조로 읽습니다. 제목 단계를 건너뛰지 않습니다(h2 다음 h4 금지).',
            '한 줄 길이는 글자 폭 기준(약 65글자 폭)이라 큰 글자 설정에서도 한 줄 글자 수가 같습니다.',
            '기울임은 한국어 · 일본어 글꼴에서 비뚤게 합성되므로 em 은 굵기로 강조합니다. 링크는 Link 와 같은 밑줄 · 포커스 고리입니다.',
          ]}
        />
      </Section>
      <Section title="속성">
        <PropsTable props={contract.props} />
      </Section>
      <Section title="플랫폼 계약">
        <ContractPanel contract={contract} />
      </Section>
    </>
  );
}
