// PhoneField — 한국 전화번호 자동 하이픈 · 커서 자리 · 검사 (순수 계산 + 서버 그림)
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { editKrPhone, formatKrPhone, isValidKrPhone, PhoneField, phoneDigits } from '../src/inputs/PhoneField.tsx';

describe('phoneDigits — 숫자만, 자리 수 한도', () => {
  it('숫자가 아닌 글자를 버린다', () => expect(phoneDigits('010-12ab34 56')).toBe('0101234' + '56'));
  it('+82 는 0 으로 바꾼다 (자동 채우기 · 붙여넣기)', () => {
    expect(phoneDigits('+82 10-1234-5678')).toBe('01012345678');
    expect(phoneDigits('+82 010-1234-5678')).toBe('01012345678');
  });
  it('11자리를 넘으면 자른다 (050 은 12자리)', () => {
    expect(phoneDigits('0101234567899')).toBe('01012345678');
    expect(phoneDigits('0507123456789')).toBe('050712345678');
  });
  it('전각 숫자(일본어 입력기)는 반각으로 — iOS TPhoneField 와 같게', () => {
    expect(phoneDigits('０１０－１２３４－５６７８')).toBe('01012345678');
    expect(formatKrPhone('０２１２３４５６７')).toBe('02-123-4567');
    expect(isValidKrPhone('０１０１２３４５６７８', { mobileOnly: true })).toBe(true);
  });
});

describe('formatKrPhone — 치는 동안에도 하이픈', () => {
  const cases: [string, string][] = [
    ['', ''],
    ['0', '0'],
    ['010', '010'],
    ['0101', '010-1'],
    ['0101234', '010-1234'],
    ['01012345678', '010-1234-5678'],
    ['02', '02'],
    ['021', '02-1'],
    ['021234567', '02-123-4567'],
    ['0212345678', '02-1234-5678'],
    ['0311234567', '031-123-4567'],
    ['03112345678', '031-1234-5678'],
    ['07012345678', '070-1234-5678'],
    ['15881234', '1588-1234'],
    ['05051234567', '0505-123-4567'],
    ['050712345678', '0507-1234-5678'],
  ];
  for (const [d, f] of cases) it(`${d || '(빈칸)'} → ${f || '(빈칸)'}`, () => expect(formatKrPhone(d)).toBe(f));
});

describe('isValidKrPhone', () => {
  it('휴대폰 · 지역 번호 · 인터넷 전화 · 대표 번호', () => {
    for (const v of ['010-1234-5678', '01012345678', '011-123-4567', '02-123-4567', '02-1234-5678', '031-1234-5678', '064-123-4567', '070-1234-5678', '1588-1234', '0507-1234-5678']) expect(isValidKrPhone(v), v).toBe(true);
  });
  it('자리 수 · 앞자리가 맞지 않으면 false', () => {
    for (const v of ['', '1234', '010-123-4567', '02-12-345', '011-1234-56789', '039-123-4567', '1234-5678', '00012345678']) expect(isValidKrPhone(v), v).toBe(false);
  });
  it('mobileOnly 면 휴대폰 번호만', () => {
    expect(isValidKrPhone('010-1234-5678', { mobileOnly: true })).toBe(true);
    expect(isValidKrPhone('02-123-4567', { mobileOnly: true })).toBe(false);
    expect(isValidKrPhone('1588-1234', { mobileOnly: true })).toBe(false);
  });
});

describe('editKrPhone — 고친 뒤 커서 자리', () => {
  it('끝에 치면 하이픈 뒤로', () => expect(editKrPhone('010', '0101', 4)).toEqual({ digits: '0101', formatted: '010-1', caret: 5 }));
  it('가운데 치면 친 숫자 바로 뒤', () => expect(editKrPhone('0101234567', '010-91234-567', 5)).toEqual({ digits: '01091234567', formatted: '010-9123-4567', caret: 5 }));
  it('다 채운 번호에 끼워 치면 받지 않는다 — 끝 숫자가 밀려 사라지지 않게 (050 은 12자리까지)', () => {
    expect(editKrPhone('01012345678', '010-91234-5678', 5)).toEqual({ digits: '01012345678', formatted: '010-1234-5678', caret: 4 });
    expect(editKrPhone('050712345678', '0507-91234-5678', 6).digits).toBe('050712345678');
    expect(editKrPhone('05071234567', '0507-91234-567', 6).digits).toBe('050791234567');
    // 050 번호(12자리까지) 앞에 1 을 끼우면 새 숫자는 050 이 아니라 11자리 — 둘 중 작은 상한으로 본다
    expect(editKrPhone('05012345678', '10501-234-5678', 1).digits).toBe('05012345678');
  });
  it('하이픈 뒤에서 지우기(Backspace) 는 앞 숫자를 지운다 — 하이픈만 지우면 다시 생겨 갇힌다', () => {
    expect(editKrPhone('0101234', '0101234', 3)).toEqual({ digits: '011234', formatted: '011-234', caret: 2 });
  });
  it('하이픈 앞에서 Delete 는 뒤 숫자를 지운다', () => {
    expect(editKrPhone('0101234', '0101234', 3, true)).toEqual({ digits: '010234', formatted: '010-234', caret: 3 });
  });
  it('하이픈을 직접 쳐도 모양은 그대로, 커서는 하이픈 뒤', () => expect(editKrPhone('0101', '010--1', 5)).toEqual({ digits: '0101', formatted: '010-1', caret: 4 }));
  it('묶음 끝에서 치면 새로 생긴 하이픈을 건너뛴다', () => expect(editKrPhone('0101234', '010-12394', 8)).toEqual({ digits: '01012394', formatted: '010-1239-4', caret: 9 }));
});

describe('PhoneField 서버 그림', () => {
  const html = renderToStaticMarkup(createElement(PhoneField, { label: '전화번호', defaultValue: '01012345678', name: 'phone' }));
  it('휴대폰 키패드 · 자동 채우기 속성', () => {
    const input = /<input[^>]*type="tel"[^>]*>/.exec(html)?.[0] ?? '';
    expect(input).toContain('inputMode="tel"');
    expect(input).toContain('autoComplete="tel-national"');
    expect(input).toContain('value="010-1234-5678"');
    expect(input).not.toContain('name=');
  });
  it('폼에는 숫자만 보낸다', () => expect(html).toMatch(/<input type="hidden" name="phone" value="01012345678"\/>/));
});
