'use client';
// 관리 화면 로그인 — 화면 가운데 카드 하나. AdminShell 밖에 둔다.
// 놓는 곳: 앱의 부품 폴더(예: components/admin/LoginScreen.tsx).
// Next App Router — app/login/page.tsx:
//   'use client';
//   import { useRouter } from 'next/navigation';
//   import { LoginScreen } from '@/components/admin/LoginScreen';
//   export default function Page() {
//     const router = useRouter();
//     return (
//       <LoginScreen
//         onSubmit={async (id, password) => {
//           const res = await fetch('/api/login', { method: 'POST', body: JSON.stringify({ id, password }) });
//           if (!res.ok) return '아이디나 비밀번호가 맞지 않아요.';
//           router.push('/admin');
//           return null;
//         }}
//       />
//     );
//   }
// 바꿀 곳: Brand 의 mark · brand, 제목 · 설명
import { Button } from '@tenseigo/ui/actions/Button';
import { PageHeader } from '@tenseigo/ui/backoffice/PageHeader';
import { Card } from '@tenseigo/ui/data-display/Card';
import { InlineAlert } from '@tenseigo/ui/feedback/InlineAlert';
import { TextField } from '@tenseigo/ui/inputs/TextField';
import { Brand } from '@tenseigo/ui/marketing/Brand';
import { useRef, useState, type FormEvent } from 'react';

const EMPTY = '아이디와 비밀번호를 입력해 주세요.';

export interface LoginScreenProps {
  /** 로그인 요청 — 실패하면 화면에 보일 오류 문구, 성공하면 null (성공 뒤 이동은 여기서 한다. 이동하는 동안 버튼은 로딩 그대로) */
  onSubmit: (id: string, password: string) => Promise<string | null>;
  /** 본문(main)의 id (기본 main) */
  mainId?: string;
}

export function LoginScreen({ onSubmit, mainId = 'main' }: LoginScreenProps) {
  const [id, setId] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  // 같은 오류가 다시 나도 한 번 더 알리게 — InlineAlert 의 pulseKey
  const [attempt, setAttempt] = useState(0);
  const [tried, setTried] = useState(false);
  const [loading, setLoading] = useState(false);
  const idRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null);
  const passwordRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null);

  const fail = (message: string) => {
    setError(message);
    setAttempt((n) => n + 1);
    setLoading(false);
  };

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (loading) return;
    setTried(true);
    if (!id || !password) {
      (id ? passwordRef : idRef).current?.focus();
      fail(EMPTY);
      return;
    }
    setLoading(true);
    try {
      const message = await onSubmit(id, password);
      // 성공이면 로딩을 두고 화면이 바뀌기를 기다린다
      if (message) fail(message);
    } catch {
      fail('로그인하지 못했어요. 잠시 뒤 다시 시도해 주세요.');
    }
  };

  return (
    <main id={mainId} className="flex min-h-dvh items-center justify-center bg-bg px-4 py-10">
      <Card padding="lg" className="w-full max-w-sm">
        <form onSubmit={submit} noValidate className="flex flex-col gap-5">
          <Brand size="sm" suffix="백오피스" />
          <PageHeader title="로그인" description="관리자 계정으로 로그인해 주세요." />
          <InlineAlert tone="danger" open={error !== null && !(error === EMPTY && id && password)} pulseKey={attempt}>
            {error}
          </InlineAlert>
          <div className="flex flex-col gap-1">
            <TextField
              ref={idRef}
              label="아이디"
              name="username"
              autoComplete="username"
              value={id}
              onValueChange={setId}
              status={tried && !id ? 'error' : 'default'}
              required
            />
            <TextField
              ref={passwordRef}
              label="비밀번호"
              variant="password"
              name="password"
              autoComplete="current-password"
              value={password}
              onValueChange={setPassword}
              status={tried && !password ? 'error' : 'default'}
              capsLockHint
              required
            />
          </div>
          <Button type="submit" block loading={loading}>
            로그인
          </Button>
        </form>
      </Card>
    </main>
  );
}
