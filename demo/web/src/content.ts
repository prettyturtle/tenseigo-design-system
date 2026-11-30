// 사이트 글 — 예제용으로 지은 서비스 소개. 실제 서비스 정보가 아니다
import { AudioLines, BookOpenText, CalendarCheck, Captions, MessagesSquare, Sparkles, Stamp, Trophy, type LucideIcon } from 'lucide-react';

export interface Feature {
  icon: LucideIcon;
  title: string;
  description: string;
}

export const HOME_FEATURES: Feature[] = [
  { icon: Captions, title: '장면으로 배워요', description: '교실 · 편의점 · 동아리처럼 실제로 마주칠 장면 안에서 말을 배웁니다. 외운 문장이 어디서 쓰이는지 바로 보여요.' },
  { icon: AudioLines, title: '듣고 따라 말해요', description: '원어민 목소리를 듣고 따라 말하면 발음을 바로 살펴 줍니다. 틀린 소리만 골라 다시 연습해요.' },
  { icon: CalendarCheck, title: '하루 10분이면 충분해요', description: '오늘 할 분량을 알아서 정해 줍니다. 짧게 자주 하는 것이 오래 남아요.' },
];

export const ALL_FEATURES: Feature[] = [
  ...HOME_FEATURES,
  { icon: BookOpenText, title: '후리가나를 켜고 끌 수 있어요', description: '처음엔 한자 위에 읽는 법을 띄우고, 익숙해지면 꺼서 스스로 읽어 봅니다.' },
  { icon: MessagesSquare, title: '인물과 대화해요', description: '같은 반 친구 · 선배 · 선생님과 이야기를 이어 가며 상황에 맞는 말투를 익힙니다.' },
  { icon: Stamp, title: '도장으로 남는 기록', description: '장면을 마칠 때마다 도장이 쌓입니다. 연속으로 공부한 날도 한눈에 보여요.' },
  { icon: Trophy, title: '계절마다 새 이야기', description: '봄 입학식부터 겨울 방학까지, 계절이 바뀌면 화면 색과 이야기가 함께 바뀝니다.' },
  { icon: Sparkles, title: '틀린 문제만 다시', description: '자주 틀린 낱말과 문장을 모아 복습 장면을 따로 만들어 줍니다.' },
];

export const TESTIMONIALS = [
  { quote: '단어장만 보던 때보다 장면이 떠올라서 훨씬 오래 기억나요. 출근길 10분이 기다려집니다.', name: '김하늘', meta: '직장인 · 학습 94일째', avatar: '하' },
  { quote: '발음을 바로 봐 주니까 혼자 해도 불안하지 않아요. 일본 여행에서 처음으로 주문을 해 봤어요.', name: '이준서', meta: '대학생 · 학습 41일째', avatar: '준' },
  { quote: '아이와 같이 하는데 계절마다 이야기가 바뀌어서 지루해하지 않아요.', name: '박서연', meta: '학부모 · 학습 120일째', avatar: '서' },
];

export const FAQS = [
  { id: 'trial', question: '무료로 얼마나 쓸 수 있나요?', answer: '무료 요금제는 기간 제한 없이 하루 장면 하나를 공부할 수 있습니다. 카드 등록 없이 바로 시작해요.' },
  { id: 'change', question: '요금제는 언제든 바꿀 수 있나요?', answer: '네. 바꾸면 다음 결제일부터 새 요금이 적용되고, 남은 기간은 날짜로 계산해 돌려드립니다.' },
  { id: 'refund', question: '연간 결제를 중간에 그만두면 환불되나요?', answer: '결제 후 7일 안에 학습 기록이 없으면 전액, 그 뒤에는 남은 달만큼 돌려드립니다.' },
  { id: 'devices', question: '여러 기기에서 같이 쓸 수 있나요?', answer: '같은 계정으로 휴대폰 · 태블릿 · 컴퓨터에서 이어서 공부할 수 있습니다.' },
];

export const HISTORY = [
  { id: '1', time: '2025년 3월', dateTime: '2025-03', title: '팀을 꾸렸어요', description: '일본어를 오래 공부하다 지친 세 사람이 "장면으로 배우면 어떨까" 하고 모였습니다.' },
  { id: '2', time: '2025년 9월', dateTime: '2025-09', title: '첫 장면 100개', description: '교실 · 편의점 · 역 같은 일상 장면을 원어민과 함께 만들었습니다.' },
  { id: '3', time: '2026년 4월', dateTime: '2026-04', title: '앱 출시', description: '봄 입학식 이야기로 첫 학기를 열었습니다.' },
  { id: '4', time: '2026년 11월', dateTime: '2026-11', title: '디자인 시스템 공개', description: '화면을 만드는 부품과 토큰을 누구나 쓸 수 있게 공개했습니다.' },
];

// 예제용 가상 인물
export const TEAM = [
  { name: '한도윤', role: '제품 · 화면과 이야기' },
  { name: '사토 하루카', role: '일본어 감수 · 원어민 목소리' },
  { name: '정민지', role: '학습 설계 · 복습 장면' },
];
