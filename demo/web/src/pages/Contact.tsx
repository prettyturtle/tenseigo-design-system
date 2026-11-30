import { Button } from '@tenseigo/ui/actions/Button';
import { Card } from '@tenseigo/ui/data-display/Card';
import { InlineAlert } from '@tenseigo/ui/feedback/InlineAlert';
import { toast } from '@tenseigo/ui/feedback/Toast';
import { Checkbox } from '@tenseigo/ui/inputs/Checkbox';
import { Select } from '@tenseigo/ui/inputs/Select';
import { TextField } from '@tenseigo/ui/inputs/TextField';
import { useState, type FormEvent } from 'react';
import { PageIntro, Section, usePageTitle } from '../ui.tsx';

const TOPICS = [
  { value: 'learning', label: '학습 · 콘텐츠' },
  { value: 'billing', label: '결제 · 환불' },
  { value: 'account', label: '계정' },
  { value: 'partnership', label: '제휴 · 단체 이용' },
];

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function Contact() {
  usePageTitle('문의');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('');
  const [message, setMessage] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [tried, setTried] = useState(false);
  const [sent, setSent] = useState(false);

  const errors = {
    name: name.trim() ? '' : '이름을 입력해 주세요.',
    email: EMAIL.test(email) ? '' : '답장을 받을 이메일 주소를 입력해 주세요.',
    topic: topic ? '' : '문의 종류를 골라 주세요.',
    message: message.trim().length >= 10 ? '' : '내용을 10자 이상 적어 주세요.',
    agreed: agreed ? '' : '개인정보 수집에 동의해야 보낼 수 있어요.',
  };
  const invalid = Object.values(errors).some(Boolean);
  const show = (key: keyof typeof errors) => (tried && errors[key] ? errors[key] : undefined);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (invalid) return;
    // 예제라 실제로 보내지 않는다
    setSent(true);
    toast.success('문의를 보냈어요');
  };

  return (
    <>
      <PageIntro eyebrow="문의" title="무엇이든 물어보세요" description="평일 오전 10시부터 오후 6시 사이에 순서대로 답장을 드립니다. 보통 하루 안에 답해요." />

      <Section>
        <div className="grid gap-8 lg:grid-cols-3">
          <Card className="p-6 lg:col-span-2">
            {sent ? (
              <InlineAlert tone="success" title="문의를 받았어요">
                {email} 로 답장을 드릴게요. 예제 사이트라 실제로 보내지는 않았어요.
              </InlineAlert>
            ) : (
              <form noValidate onSubmit={submit} className="flex flex-col gap-4">
                {tried && invalid && (
                  <InlineAlert tone="danger" title="빠진 칸이 있어요">
                    표시한 칸을 채운 뒤 다시 보내 주세요.
                  </InlineAlert>
                )}
                <div className="grid gap-4 md:grid-cols-2">
                  <TextField label="이름" name="name" autoComplete="name" required value={name} onValueChange={setName} help={show('name')} status={show('name') ? 'error' : 'default'} />
                  <TextField label="이메일" name="email" type="email" inputMode="email" autoComplete="email" required value={email} onValueChange={setEmail} help={show('email')} status={show('email') ? 'error' : 'default'} />
                </div>
                <Select label="문의 종류" name="topic" placeholder="골라 주세요" options={TOPICS} value={topic} onValueChange={setTopic} help={show('topic')} status={show('topic') ? 'error' : 'default'} />
                <TextField label="내용" name="message" variant="multiline" rows={5} required value={message} onValueChange={setMessage} showCount countLimit={1000} help={show('message')} status={show('message') ? 'error' : 'default'} />
                <Checkbox label="문의 답변을 위해 이름과 이메일을 모으는 데 동의합니다" checked={agreed} onCheckedChange={setAgreed} invalid={Boolean(show('agreed'))} description={show('agreed')} />
                <div>
                  <Button type="submit">보내기</Button>
                </div>
              </form>
            )}
          </Card>

          <aside className="flex flex-col gap-4 text-body">
            <div>
              <h2 className="text-label font-semibold">이메일</h2>
              <p className="mt-1 text-text-muted">hello@example.com</p>
            </div>
            <div>
              <h2 className="text-label font-semibold">답장 시간</h2>
              <p className="mt-1 text-text-muted">평일 10:00–18:00 (한국 시간)</p>
            </div>
            <div>
              <h2 className="text-label font-semibold">단체 이용</h2>
              <p className="mt-1 text-text-muted">학교 · 학원은 문의 종류에서 「제휴 · 단체 이용」을 골라 주세요.</p>
            </div>
          </aside>
        </div>
      </Section>
    </>
  );
}
