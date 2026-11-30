import { Stamp, type StampDefinition, type StampProps } from '../learning/Stamp.tsx';
import { schoolStampSet } from './sets.ts';

export type SchoolStampKind = keyof typeof schoolStampSet;

/** 학교 도장 — よくできました 같은 꽃·동그라미 테두리 + 세로쓰기. 정의(path)는 세 플랫폼 공용 */
export const schoolStamps: Record<SchoolStampKind, StampDefinition> = schoolStampSet;

export interface SchoolStampProps extends Omit<StampProps, 'stamp'> {
  kind: SchoolStampKind;
}

export function SchoolStamp({ kind, ...rest }: SchoolStampProps) {
  return <Stamp stamp={schoolStamps[kind]} {...rest} />;
}

/** 세 플랫폼 공용 SVG 원본 만들기 — 패키지 하위 경로는 .tsx 만 열려 있어 여기서 다시 내보낸다 */
export { stampToSvg } from './brush.ts';
