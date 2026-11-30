// 공용 조사 도우미 — 받침 · ㄹ 받침 · 숫자 · 대문자 약어 · 모르는 글자 (docs/writing-guide.md 6장)
import { describe, expect, it } from 'vitest';
import { fillJosa, josa } from '../src/lib/josa.ts';

describe('josa — 받침에 따라 조사 고르기', () => {
  it('한글 — 받침 없음 · 있음', () => {
    expect(josa('상태', '이', '가')).toBe('가');
    expect(josa('만든 날', '이', '가')).toBe('이');
    expect(josa('장면', '을', '를')).toBe('을');
    expect(josa('대사', '은', '는')).toBe('는');
    expect(josa('학기', '과', '와')).toBe('와');
    expect(josa('3개', '이', '가')).toBe('가');
  });
  it('(으)로 — ㄹ 받침 뒤는 「로」, 다른 받침 뒤는 「으로」', () => {
    expect(josa('서울', '으로', '로')).toBe('로');
    expect(josa('학교', '으로', '로')).toBe('로');
    expect(josa('교실', '으로', '로')).toBe('로');
    expect(josa('책상', '으로', '로')).toBe('으로');
  });
  it('닫는 따옴표 · 괄호 · 공백은 건너뛰고 그 앞 글자를 본다', () => {
    expect(josa('「책」', '으로', '로')).toBe('으로');
    expect(josa('「인사」', '이', '가')).toBe('가');
    expect(josa('(초안) ', '이', '가')).toBe('이');
  });
  it('숫자 — 끝자리를 읽은 소리 (영 일 이 삼 사 오 육 칠 팔 구, 10 · 100 은 십 · 백)', () => {
    expect(['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => josa(d, '이', '가'))).toEqual(['이', '이', '가', '이', '가', '가', '이', '이', '이', '가']);
    expect(josa('10', '이', '가')).toBe('이');
    expect(josa('1,200', '이', '가')).toBe('이');
    expect(josa('1', '으로', '로')).toBe('로');
    expect(josa('3', '으로', '로')).toBe('으로');
  });
  it('대문자 약어 — 글자 이름으로 (L 엘 · M 엠 · N 엔만 받침)', () => {
    expect(josa('API', '이', '가')).toBe('가');
    expect(josa('SNS', '을', '를')).toBe('를');
    expect(josa('HTML', '으로', '로')).toBe('로');
    expect(josa('HTML', '이', '가')).toBe('이');
    expect(josa('CRM', '이', '가')).toBe('이');
    expect(josa('TTS 업체 A', '이', '가')).toBe('가');
  });
  it('끝소리를 모르면 둘 다 적는다 — 소문자 영어 · 대소문자 섞임 · 가나 · 한자 · 빈 글자', () => {
    expect(josa('file', '이', '가')).toBe('이(가)');
    expect(josa('iPhone', '이', '가')).toBe('이(가)');
    expect(josa('朝', '으로', '로')).toBe('(으)로');
    expect(josa('あいさつ', '을', '를')).toBe('을(를)');
    expect(josa('', '이', '가')).toBe('이(가)');
  });
});

describe('fillJosa — 틀 채우기', () => {
  it('{키:받침꼴/없는꼴} 은 값 + 맞는 조사, {키} 는 값만, 없는 키는 그대로', () => {
    expect(fillJosa('{f:이/가} {v}이고', { f: '상태', v: '배포됨' })).toBe('상태가 배포됨이고');
    expect(fillJosa('{f:이/가} {v:으로/로} 시작', { f: '만든 날', v: '「朝」' })).toBe('만든 날이 「朝」(으)로 시작');
    expect(fillJosa('{f:을/를} {x}', { f: 'API' })).toBe('API를 {x}');
  });
});
