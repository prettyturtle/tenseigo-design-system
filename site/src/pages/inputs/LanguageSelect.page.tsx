import { LanguageSelect } from '@tenseigo/ui/inputs/LanguageSelect';
import contract from '@tenseigo/ui/inputs/LanguageSelect.contract.json';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';
import { A11yNotes } from '../backoffice/AdminKit.tsx';

export const meta: PageMeta = {
  title: 'LanguageSelect',
  category: 'inputs',
  order: 31,
  description: '화면 언어 고르기. 언어 이름은 그 언어 자신의 말(한국어 · 日本語 · English)로 쓰고, 고른 언어 태그만 넘깁니다. 위 막대용 아이콘 버튼 + 메뉴(compact)와 설정 화면용 Select 칸(field).',
  status: 'beta',
};

const LANGS = ['ko', 'ja', 'en'];

export default function LanguageSelectPage() {
  const [locale, setLocale] = useState('ko');
  return (
    <>
      <PageHeader meta={meta} importLine="import { LanguageSelect } from '@tenseigo/ui/inputs/LanguageSelect';" />

      <Section title="예제">
        <Example
          title="compact — 위 막대"
          description="아이콘 버튼을 누르면 언어 메뉴가 열리고 지금 언어에 체크가 있습니다. 고르면 언어 태그만 넘기고, 저장(쿠키 · 계정 설정)과 화면 언어 바꾸기는 앱이 합니다. 여기서는 바뀐 값만 보여 줍니다."
          code={{
            web: `<LanguageSelect
  value={locale}
  languages={['ko', 'ja', 'en']}
  onValueChange={(next) => {
    document.cookie = \`locale=\${next}; path=/; max-age=31536000\`;
    router.refresh();     // 서버가 쿠키로 첫 화면을 그 언어로 그린다
  }}
/>`,
            swift: `// 앱은 시스템 설정의 앱별 언어를 쓴다 — 앱 안에서는 그 설정을 연다
TIconButton("화면 언어: 한국어", icon: .languages) {
  UIApplication.shared.open(URL(string: UIApplication.openSettingsURLString)!)
}`,
            kotlin: `TLanguageSelect(
  value = locale,
  languages = listOf("ko", "ja", "en"),
  onValueChange = { tag ->
    AppCompatDelegate.setApplicationLocales(LocaleListCompat.forLanguageTags(tag))
  },
)`,
          }}
        >
          <div className="flex items-center gap-3">
            <LanguageSelect value={locale} languages={LANGS} onValueChange={setLocale} />
            <span className="text-caption text-text-muted">고른 값: {locale}</span>
          </div>
        </Example>

        <Example
          title="field — 설정 화면"
          description="Select 칸 그대로입니다. 높이 · 테두리 · 포커스 고리가 다른 입력칸과 같습니다."
          code={{
            web: `<LanguageSelect variant="field" value={locale} onValueChange={setLocale} languages={['ko', 'ja', 'en']} />`,
            swift: `// snippet: partial
Picker("화면 언어", selection: $locale) {
  ForEach(languages) { Text($0.name).tag($0.locale) }
}`,
            kotlin: `TLanguageSelect(variant = LanguageSelectVariant.Field, value = locale, onValueChange = { locale = it })`,
          }}
        >
          <div className="w-full max-w-xs">
            <LanguageSelect variant="field" value={locale} languages={LANGS} onValueChange={setLocale} />
          </div>
        </Example>
      </Section>

      <Section title="모양">
        <VariantGrid columns={2}>
          <Variant label="languages" note="표에 없는 언어는 { locale, name } 으로 이름을 넘긴다">
            <div className="w-full max-w-xs">
              <LanguageSelect
                variant="field"
                value="zh-TW"
                onValueChange={() => {}}
                languages={['ko', 'ja', { locale: 'zh-TW', name: '繁體中文' }]}
              />
            </div>
          </Variant>
          <Variant label="disabled">
            <LanguageSelect value="ko" onValueChange={() => {}} disabled />
          </Variant>
        </VariantGrid>
      </Section>

      <Section title="접근성">
        <A11yNotes
          items={[
            'compact 의 아이콘 버튼은 지금 언어까지 읽어 줍니다 (「화면 언어: 한국어」 · 「表示言語：日本語」).',
            '언어 이름은 화면 언어로 옮기지 않습니다 — 지금 화면 글을 못 읽는 사람도 자기 언어를 찾을 수 있게.',
            '메뉴 항목 · 고르기 칸마다 그 언어의 lang 을 달아, 읽기 프로그램이 日本語 · English 를 그 언어 발음으로 읽습니다.',
            '아무것도 저장하지 않습니다. 서버에서 그리는 화면은 쿠키처럼 서버도 아는 값으로 첫 화면을 그려야 하이드레이션 차이가 없습니다.',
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
