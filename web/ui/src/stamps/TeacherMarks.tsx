import { Stamp, type StampDefinition, type StampProps } from '../learning/Stamp.tsx';
import { teacherMarkSet } from './sets.ts';

export type TeacherMarkKind = keyof typeof teacherMarkSet;

/** 채점 표시 (선생님 빨간 펜) — ◎ · △ · ☆ · 큰 하나마루 · くるくる · 물결 밑줄 · 화살표 · 「」. 테두리 없이 펜 몇 획. 정의(path)는 세 플랫폼 공용 */
export const teacherMarks: Record<TeacherMarkKind, StampDefinition> = teacherMarkSet;

export interface TeacherMarksProps extends Omit<StampProps, 'stamp'> {
  kind: TeacherMarkKind;
}

export function TeacherMarks({ kind, ...rest }: TeacherMarksProps) {
  return <Stamp stamp={teacherMarks[kind]} {...rest} />;
}
