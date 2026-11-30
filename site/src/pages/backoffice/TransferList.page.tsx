import { TransferList, type TransferOption } from '@tenseigo/ui/backoffice/TransferList';
import { useState } from 'react';
import { Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';
import { A11yNotes, AdminNote, WEB_ONLY, type PropRow } from './AdminKit.tsx';

export const meta: PageMeta = {
  title: 'TransferList',
  category: 'backoffice',
  order: 7.5,
  description: '두 목록 사이에서 항목을 옮깁니다 — 장면에 어휘 붙이기, 역할에 권한 주기처럼. 목록마다 검색과 여러 개 선택이 있고, 목록 높이는 고정이라 옮겨도 화면이 들썩이지 않습니다.',
  status: 'beta',
};

// 문서용 작은 예시 — 실제 화면은 어휘 목록 API 의 결과를 { value: id, label } 로 바꿔 넘긴다
const words: TransferOption[] = [
  { value: 'kashite', label: 'かして', lang: 'ja' },
  { value: 'te-kudasai', label: '〜てください', lang: 'ja' },
  { value: 'te-mo-ii', label: '〜てもいいですか', lang: 'ja' },
  { value: 'otsukaresama', label: 'お疲れ様です', lang: 'ja' },
  { value: 'bukatsu', label: '部活', lang: 'ja' },
  { value: 'senpai', label: '先輩', lang: 'ja' },
  { value: 'kyoushitsu', label: '教室', lang: 'ja' },
  { value: 'toshoshitsu', label: '図書室', lang: 'ja', disabled: true },
  { value: 'ohayou', label: 'おはよう', lang: 'ja' },
  { value: 'arigatou', label: 'ありがとう', lang: 'ja' },
];

function Demo() {
  const [value, setValue] = useState(['senpai', 'bukatsu', 'toshoshitsu']);
  return (
    <div className="flex w-full flex-col gap-3">
      {/* 옮기기 단추는 목록 안 항목을 바꾸는 게 일이다 — 목록 상자는 고정 높이라 그대로이고, 스모크의 들썩임 검사에서는 안쪽을 뺀다 */}
      <div data-smoke-dynamic>
        <TransferList options={words} value={value} onValueChange={setValue} availableLabel="어휘 목록" chosenLabel="이 장면의 어휘" />
      </div>
      <p className="text-caption text-text-muted">이 장면의 어휘: {value.join(', ') || '없음'}</p>
    </div>
  );
}

const props: PropRow[] = [
  { name: 'options', type: 'TransferOption[]', required: true, description: '{ value, label, disabled?, lang? } — 두 목록 모두 이 순서를 따른다. 비활성 항목은 옮길 수 없다' },
  { name: 'value · defaultValue · onValueChange', type: 'string[]', description: '오른쪽(추가한 항목)에 있는 값. 주면 제어' },
  { name: 'availableLabel', type: 'string', default: "'추가할 수 있는 항목'", description: '왼쪽 목록 이름' },
  { name: 'chosenLabel', type: 'string', default: "'추가한 항목'", description: '오른쪽 목록 이름' },
  { name: 'searchable', type: 'boolean', default: 'true', description: '목록마다 검색칸. 고른 항목 · 「모두」 단추는 검색에 보이는 항목만 옮긴다' },
  { name: 'height', type: 'number', default: '280', description: '목록 높이(px) — 항목 수가 바뀌어도 그대로' },
];

export default function TransferListPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { TransferList } from '@tenseigo/ui/backoffice/TransferList';" />
      <AdminNote />
      <Section title="예제">
        <Example
          align="stretch"
          description="왼쪽에서 어휘를 몇 개 선택하고 → 로 옮겨 보세요. 두 번 누르거나 목록에서 Enter 를 눌러도 건너편으로 갑니다. 「図書室」는 비활성이라 옮길 수 없습니다."
          code={`<TransferList
  options={words}                 // { value, label, disabled? }
  value={value}                   // 오른쪽에 있는 값
  onValueChange={setValue}
  availableLabel="어휘 목록"
  chosenLabel="이 장면의 어휘"
/>`}
        >
          <Demo />
        </Example>
        <Example align="stretch" title="검색 없이 · 낮게" code={`<TransferList options={roles} defaultValue={['read']} searchable={false} height={200} />`}>
          <div data-smoke-dynamic className="w-full">
          <TransferList
            options={[
              { value: 'read', label: '읽기' },
              { value: 'draft', label: '초안 작성' },
              { value: 'review', label: '원어민 검수' },
              { value: 'publish', label: '배포' },
            ]}
            defaultValue={['read']}
            searchable={false}
            height={200}
            availableLabel="줄 수 있는 권한"
            chosenLabel="준 권한"
          />
          </div>
        </Example>
      </Section>

      <Section title="속성">
        <PropsTable props={props} />
      </Section>

      <Section title="접근성 · 키보드" description={WEB_ONLY}>
        <A11yNotes
          items={[
            '목록은 여러 개 고르는 listbox(aria-multiselectable) 이고 이름은 목록 제목입니다. 항목은 option 의 aria-selected 로 선택 상태를 읽습니다. 체크 상자는 모양만이고 Tab 자리가 없습니다.',
            '목록마다 Tab 자리는 하나입니다. ↑↓ 로 옮기고 Space 로 선택, Shift+↑↓ 로 선택하며 옮기고, Ctrl+A(맥은 ⌘A) 로 보이는 항목 전부를 선택 · 해제합니다. Enter 는 선택한 항목을 건너편으로 옮깁니다.',
            '가운데 단추 넷은 「선택한 항목 추가」 · 「모두 추가」 · 「선택한 항목 제거」 · 「모두 제거」 이고, 옮길 것이 없으면 꺼집니다.',
            '검색으로 가린 항목은 옮기지 않습니다 — 보이는 항목만 옮깁니다.',
            '검색은 대소문자 · 전각반각을 가리지 않습니다 (osaka 로 ＯＳＡＫＡ 를 찾음) — 다른 찾기 칸과 같은 규칙입니다. 화살표로 옮겨도 목록 안만 구르고 화면은 움직이지 않습니다.',
          ]}
        />
      </Section>
    </>
  );
}
