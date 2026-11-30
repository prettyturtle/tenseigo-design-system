/**
 * 계약 스키마 검사용 작은 JSON Schema 검사기 (draft 2020-12 의 일부). 의존성을 더하지 않으려고 직접 둔다.
 * 지원하지 않는 키워드가 스키마에 들어오면 조용히 통과시키지 않고 실패한다 (unsupportedKeywords).
 */
type Schema = { [k: string]: unknown };

const ANNOTATIONS = new Set(['$schema', '$id', 'title', 'description']);
const SUPPORTED = new Set([
  ...ANNOTATIONS,
  'type', 'properties', 'required', 'additionalProperties', 'items', 'enum', 'const', 'pattern', 'not', 'minItems', 'minLength', 'minimum', 'anyOf',
]);

export function unsupportedKeywords(schema: unknown, path = '#'): string[] {
  if (typeof schema !== 'object' || schema === null) return [];
  const s = schema as Schema;
  const out: string[] = [];
  for (const [k, v] of Object.entries(s)) {
    if (!SUPPORTED.has(k)) out.push(`${path}/${k}`);
    if (k === 'properties') for (const [pk, pv] of Object.entries(v as Schema)) out.push(...unsupportedKeywords(pv, `${path}/properties/${pk}`));
    if (k === 'items' || k === 'not') out.push(...unsupportedKeywords(v, `${path}/${k}`));
    if (k === 'anyOf') (v as unknown[]).forEach((x, i) => out.push(...unsupportedKeywords(x, `${path}/anyOf/${i}`)));
  }
  return out;
}

const typeOf = (v: unknown) => (Array.isArray(v) ? 'array' : v === null ? 'null' : Number.isInteger(v) ? 'integer' : typeof v);

export function validate(schema: Schema, value: unknown, path = '$'): string[] {
  const errs: string[] = [];
  const t = schema.type as string | undefined;
  if (t) {
    const actual = typeOf(value);
    const ok = t === actual || (t === 'number' && actual === 'integer');
    if (!ok) return [`${path}: ${t} 이어야 하는데 ${actual}`];
  }
  if ('const' in schema && value !== schema.const) errs.push(`${path}: ${JSON.stringify(schema.const)} 이어야 함`);
  if (schema.enum && !(schema.enum as unknown[]).includes(value)) errs.push(`${path}: ${JSON.stringify(value)} 는 허용 값(${(schema.enum as unknown[]).join(', ')})이 아님`);
  if (typeof value === 'string') {
    if (schema.pattern && !new RegExp(schema.pattern as string).test(value)) errs.push(`${path}: "${value}" 가 /${schema.pattern}/ 와 맞지 않음`);
    if (typeof schema.minLength === 'number' && value.length < schema.minLength) errs.push(`${path}: 너무 짧음`);
  }
  if (typeof value === 'number' && typeof schema.minimum === 'number' && value < schema.minimum) errs.push(`${path}: ${value} < ${schema.minimum}`);
  if (schema.not && validate(schema.not as Schema, value, path).length === 0) errs.push(`${path}: 허용하지 않는 값 ${JSON.stringify(value)}`);
  if (schema.anyOf && !(schema.anyOf as Schema[]).some((s) => validate(s, value, path).length === 0)) errs.push(`${path}: anyOf 중 맞는 것이 없음 (${JSON.stringify(value)})`);
  if (Array.isArray(value)) {
    if (typeof schema.minItems === 'number' && value.length < schema.minItems) errs.push(`${path}: 항목이 ${schema.minItems}개 이상이어야 함`);
    if (schema.items) value.forEach((v, i) => errs.push(...validate(schema.items as Schema, v, `${path}[${i}]`)));
  }
  if (typeOf(value) === 'object') {
    const obj = value as Record<string, unknown>;
    for (const r of (schema.required as string[] | undefined) ?? []) if (!(r in obj)) errs.push(`${path}: 필수 필드 ${r} 가 없음`);
    const props = (schema.properties as Record<string, Schema> | undefined) ?? {};
    for (const [k, v] of Object.entries(obj)) {
      if (props[k]) errs.push(...validate(props[k], v, `${path}.${k}`));
      else if (schema.additionalProperties === false) errs.push(`${path}: 알 수 없는 필드 ${k}`);
    }
  }
  return errs;
}
