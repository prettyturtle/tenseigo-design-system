import { Stamp, type StampDefinition, type StampProps } from '../learning/Stamp.tsx';
import { seasonStampSet } from './sets.ts';

export type SeasonStampKind = keyof typeof seasonStampSet;

/** 계절 도장 — 봄 벚꽃·여름 불꽃놀이·가을 단풍·겨울 눈 결정. 정의(path)는 세 플랫폼 공용 */
export const seasonStamps: Record<SeasonStampKind, StampDefinition> = seasonStampSet;

export interface SeasonStampProps extends Omit<StampProps, 'stamp'> {
  kind: SeasonStampKind;
}

export function SeasonStamp({ kind, ...rest }: SeasonStampProps) {
  return <Stamp stamp={seasonStamps[kind]} {...rest} />;
}
