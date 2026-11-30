import { describe, expect, it } from 'vitest';
import { groupHeaderAt, groupsOf } from '../src/inputs/Select.tsx';

describe('Select option groups', () => {
  it('puts a header before the first option of each group, and none without groups', () => {
    const options = [
      { value: 'me', label: '하루', group: '이 장면 등장인물' },
      { value: 'aoi', label: '아오이', group: '이 장면 등장인물' },
      { value: 'ken', label: '켄', group: '다른 인물' },
    ];
    expect(options.map((_, i) => groupHeaderAt(options, i))).toEqual(['이 장면 등장인물', undefined, '다른 인물']);
    expect(groupHeaderAt([{ value: 'a', label: 'A' }], 0)).toBeUndefined();
  });

  it('keeps the list order and global index inside each group (role=group)', () => {
    const options = [
      { value: 'none', label: '— 없음' },
      { value: 'me', label: '하루', group: '이 장면 등장인물' },
      { value: 'ken', label: '켄', group: '다른 인물' },
      { value: 'aoi', label: '아오이', group: '다른 인물' },
    ];
    expect(groupsOf(options).map((g) => [g.name ?? null, g.items.map((x) => x.i)])).toEqual([[null, [0]], ['이 장면 등장인물', [1]], ['다른 인물', [2, 3]]]);
  });
});
