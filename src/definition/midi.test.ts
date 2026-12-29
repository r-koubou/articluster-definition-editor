import { expect, test } from 'vitest';
import { getMessageType, getNoteLabel } from '@/definition/midi';

test('チャンネルを含むステータス値からも種類を求める', () => {
  expect(getMessageType(144)).toBe('Note On');
  expect(getMessageType(177)).toBe('Control Change');
  expect(getMessageType(0xf0)).toBeUndefined();
});

test('ノート番号の表示名は 60 を C3 とする', () => {
  expect([0, 60, 61, 127].map(getNoteLabel)).toEqual([
    '0: C-2',
    '60: C3',
    '61: C#3',
    '127: G8',
  ]);
});
