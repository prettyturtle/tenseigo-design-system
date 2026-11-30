import { SocialButton } from '@tenseigo/ui/actions/SocialButton';
import contract from '@tenseigo/ui/actions/SocialButton.contract.json';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'SocialButton',
  category: 'actions',
  order: 5,
  description: '카카오·구글 로그인 버튼. 색·로고는 각 회사 버튼 지침 값 그대로이고(모서리는 카카오 지침 12 에 구글도 맞춤), 어두운 화면에서도 바뀌지 않습니다.',
  status: 'stable',
};

export default function SocialButtonPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { SocialButton } from '@tenseigo/ui/actions/SocialButton';" />

      <Section
        title="예제"
        description="로그인 화면에서는 두 버튼을 같은 크기로 나란히 둡니다. 구글 지침은 구글 버튼이 다른 방식보다 덜 눈에 띄지 않게 하라고 요구합니다."
      >
        <Example
          code={{
            web: `<SocialButton provider="kakao" block>카카오 로그인</SocialButton>
<SocialButton provider="google" block>Google 계정으로 계속</SocialButton>`,
            swift: `TSocialButton("카카오 로그인", provider: .kakao) { signIn(.kakao) }
TSocialButton("Google 계정으로 계속", provider: .google) { signIn(.google) }`,
            kotlin: `TSocialButton(text = "카카오 로그인", provider = TSocialProvider.Kakao, onPress = { signIn(Kakao) })
TSocialButton(text = "Google 계정으로 계속", provider = TSocialProvider.Google, onPress = { signIn(Google) })`,
          }}
        >
          <div className="flex w-full max-w-80 flex-col gap-2">
            <SocialButton provider="kakao" block>
              카카오 로그인
            </SocialButton>
            <SocialButton provider="google" block>
              Google 계정으로 계속
            </SocialButton>
          </div>
        </Example>

        <Example
          title="크기"
          code={{
            web: `<SocialButton provider="kakao" size="md">로그인</SocialButton>
<SocialButton provider="google" size="md">Google 계정으로 로그인</SocialButton>`,
            swift: `TSocialButton("로그인", provider: .kakao, size: .md) { }
TSocialButton("Google 계정으로 로그인", provider: .google, size: .md) { }`,
            kotlin: `TSocialButton(text = "로그인", provider = TSocialProvider.Kakao, size = TButtonSize.Md, onPress = { })
TSocialButton(text = "Google 계정으로 로그인", provider = TSocialProvider.Google, size = TButtonSize.Md, onPress = { })`,
          }}
        >
          <SocialButton provider="kakao" size="md">
            로그인
          </SocialButton>
          <SocialButton provider="google" size="md">
            Google 계정으로 로그인
          </SocialButton>
        </Example>
      </Section>

      <Section title="변형과 상태" description="기본 · 비활성 · 로딩. 색은 모드·계절을 따르지 않고 회사 지침 값으로 고정입니다. 위 막대에서 어두운 화면으로 바꿔도 같습니다.">
        <VariantGrid columns={2}>
          <Variant label="kakao" note="socialButton.kakao.* — 카카오 지침의 노랑 면 · 검정 심볼 · 검정 85% 글">
            <div className="flex flex-col items-center gap-2.5">
              <SocialButton provider="kakao">카카오 로그인</SocialButton>
              <SocialButton provider="kakao" disabled>
                카카오 로그인
              </SocialButton>
              <SocialButton provider="kakao" loading>
                카카오 로그인
              </SocialButton>
            </div>
          </Variant>
          <Variant label="google" note="socialButton.google.* — Light 테마: 흰 면 · 회색 안쪽 1px 선 · 짙은 회색 글">
            <div className="flex flex-col items-center gap-2.5">
              <SocialButton provider="google">Google 계정으로 계속</SocialButton>
              <SocialButton provider="google" disabled>
                Google 계정으로 계속
              </SocialButton>
              <SocialButton provider="google" loading>
                Google 계정으로 계속
              </SocialButton>
            </div>
          </Variant>
        </VariantGrid>
      </Section>

      <Section title="알려진 차이">
        <ul className="flex flex-col gap-2 text-body text-text-muted">
          <li>글꼴: 구글 최신 지침(영문)의 버튼 글꼴은 Google Sans Medium 이라(한국어판 문서는 옛 Roboto), Google Fonts 의 기존 글꼴 링크에 Google Sans 를 더해 구글 버튼 글에만 씁니다. 한글은 앱 글꼴로 넘어갑니다.</li>
          <li>여백: 안쪽 여백과 글자 사이 간격은 Button 값이라 구글 웹 버튼의 왼쪽 12 · 로고와 글 10 과 다릅니다. 글을 가운데 정렬하므로 모양 차이는 작습니다.</li>
          <li>글자 크기: 구글 지침은 14/20 이지만 이 부품은 Button 과 같은 크기(lg 는 type.body, md 는 type.label)를 씁니다. 둘 다 구글 지침보다 큽니다.</li>
          <li>모서리: 12 는 카카오 지침 값입니다. 구글 버튼의 모서리는 둘이 같은 무게로 보이도록 우리가 12 로 맞춘 것입니다.</li>
        </ul>
      </Section>

      <Section title="속성">
        <PropsTable props={contract.props} />
      </Section>

      <Section
        title="플랫폼 계약"
        description="웹 구현이 아니라 이 계약이 기준입니다. 로고는 각 회사의 공식 그림이라 지어내거나 바꾸지 않습니다 (web/ui/src/actions/SocialButton.contract.json)."
      >
        <ContractPanel contract={contract} />
      </Section>
    </>
  );
}
