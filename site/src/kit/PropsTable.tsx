import { Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow } from '@tenseigo/ui/data-display/Table';
import type { ComponentContract } from '@tenseigo/ui/lib/contract';

export interface PropsTableProps {
  props: ComponentContract['props'];
}

/** 속성 표 — 보통 계약 파일의 props 를 그대로 넘긴다 */
export function PropsTable({ props }: PropsTableProps) {
  return (
    <Table label="속성" density="compact" className="[&_table]:min-w-[560px]">
      <TableHead>
        <TableRow>
          <TableHeaderCell>속성</TableHeaderCell>
          <TableHeaderCell>타입</TableHeaderCell>
          <TableHeaderCell>기본값</TableHeaderCell>
          <TableHeaderCell>설명</TableHeaderCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {props.map((p) => (
          <TableRow key={p.name}>
            <TableCell className="font-mono text-caption font-semibold whitespace-nowrap">
              {p.name}
              {p.required && <span className="ml-0.5 text-danger" aria-label="필수">*</span>}
            </TableCell>
            <TableCell className="font-mono text-caption">
              <span className="text-accent-strong">{p.type}</span>
            </TableCell>
            <TableCell className="font-mono text-caption whitespace-nowrap">
              <span className="text-text-muted">{p.default ?? '—'}</span>
            </TableCell>
            <TableCell className="text-label font-normal">
              <span className="text-text-muted">{p.description}</span>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
