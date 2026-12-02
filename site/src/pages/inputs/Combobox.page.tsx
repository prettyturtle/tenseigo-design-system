import { Combobox } from '@tenseigo/ui/inputs/Combobox';
import type { SelectOption } from '@tenseigo/ui/inputs/Select';
import contract from '@tenseigo/ui/inputs/Combobox.contract.json';
import { useState } from 'react';
import { asset, ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'Combobox',
  category: 'inputs',
  order: 10,
  description: '찾아 고르기 — 글자를 치면 목록이 좁혀집니다. 일본어·한국어 입력기 조합 중에는 좁히지 않고, 조합이 끝난 글자로 좁힙니다.',
  status: 'stable',
};

const PEOPLE = [
  { value: 'sakura', label: '사쿠라', avatar: { name: '사쿠라', src: asset('/characters/sakura.png') }, description: '소꿉친구 · 유치원부터', keywords: ['さくら'] },
  { value: 'kenta', label: '켄타', avatar: { name: '켄타', src: asset('/characters/kenta.png') }, description: '초등학교 친구 · 게임을 좋아해요' },
  { value: 'tanaka', label: '다나카 선생님', avatar: { name: '다나카', src: asset('/characters/tanaka.png') }, description: '중학교 담임' },
  { value: 'daichi', label: '다이치 선배', avatar: { name: '다이치', src: asset('/characters/daichi.png') }, description: '야구부 · 중학교 2학년' },
];


const WORDS = [
  { value: 'senpai', prefix: '先輩', label: '선배', keywords: ['せんぱい', 'senpai'] },
  { value: 'sensei', prefix: '先生', label: '선생님', keywords: ['せんせい', 'sensei'] },
  { value: 'tomodachi', prefix: '友達', label: '친구', keywords: ['ともだち', 'tomodachi'] },
  { value: 'bukatsu', prefix: '部活', label: '부활동', keywords: ['ぶかつ', 'bukatsu'] },
  { value: 'kyoushitsu', prefix: '教室', label: '교실', keywords: ['きょうしつ'] },
  { value: 'shukudai', prefix: '宿題', label: '숙제', keywords: ['しゅくだい'] },
  { value: 'kyuushoku', prefix: '給食', label: '급식', keywords: ['きゅうしょく'] },
  { value: 'hanami', prefix: '花見', label: '꽃구경', keywords: ['はなみ'] },
];

function WordDemo() {
  const [word, setWord] = useState('');
  const picked = WORDS.find((w) => w.value === word);
  return (
    <div className="w-full max-w-sm">
      <Combobox
        label="단어 고르기"
        options={WORDS}
        value={word}
        onValueChange={setWord}
        placeholder="뜻 · 한자 · 히라가나로 찾기"
        help={picked ? `${picked.prefix} — ${picked.label}` : '「せん」을 치면 先輩 · 先生 이 남아요'}
      />
    </div>
  );
}

const POPULAR = ['도쿄 여행', '편의점 일본어', '자기소개'];

/** #7 검색 제안 — 최근 검색어(지우기 ×) + 인기 검색어, 목록에 없는 글자도 Enter 로 검색 */
function SearchDemo() {
  const [q, setQ] = useState('');
  const [recent, setRecent] = useState(['강남역 맛집', '오사카 사투리', '존댓말']);
  const [last, setLast] = useState('');
  const options: SelectOption[] = [
    ...recent.map((r) => ({ value: r, label: r, group: '최근 검색어', removable: true })),
    ...POPULAR.filter((p) => !recent.includes(p)).map((p) => ({ value: p, label: p, group: '인기 검색어' })),
  ];
  const search = (text: string) => {
    const t = text.trim();
    if (!t) return;
    setLast(t);
    setRecent((r) => [t, ...r.filter((x) => x !== t)].slice(0, 5));
  };
  return (
    <div className="w-full max-w-sm">
      <Combobox
        label="검색"
        hideLabel
        freeText
        options={options}
        value={q}
        onValueChange={setQ}
        onSubmit={search}
        onRemoveOption={(v) => setRecent((r) => r.filter((x) => x !== v))}
        placeholder="검색어를 입력해 주세요"
        help={last ? `「${last}」 검색 결과를 보여 줘요` : '칸을 누르면 최근 검색어가 보여요'}
      />
    </div>
  );
}

const DOMAINS = ['naver.com', 'gmail.com', 'daum.net', 'kakao.com', 'nate.com'];

/** #30 이메일 도메인 추천 — @ 뒤를 치면 맞는 도메인을 추천 (고르지 않아도 친 주소 그대로) */
function EmailDemo() {
  const [email, setEmail] = useState('');
  const at = email.indexOf('@');
  const options: SelectOption[] =
    at > 0 ? DOMAINS.filter((d) => d.startsWith(email.slice(at + 1))).map((d) => ({ value: `${email.slice(0, at)}@${d}`, label: `${email.slice(0, at)}@${d}` })) : [];
  return (
    <div className="w-full max-w-sm">
      <Combobox label="이메일" freeText leadingIcon={null} options={options} value={email} onValueChange={setEmail} placeholder="name@example.com" help="@ 를 치면 자주 쓰는 도메인을 추천해요" />
    </div>
  );
}

export default function ComboboxPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { Combobox } from '@tenseigo/ui/inputs/Combobox';" />
      <Section title="예제">
        <Example
          code={{
            web: `<Combobox
  label="단어 고르기"
  options={[{ value: 'senpai', prefix: '先輩', label: '선배', keywords: ['せんぱい'] }, …]}
  value={word}
  onValueChange={setWord}
/>`,
            swift: `TCombobox(
  "단어 고르기",
  options: [TSelectOption(value: "senpai", label: "선배", prefix: "先輩", keywords: ["せんぱい"]), …],
  value: $word
)`,
            kotlin: `TCombobox(
  label = "단어 고르기",
  options = listOf(TSelectOption(value = "senpai", label = "선배", prefix = "先輩", keywords = listOf("せんぱい")), …),
  value = word,
  onValueChange = { word = it },
)`,
          }}
        >
          <WordDemo />
        </Example>
        <Example
          title="묶음"
          description="Select 와 같이 group 이 같은 칸끼리 묶음(role=group)이 되고, 묶음 위에 작은 머리글이 붙습니다. 좁혀도 남은 칸은 자기 묶음 아래에 보입니다. 머리글은 고를 수 없고 키보드 이동에서도 건너뜁니다."
          code={{
            web: `<Combobox
  label="인물 찾기"
  options={[
    { value: 'me', label: '하루 (주인공)', group: '이 장면 등장인물' },
    { value: 'sakura', label: '사쿠라', group: '다른 인물' },
  ]}
/>`,
            swift: `TCombobox(
  "인물 찾기",
  options: [
    TSelectOption(value: "me", label: "하루 (주인공)", group: "이 장면 등장인물"),
    TSelectOption(value: "sakura", label: "사쿠라", group: "다른 인물"),
  ],
  value: $who
)`,
            kotlin: `TCombobox(
  label = "인물 찾기",
  options = listOf(
    TSelectOption(value = "me", label = "하루 (주인공)", group = "이 장면 등장인물"),
    TSelectOption(value = "sakura", label = "사쿠라", group = "다른 인물"),
  ),
  value = who,
  onValueChange = { who = it },
)`,
          }}
        >
          <Combobox
            className="w-72"
            label="인물 찾기"
            options={[
              { value: 'me', label: '하루 (주인공)', group: '이 장면 등장인물' },
              { value: 'aoi', label: '아오이', group: '이 장면 등장인물' },
              { value: 'sakura', label: '사쿠라', group: '다른 인물' },
              { value: 'ken', label: '켄', group: '다른 인물' },
            ]}
          />
        </Example>
        <Example
          title="얼굴 · 설명이 있는 칸 · 휴대폰에서는 아래 시트로"
          description="avatar · thumbnail · description 은 Select 와 같습니다. presentation=&quot;auto&quot; 면 휴대폰에서 찾기 칸이 붙은 아래 시트를 엽니다 — 칸은 고른 값만 보이고, 글자는 시트 안 찾기 칸에 칩니다. 이 예제는 넓은 화면에서도 보이게 presentation=&quot;sheet&quot; 로 고정했습니다. 열린 채 기기를 돌리거나 창 크기가 바뀌어도 연 모양(떠 있는 목록 · 시트)을 지킵니다."
          code={{
            web: `<Combobox label="인물 찾기" options={people} presentation="auto" placeholder="이름으로 찾기" />`,
            swift: `TCombobox("인물 찾기", options: people, value: $who, presentation: .auto, placeholder: "이름으로 찾기")   // 휴대폰은 .sheet + .searchable`,
            kotlin: `TCombobox(label = "인물 찾기", options = people, value = who, onValueChange = { who = it }, presentation = TPresentation.Auto, placeholder = "이름으로 찾기")`,
          }}
        >
          <Combobox className="w-72" label="인물 찾기" options={PEOPLE} presentation="sheet" placeholder="이름으로 찾기" />
        </Example>
        <Example
          title="칸 id · 다른 말로 쓴 칸 (lang)"
          description="id 를 주면 입력칸에 그대로 붙고 라벨도 그 id 를 가리킵니다. 오류 요약(ErrorSummary)의 링크가 이 칸으로 포커스를 옮길 수 있습니다. 칸에 lang 을 주면 목록의 라벨과, 고른 값을 보이는 동안의 입력칸에 lang 속성이 붙습니다."
          code={{
            web: `<Combobox
  id="word"
  label="낱말"
  options={[{ value: 'sensei', label: '先生', lang: 'ja', keywords: ['선생님'] }, …]}
/>`,
            swift: `// snippet: partial
TCombobox("낱말", options: words, value: $word)
  .focused($focus, equals: .word)`,
            kotlin: `TCombobox(label = "낱말", options = words, value = word, onValueChange = { word = it }, modifier = Modifier.focusRequester(wordFocus))`,
          }}
        >
          <Combobox
            className="w-72"
            id="doc-combobox-word"
            label="낱말"
            defaultValue="sensei"
            options={[
              { value: 'sensei', label: '先生', lang: 'ja', keywords: ['선생님', 'せんせい'] },
              { value: 'tomodachi', label: '友達', lang: 'ja', keywords: ['친구', 'ともだち'] },
              { value: 'kyoushitsu', label: '教室', lang: 'ja', keywords: ['교실', 'きょうしつ'] },
            ]}
          />
        </Example>
      </Section>
      <Section
        title="직접 입력 · 최근 검색어"
        description="freeText 를 켜면 목록에 없는 글자도 값이 됩니다. 목록은 추천일 뿐이라 첫 칸을 미리 고르지 않고, Enter 는 친 글자를 냅니다(onSubmit). ↓ 로 추천을 가리킨 뒤 Enter 를 누르면 그 추천을 냅니다. removable 보기는 줄 끝 × 나 Shift+Delete 로 지웁니다. 머리글은 group 으로 붙입니다. 앱에서는 칸 아래 자리가 키보드에 가리면 목록을 칸 위로 열고, 하드웨어 키보드의 ↑↓ · Return 도 같습니다. onNext 를 주면 고르거나 낸 뒤 다음 칸으로 갑니다."
      >
        <Example
          title="검색 제안 — 최근 검색어 · 인기 검색어"
          code={{
            web: `<Combobox
  label="검색"
  hideLabel
  freeText
  options={[
    ...recent.map((r) => ({ value: r, label: r, group: '최근 검색어', removable: true })),
    ...popular.map((p) => ({ value: p, label: p, group: '인기 검색어' })),
  ]}
  value={query}
  onValueChange={setQuery}
  onSubmit={search}                                  // Enter · 추천 고르기
  onRemoveOption={(v) => setRecent(recent.filter((x) => x !== v))}
  placeholder="검색어를 입력해 주세요"
/>`,
            swift: `TCombobox(
  "검색",
  hideLabel: true,
  freeText: true,
  options: recent.map { TSelectOption(value: $0, label: $0, group: "최근 검색어", removable: true) }
         + popular.map { TSelectOption(value: $0, label: $0, group: "인기 검색어") },
  value: $query,
  placeholder: "검색어를 입력해 주세요",
  onSubmit: search,
  onRemoveOption: { v in recent.removeAll { $0 == v } }
)`,
            kotlin: `TCombobox(
  label = "검색",
  hideLabel = true,
  freeText = true,
  options = recent.map { TSelectOption(value = it, label = it, group = "최근 검색어", removable = true) } +
            popular.map { TSelectOption(value = it, label = it, group = "인기 검색어") },
  value = query,
  onValueChange = { query = it },
  placeholder = "검색어를 입력해 주세요",
  onSubmit = ::search,
  onRemoveOption = { v -> recent = recent - v },
)`,
          }}
        >
          <SearchDemo />
        </Example>
        <Example
          title="이메일 도메인 추천"
          description="@ 뒤를 치면 맞는 도메인만 추천합니다. 추천이 없으면 목록을 닫아 두고, 고르지 않아도 친 주소가 그대로 값입니다."
          code={{
            web: `const at = email.indexOf('@');
const options = at > 0
  ? DOMAINS.filter((d) => d.startsWith(email.slice(at + 1))).map((d) => ({ value: \`\${email.slice(0, at)}@\${d}\`, label: … }))
  : [];

<Combobox label="이메일" freeText leadingIcon={null} options={options} value={email} onValueChange={setEmail} />`,
            swift: `TCombobox("이메일", freeText: true, leadingIcon: nil, options: domainSuggestions(email), value: $email)
  .keyboardType(.emailAddress)
  .textContentType(.emailAddress)`,
            kotlin: `TCombobox(
  label = "이메일",
  freeText = true,
  leadingIcon = null,
  options = domainSuggestions(email),
  value = email,
  onValueChange = { email = it },
  keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Email),
)`,
          }}
        >
          <EmailDemo />
        </Example>
      </Section>
      <Section title="상태">
        <VariantGrid columns={3}>
          <Variant label="default">
            <Combobox className="w-full" label="단어" options={WORDS} placeholder="찾기" help="빈 칸" />
          </Variant>
          <Variant label="selected">
            <Combobox className="w-full" label="단어" options={WORDS} defaultValue="hanami" help="고른 값이 칸에 보여요" />
          </Variant>
          <Variant label="focused">
            <Combobox className="w-full" label="단어" options={WORDS} focusVisual placeholder="찾기" help="포커스 고리" />
          </Variant>
          <Variant label="error">
            <Combobox className="w-full" label="단어" options={WORDS} status="error" placeholder="찾기" help="목록에서 선택해 주세요" />
          </Variant>
          <Variant label="disabled">
            <Combobox className="w-full" label="단어" options={WORDS} disabled defaultValue="senpai" help="바꿀 수 없어요" />
          </Variant>
        </VariantGrid>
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
