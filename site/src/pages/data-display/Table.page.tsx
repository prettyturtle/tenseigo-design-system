import { heatLevel, type HeatLevel } from '@tenseigo/ui/data-display/CalendarHeatmap';
import { Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow } from '@tenseigo/ui/data-display/Table';
import { Tag } from '@tenseigo/ui/data-display/Tag';
import { Badge } from '@tenseigo/ui/feedback/Badge';
import { cn } from '@tenseigo/ui/lib/cn';
import { formatNumber, formatPercent, maskEmail, maskName, maskPhone } from '@tenseigo/ui/lib/format';
import contract from '@tenseigo/ui/data-display/Table.contract.json';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';
import { A11yNotes } from '../backoffice/AdminKit.tsx';

export const meta: PageMeta = {
  title: 'Table',
  category: 'data-display',
  order: 28,
  description: '정렬 · 선택 없는 기본 표. 제목 · 머리 칸 · 숫자 칸(오른쪽 정렬) · 촘촘함 · 줄무늬 · 머리 고정. 선과 머리 칸은 백오피스 DataTable 과 같습니다.',
  status: 'beta',
};

const ROWS = [
  { form: 'ます형', example: '書きます', count: 128 },
  { form: 'て형', example: '書いて', count: 96 },
  { form: 'た형', example: '書いた', count: 74 },
  { form: 'ない형', example: '書かない', count: 51 },
  { form: '가능형', example: '書ける', count: 23 },
  { form: '의지형', example: '書こう', count: 9 },
];

/** nowrap — 칸 글을 줄바꿈하지 않아, 좁은 상자에서 표가 가로로 밀린다 */
function Forms({ rows = ROWS, nowrap = false }: { rows?: typeof ROWS; nowrap?: boolean }) {
  return (
    <>
      <TableHead>
        <TableRow>
          <TableHeaderCell>활용형</TableHeaderCell>
          <TableHeaderCell>예</TableHeaderCell>
          <TableHeaderCell numeric>사용 대사 수</TableHeaderCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {rows.map((r) => (
          <TableRow key={r.form}>
            <TableHeaderCell scope="row">{r.form}</TableHeaderCell>
            <TableCell lang="ja" className={nowrap ? 'whitespace-nowrap' : undefined}>
              {r.example}
            </TableCell>
            <TableCell numeric>{r.count}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </>
  );
}

// 게시판 — 공지는 번호 대신 「공지」 태그로 맨 위에 고정하고, 새 글은 제목 뒤 점
const POSTS = [
  { id: 'n2', notice: true, title: '겨울방학 수업 시간표 안내', author: '운영팀', date: '11.25', views: 1204, isNew: false },
  { id: 'n1', notice: true, title: '이용 약관 변경 알림', author: '운영팀', date: '11.18', views: 860, isNew: false },
  { id: '128', notice: false, title: '문화제 장면에서 「出し物」가 무슨 뜻인가요?', author: '하루', date: '11.27', views: 32, isNew: true },
  { id: '127', notice: false, title: '선배에게 쓰는 말투 정리해 봤어요', author: '아오이', date: '11.26', views: 118, isNew: false },
  { id: '126', notice: false, title: '오늘 연속 등교 30일 달성!', author: '켄', date: '11.26', views: 75, isNew: false },
];

// 재방문 코호트 — 가입한 주마다 그 뒤 n주에 다시 온 비율 (0–1). null 은 아직 오지 않은 주
const COHORTS: { week: string; joined: number; back: (number | null)[] }[] = [
  { week: '11월 1주', joined: 1280, back: [0.62, 0.48, 0.41] },
  { week: '11월 2주', joined: 1415, back: [0.66, 0.51, null] },
  { week: '11월 3주', joined: 1530, back: [0.7, null, null] },
];
// 칸 색은 토큰만 — 낮음 surface2 · 보통 accentSoft · 높음 accentStrong(글자 onAccent)
const cohortCell: Record<HeatLevel, string> = { 0: '', 1: 'bg-surface-2', 2: 'bg-accent-soft', 3: 'bg-accent-strong text-on-accent' };

// 가린 표시 — 목록에 개인정보를 그대로 보이지 않는다. 원래 값은 서버가 보내지 않는 것이 먼저다
const MEMBERS = [
  { name: '홍길동', email: 'gildong.hong@example.com', phone: '010-1234-5678' },
  { name: '남궁민수', email: 'minsu@example.com', phone: '010-9876-5432' },
  { name: 'Yamada Taro', email: 'yu@example.jp', phone: '+81 90-1234-5678' },
];

export default function TablePage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { Table, TableHead, TableBody, TableRow, TableHeaderCell, TableCell } from '@tenseigo/ui/data-display/Table';" />
      <Section title="예제">
        <Example
          align="stretch"
          description='숫자 열은 머리 칸과 칸 모두 numeric 으로 오른쪽에 맞춥니다. 줄 맨 앞 칸은 scope="row" 머리 칸이라 읽어 주기가 줄 이름으로 읽습니다.'
          code={{
            web: `<Table caption="동사 활용">
  <TableHead>
    <TableRow>
      <TableHeaderCell>활용형</TableHeaderCell>
      <TableHeaderCell numeric>사용 대사 수</TableHeaderCell>
    </TableRow>
  </TableHead>
  <TableBody>
    <TableRow>
      <TableHeaderCell scope="row">ます형</TableHeaderCell>
      <TableCell numeric>128</TableCell>
    </TableRow>
  </TableBody>
</Table>`,
            swift: `TTable(caption: "동사 활용", columns: [
  TTableColumn("활용형"),
  TTableColumn("사용 대사 수", numeric: true),
]) {
  TTableRow(header: "ます형", cells: ["128"])
}`,
            kotlin: `TTable(
  caption = "동사 활용",
  columns = listOf(TTableColumn("활용형"), TTableColumn("사용 대사 수", numeric = true)),
) {
  TTableRow(header = "ます형", cells = listOf("128"))
}`,
          }}
        >
          <Table caption="동사 활용">
            <Forms />
          </Table>
        </Example>
      </Section>
      <Section title="변형" description="좁은 화면에서는 상자 안에서 가로로 밀립니다. 넘칠 때만 상자가 Tab 멈춤이 되어 키보드로도 밀 수 있습니다. 머리 고정은 상자에 높이를 줄 때(max-h-*) 그 안에서 고정됩니다.">
        <VariantGrid columns={2}>
          <Variant label="compact" note="백오피스처럼 촘촘하게">
            <Table label="동사 활용" density="compact">
              <Forms rows={ROWS.slice(0, 3)} />
            </Table>
          </Variant>
          <Variant label="zebra" note="짝수 줄 바탕">
            <Table label="동사 활용" zebra>
              <Forms rows={ROWS.slice(0, 4)} />
            </Table>
          </Variant>
          <Variant label="stickyHeader" note="max-h-48 상자 안에서">
            <Table label="동사 활용" stickyHeader className="max-h-48">
              <Forms />
            </Table>
          </Variant>
          <Variant label="좁은 폭" note="줄바꿈 없는 칸이 넘치면 가로로 밀림">
            <div className="w-56">
              <Table caption="동사 활용">
                <Forms rows={ROWS.slice(0, 2)} nowrap />
              </Table>
            </div>
          </Variant>
        </VariantGrid>
      </Section>
      <Section title="만들어 쓰는 예" description="새 부품 없이 Table 칸에 Tag · Badge · format 함수를 넣어 만듭니다.">
        <Example
          align="stretch"
          title="게시판 줄 — 공지 고정 · 새 글"
          description="공지는 번호 칸에 「공지」 태그를 두고 맨 위에 고정합니다. 새 글은 제목 뒤 점 배지이고, 읽기 프로그램에는 「새 글」로 읽어 줍니다. 날짜 · 조회 수는 숫자 칸입니다."
          code={{
            web: `<Table caption="이야기 게시판" density="compact">
  <TableHead>
    <TableRow>
      <TableHeaderCell className="w-16">번호</TableHeaderCell>
      <TableHeaderCell>제목</TableHeaderCell>
      <TableHeaderCell>글쓴이</TableHeaderCell>
      <TableHeaderCell numeric>날짜</TableHeaderCell>
      <TableHeaderCell numeric>조회</TableHeaderCell>
    </TableRow>
  </TableHead>
  <TableBody>
    {posts.map((p) => (
      <TableRow key={p.id}>
        <TableCell>{p.notice ? <Tag size="sm" tone="accent">공지</Tag> : p.id}</TableCell>
        <TableCell className={p.notice ? 'font-semibold' : undefined}>
          {p.title} {p.isNew && <Badge dot tone="danger" label="새 글" />}
        </TableCell>
        <TableCell>{p.author}</TableCell>
        <TableCell numeric>{p.date}</TableCell>
        <TableCell numeric>{formatNumber(p.views, { locale: 'ko-KR' })}</TableCell>
      </TableRow>
    ))}
  </TableBody>
</Table>`,
            swift: `// snippet: partial
TTable(caption: "이야기 게시판", density: .compact, columns: [
  TTableColumn("번호"), TTableColumn("제목"), TTableColumn("글쓴이"),
  TTableColumn("날짜", numeric: true), TTableColumn("조회", numeric: true),
]) {
  ForEach(posts) { p in
    TTableRow {
      if p.notice { TTag("공지", tone: .accent, size: .sm) } else { Text(p.number) }
      HStack(spacing: 4) {
        Text(p.title).fontWeight(p.notice ? .semibold : .regular)
        if p.isNew { TBadge(dot: true, tone: .danger, label: "새 글") }
      }
      Text(p.author)
      Text(p.date)
      Text(TFormat.number(p.views, locale: "ko-KR"))
    }
  }
}`,
            kotlin: `TTable(caption = "이야기 게시판", density = TTableDensity.Compact, columns = listOf(
  TTableColumn("번호"), TTableColumn("제목"), TTableColumn("글쓴이"),
  TTableColumn("날짜", numeric = true), TTableColumn("조회", numeric = true),
)) {
  posts.forEach { p ->
    TTableRow {
      if (p.notice) TTag(text = "공지", tone = TTagTone.Accent, size = TTagSize.Sm) else Text(p.number)
      Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
        Text(p.title, fontWeight = if (p.notice) FontWeight.SemiBold else FontWeight.Normal)
        if (p.isNew) TBadge(dot = true, tone = TBadgeTone.Danger, label = "새 글")
      }
      Text(p.author)
      Text(p.date)
      Text(TFormat.number(p.views, locale = "ko-KR"))
    }
  }
}`,
          }}
        >
          <Table caption="이야기 게시판" density="compact">
            <TableHead>
              <TableRow>
                <TableHeaderCell className="w-16">번호</TableHeaderCell>
                <TableHeaderCell>제목</TableHeaderCell>
                <TableHeaderCell>글쓴이</TableHeaderCell>
                <TableHeaderCell numeric>날짜</TableHeaderCell>
                <TableHeaderCell numeric>조회</TableHeaderCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {POSTS.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="tabular-nums">
                    {p.notice ? (
                      <Tag size="sm" tone="accent">
                        공지
                      </Tag>
                    ) : (
                      p.id
                    )}
                  </TableCell>
                  <TableCell className={cn(p.notice && 'font-semibold')}>
                    <span className="inline-flex items-center gap-1.5">
                      {p.title}
                      {p.isNew && <Badge dot tone="danger" label="새 글" />}
                    </span>
                  </TableCell>
                  <TableCell className="whitespace-nowrap">{p.author}</TableCell>
                  <TableCell numeric>{p.date}</TableCell>
                  <TableCell numeric>{formatNumber(p.views, { locale: 'ko-KR' })}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Example>
        <Example
          align="stretch"
          title="재방문 코호트 표"
          description="가입한 주마다 그 뒤 몇 주에 다시 왔는지를 비율로 봅니다. 칸 색은 높을수록 짙고(토큰 surface2 → accentSoft → accentStrong), 칸 안에 비율 글자가 있어 색 없이도 읽힙니다. 아직 오지 않은 주는 비워 둡니다."
          code={{
            web: `const level = (r: number) => heatLevel(r * 100, [45, 60]); // 0–3
const cell = { 0: '', 1: 'bg-surface-2', 2: 'bg-accent-soft', 3: 'bg-accent-strong text-on-accent' };

<Table caption="주별 재방문율" density="compact">
  <TableHead>
    <TableRow>
      <TableHeaderCell>가입 주</TableHeaderCell>
      <TableHeaderCell numeric>가입자</TableHeaderCell>
      <TableHeaderCell numeric>1주 뒤</TableHeaderCell>
      <TableHeaderCell numeric>2주 뒤</TableHeaderCell>
      <TableHeaderCell numeric>3주 뒤</TableHeaderCell>
    </TableRow>
  </TableHead>
  <TableBody>
    {cohorts.map((c) => (
      <TableRow key={c.week}>
        <TableHeaderCell scope="row">{c.week}</TableHeaderCell>
        <TableCell numeric>{formatNumber(c.joined, { locale: 'ko-KR' })}</TableCell>
        {c.back.map((r, i) => (
          <TableCell key={i} numeric className={r === null ? undefined : cell[level(r)]}>
            {r === null ? '' : formatPercent(r, { locale: 'ko-KR' })}
          </TableCell>
        ))}
      </TableRow>
    ))}
  </TableBody>
</Table>`,
            swift: `// snippet: partial
TTable(caption: "주별 재방문율", density: .compact, columns: [
  TTableColumn("가입 주"), TTableColumn("가입자", numeric: true),
  TTableColumn("1주 뒤", numeric: true), TTableColumn("2주 뒤", numeric: true), TTableColumn("3주 뒤", numeric: true),
]) {
  ForEach(cohorts) { c in
    TTableRow(header: c.week) {
      Text(TFormat.number(c.joined, locale: "ko-KR"))
      ForEach(c.back.indices, id: \\.self) { i in
        if let r = c.back[i] {
          let level = heatLevel(r * 100, [45, 60])   // 0–3
          Text(TFormat.percent(r, locale: "ko-KR"))
            .foregroundStyle(level == 3 ? ts.colors.onAccent : ts.colors.text)
            .background([Color.clear, ts.colors.surface2, ts.colors.accentSoft, ts.colors.accentStrong][level])
        } else { Text("") }
      }
    }
  }
}`,
            kotlin: `TTable(caption = "주별 재방문율", density = TTableDensity.Compact, columns = listOf(
  TTableColumn("가입 주"), TTableColumn("가입자", numeric = true),
  TTableColumn("1주 뒤", numeric = true), TTableColumn("2주 뒤", numeric = true), TTableColumn("3주 뒤", numeric = true),
)) {
  cohorts.forEach { c ->
    TTableRow(header = c.week) {
      Text(TFormat.number(c.joined, locale = "ko-KR"))
      c.back.forEach { r ->
        if (r != null) {
          val level = heatLevel(r * 100, 45 to 60) // 0–3
          Text(
            TFormat.percent(r, locale = "ko-KR"),
            color = if (level == 3) Tenseigo.colors.onAccent else Tenseigo.colors.text,
            modifier = Modifier.background(listOf(Color.Transparent, Tenseigo.colors.surface2, Tenseigo.colors.accentSoft, Tenseigo.colors.accentStrong)[level]),
          )
        }
        else Text("")
      }
    }
  }
}`,
          }}
        >
          <Table caption="주별 재방문율" density="compact">
            <TableHead>
              <TableRow>
                <TableHeaderCell>가입 주</TableHeaderCell>
                <TableHeaderCell numeric>가입자</TableHeaderCell>
                <TableHeaderCell numeric>1주 뒤</TableHeaderCell>
                <TableHeaderCell numeric>2주 뒤</TableHeaderCell>
                <TableHeaderCell numeric>3주 뒤</TableHeaderCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {COHORTS.map((c) => (
                <TableRow key={c.week}>
                  <TableHeaderCell scope="row">{c.week}</TableHeaderCell>
                  <TableCell numeric>{formatNumber(c.joined, { locale: 'ko-KR' })}</TableCell>
                  {c.back.map((r, i) => (
                    <TableCell key={i} numeric className={r === null ? undefined : cohortCell[heatLevel(r * 100, [45, 60])]}>
                      {r === null ? '' : formatPercent(r, { locale: 'ko-KR' })}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Example>
        <Example
          align="stretch"
          title="가린 표시 — 이름 · 이메일 · 휴대폰"
          description="목록에는 개인정보를 가려서 보입니다. maskName 은 첫 글자와 끝 글자만(홍*동), maskEmail 은 앞 두 글자만 남기고 도메인을 숨기며(서버의 가린 이메일과 같은 꼴), maskPhone 은 숫자 차례로 가립니다(휴대폰은 앞 3 · 뒤 4 자리, 그 밖의 번호는 뒤 4 자리만 남기고, 내선은 모두 가림). 원래 값은 서버가 보내지 않는 것이 먼저이고, 이 함수들은 보이는 꼴만 맞춥니다."
          code={{
            web: `import { maskEmail, maskName, maskPhone } from '@tenseigo/ui/lib/format';

maskName('홍길동', { locale: 'ko-KR' });          // 홍*동
maskEmail('gildong.hong@example.com');            // gi***@…
maskEmail('gildong.hong@example.com', { domain: true }); // gi***@example.com
maskPhone('010-1234-5678');                       // 010-****-5678`,
            swift: `// snippet: partial
TFormat.maskName("홍길동", locale: "ko-KR")        // 홍*동
TFormat.maskEmail("gildong.hong@example.com")      // gi***@…
TFormat.maskPhone("010-1234-5678")                 // 010-****-5678`,
            kotlin: `TFormat.maskName("홍길동", locale = "ko-KR")       // 홍*동
TFormat.maskEmail("gildong.hong@example.com")     // gi***@…
TFormat.maskPhone("010-1234-5678")                // 010-****-5678`,
          }}
        >
          <Table caption="회원 목록" density="compact">
            <TableHead>
              <TableRow>
                <TableHeaderCell>이름</TableHeaderCell>
                <TableHeaderCell>가린 이메일</TableHeaderCell>
                <TableHeaderCell>휴대폰</TableHeaderCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {MEMBERS.map((m) => (
                <TableRow key={m.email}>
                  <TableHeaderCell scope="row">{maskName(m.name, { locale: 'ko-KR' })}</TableHeaderCell>
                  <TableCell className="font-mono text-caption">{maskEmail(m.email)}</TableCell>
                  <TableCell className="whitespace-nowrap tabular-nums">{maskPhone(m.phone)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Example>
      </Section>
      <Section title="접근성">
        <A11yNotes
          items={[
            '표 이름은 caption, 제목을 보이지 않게 하려면 hideCaption, 제목이 없으면 label 을 줍니다.',
            '머리 칸은 scope 로 열(col) · 줄(row) 머리를 알립니다. 정렬 · 선택 · 페이지가 필요하면 백오피스 DataTable 을 씁니다.',
            '넘칠 때만 바깥 상자가 region + Tab 멈춤이 됩니다. 넘치지 않으면 쓸데없는 멈춤이 없습니다.',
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
