/* 날짜 셈 — 날짜는 'YYYY-MM-DD' 문자열로 다룬다 (시간대 때문에 하루가 밀리지 않게, 문자열 비교로 순서도 맞다).
   지금 시각은 스스로 읽지 않고 부르는 쪽이 넘긴다 — 렌더 중에 기기 시각을 읽으면 서버와 브라우저 첫 그림이 달라진다. */

export interface DateRange {
  start: string | null;
  end: string | null;
}

/** 7 → "07" */
export const pad2 = (n: number) => String(n).padStart(2, '0');

const iso = (d: Date) => d.toISOString().slice(0, 10);
const utc = (day: string) => Date.parse(`${day}T00:00:00Z`);
const DAY = 86_400_000;

export function addDays(day: string, n: number): string {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return iso(d);
}

/** 같은 날짜로 n달 옮김 — 도착한 달에 그 날이 없으면 그 달 마지막 날 */
export function addMonths(day: string, n: number): string {
  const [y, m, d] = day.split('-').map(Number) as [number, number, number];
  const last = new Date(Date.UTC(y, m - 1 + n + 1, 0));
  return iso(new Date(Date.UTC(last.getUTCFullYear(), last.getUTCMonth(), Math.min(d, last.getUTCDate()))));
}

/** 'YYYY-MM' 달을 n달 옮긴 'YYYY-MM' */
export function addMonthKey(month: string, n: number): string {
  const [y, m] = month.split('-').map(Number) as [number, number];
  return new Date(Date.UTC(y, m - 1 + n, 1)).toISOString().slice(0, 7);
}

/** b − a 일 */
export const dayDiff = (a: string, b: string) => Math.round((utc(b) - utc(a)) / DAY);

/** 요일 0(일)–6(토) */
export const weekdayOf = (day: string) => new Date(utc(day)).getUTCDay();

/** 그 달 1일 */
export const monthStart = (day: string) => `${day.slice(0, 7)}-01`;

/** 그 달 마지막 날 */
export function monthEnd(day: string): string {
  const [y, m] = day.split('-').map(Number) as [number, number];
  return new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10);
}

/** 그 달의 날 수. month 는 1–12 */
export const daysInMonth = (year: number, month: number) => new Date(Date.UTC(year, month, 0)).getUTCDate();

/** 한 달 달력 — 일요일부터, 늘 6주 42칸 (달이 바뀌어도 달력 높이가 같다). month 는 1–12 */
export function monthGrid(year: number, month: number): string[] {
  const first = new Date(Date.UTC(year, month - 1, 1));
  const start = iso(new Date(Date.UTC(year, month - 1, 1 - first.getUTCDay())));
  return Array.from({ length: 42 }, (_, i) => addDays(start, i));
}

/** 첫 누름은 시작, 두 번째는 끝(앞을 누르면 둘을 바꿈), 기간이 다 찬 뒤 누르면 새로 시작 */
export function nextRange(range: DateRange, day: string): DateRange {
  if (!range.start || range.end) return { start: day, end: null };
  return day < range.start ? { start: day, end: range.start } : { start: range.start, end: day };
}

/* 기기 시간대의 달력 — 입력칸(Calendar · DatePicker)이 Date 로 주고받을 때. 오늘은 화면이 뜬 뒤 localDay(new Date()) 로 */

/** Date 의 기기 시간대 날짜 → 'YYYY-MM-DD' */
export const localDay = (d: Date) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;

/** 'YYYY-MM-DD' → 기기 시간대 그날 0시. 없는 날(2월 30일)·틀린 형식은 undefined */
export function parseLocalDay(s: string | undefined): Date | undefined {
  const m = s ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(s) : null;
  if (!m) return undefined;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  // Date 는 2월 30일을 3월 2일로 넘긴다 — 되돌려 같은 글자가 아니면 없는 날이다
  return localDay(d) === s ? d : undefined;
}

export const addLocalDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

/** 같은 날짜로 n달 옮김 — 도착한 달에 그 날이 없으면 그 달 마지막 날 */
export const addLocalMonths = (d: Date, n: number) => {
  const last = new Date(d.getFullYear(), d.getMonth() + n + 1, 0).getDate();
  return new Date(d.getFullYear(), d.getMonth() + n, Math.min(d.getDate(), last));
};

export const sameLocalDay = (a?: Date | null, b?: Date | null) => !!a && !!b && localDay(a) === localDay(b);

/** 그 달을 담은 6주 42칸 (일요일부터) */
export function localMonthGrid(month: Date): Date[] {
  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const start = addLocalDays(first, -first.getDay());
  return Array.from({ length: 42 }, (_, i) => addLocalDays(start, i));
}

/* 정한 시간대의 달력 — 기기 시간대와 상관없이 같은 값 */

const WEEK_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** 그 시간대의 달력 날짜·시각 */
export function zoned(d: Date, timeZone: string) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23', weekday: 'short' })
      .formatToParts(d)
      .map((p) => [p.type, p.value]),
  ) as Record<string, string>;
  return { key: `${parts.year}-${parts.month}-${parts.day}`, year: Number(parts.year), month: Number(parts.month), day: Number(parts.day), week: WEEK_EN.indexOf(parts.weekday!), time: `${parts.hour}:${parts.minute}` };
}

/** 그 시간대에서 d 의 날짜 'YYYY-MM-DD' — 오늘이면 zonedDay(now, 'Asia/Seoul') */
export const zonedDay = (d: Date, timeZone: string) => zoned(d, timeZone).key;
