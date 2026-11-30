import { Button } from '@tenseigo/ui/actions/Button';
import { SegmentedControl } from '@tenseigo/ui/inputs/SegmentedControl';
import { FAQ } from '@tenseigo/ui/marketing/FAQ';
import { PricingCard } from '@tenseigo/ui/marketing/PricingCard';
import { maxYearlySavings, PLANS, type Billing } from '@tenseigo/ui/marketing/pricing';
import { Link } from '@tenseigo/ui/actions/Link';
import { useState } from 'react';
import { FAQS } from '../content.ts';
import { href } from '../paths.ts';
import { PageIntro, Section, usePageTitle } from '../ui.tsx';

export function Pricing() {
  usePageTitle('요금제');
  const [billing, setBilling] = useState<Billing>('yearly');
  return (
    <>
      <PageIntro eyebrow="요금제" title="필요한 만큼만 고르세요" description={`무료로 시작하고, 더 하고 싶어지면 올리면 됩니다. 연간으로 결제하면 최대 ${maxYearlySavings(PLANS)}% 아껴요.`} />

      <Section>
        <SegmentedControl
          label="결제 주기"
          value={billing}
          onValueChange={(v) => setBilling(v as Billing)}
          options={[
            { value: 'monthly', label: '월간' },
            { value: 'yearly', label: '연간' },
          ]}
        />
        <div className="mt-8 grid gap-4 lg:grid-cols-3">
          {PLANS.map((plan) => (
            <PricingCard
              key={plan.id}
              plan={plan}
              billing={billing}
              action={
                <Button block variant={plan.recommended ? 'primary' : 'secondary'} href={href('contact')}>
                  {plan.monthly === 0 ? '무료로 시작하기' : `${plan.name} 시작하기`}
                </Button>
              }
            />
          ))}
        </div>
      </Section>

      <Section>
        <FAQ
          items={FAQS}
          defaultValue={['trial']}
          footer={
            <>
              더 궁금한 점은 <Link href={href('contact')}>문의</Link>로 남겨 주세요.
            </>
          }
        />
      </Section>
    </>
  );
}
