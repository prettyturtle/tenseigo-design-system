import { Stamp, type StampDefinition, type StampProps } from '../learning/Stamp.tsx';
import { sealStampSet } from './sets.ts';

export type SealStampKind = keyof typeof sealStampSet;

/** 한자 인 — 済·検·初·祝·皆勤·合格·秀. 정의(path)는 세 플랫폼 공용 */
export const sealStamps: Record<SealStampKind, StampDefinition> = sealStampSet;

export interface SealStampProps extends Omit<StampProps, 'stamp'> {
  kind: SealStampKind;
}

export function SealStamp({ kind, ...rest }: SealStampProps) {
  return <Stamp stamp={sealStamps[kind]} {...rest} />;
}
