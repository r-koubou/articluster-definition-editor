import { expect, test } from 'vitest';
import { createDefinition } from '@/definition/model';
import type { UniversalDefinition } from '@/definition/model';
import { validateDefinition } from '@/definition/validate';

const valid: UniversalDefinition = {
  ...createDefinition(),
  Author: 'Author',
  ManufacturerName: 'Manufacturer',
  ProductName: 'Product',
  PatchName: 'Patch',
};

test('正しい定義ではエラーがない', () => {
  expect(validateDefinition(valid)).toEqual([]);
});

test('新規作成した直後は必須項目のエラーになる', () => {
  expect(validateDefinition(createDefinition())).toEqual([
    'Author is required',
    'ManufacturerName is required',
    'ProductName is required',
    'PatchName is required',
  ]);
});

test('UUID でない Id をエラーにする', () => {
  expect(validateDefinition({ ...valid, Id: 'abc' })).toEqual([
    'Id must be a UUID',
  ]);
});

test('Extra のキーの重複をエラーにする', () => {
  const duplicated = [
    { key: 'a', value: '1' },
    { key: 'a', value: '2' },
  ];
  expect(
    validateDefinition({
      ...valid,
      ArticulationGroups: [
        {
          Name: 'Main',
          Extra: [],
          Articulations: [
            { Name: 'Sustain', MidiMessages: [], Extra: duplicated },
          ],
        },
      ],
    }),
  ).toEqual(['Main / Sustain: Extra has a duplicate key "a"']);
});
