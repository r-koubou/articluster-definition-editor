import { parse } from 'yaml';
import { describe, expect, test } from 'vitest';
import type { UniversalDefinition } from '@/definition/model';
import { parseDefinition, stringifyDefinition } from '@/definition/yaml';

const fixtures = import.meta.glob<string>('./fixtures/*.yaml', {
  query: '?raw',
  import: 'default',
  eager: true,
});

function load(source: string): UniversalDefinition {
  const result = parseDefinition(source);
  if (!result.ok) {
    throw new Error(result.errors.join('\n'));
  }
  return result.definition;
}

const HEADER = `FormatVersion: 0
Id: 34023d3f-30b0-4646-90e8-5d2978d09d43
Author: Author
ManufacturerName: Manufacturer
ProductName: Product
PatchName: Patch
`;

/** 1つのアーティキュレーションに MIDI メッセージを1つ持つ定義 */
const withMessage = (message: string) => `${HEADER}ArticulationGroups:
  - Name: Main
    Articulations:
      - Name: Sustain
        MidiMessages:
          - ${message}
`;

test.each(Object.entries(fixtures))(
  '実データを読み込んで保存しても内容が変わらない: %s',
  (_, source) => {
    expect(parse(stringifyDefinition(load(source)))).toEqual(parse(source));
  },
);

describe('parseDefinition', () => {
  test('数値や真偽値に見える文字列を、書かれたとおりに読む', () => {
    const definition = load(
      HEADER.replace('Patch\n', '08\n').replace('Product\n', 'true\n') +
        'ArticulationGroups: []\n',
    );
    expect(definition.PatchName).toBe('08');
    expect(definition.ProductName).toBe('true');
  });

  test('ステータスに含まれるチャンネルを保つ', () => {
    const definition = load(withMessage('{ Status: 145, Data1: 64 }'));
    expect(
      definition.ArticulationGroups[0].Articulations[0].MidiMessages,
    ).toEqual([{ Status: 145, Data1: 64 }]);
  });

  test('BOM、値のないキー、省略された項目を受け入れる', () => {
    const definition = load(
      `\uFEFFFormatVersion: 0
ArticulationGroups:
  - Name: Main
    Articulations:
      - Name: Idle
        MidiMessages:
`,
    );
    expect(definition.Author).toBe('');
    expect(definition.Id).not.toBe('');
    expect(definition.ArticulationGroups).toEqual([
      {
        Name: 'Main',
        Articulations: [{ Name: 'Idle', MidiMessages: [], Extra: [] }],
        Extra: [],
      },
    ]);
  });

  test.each([
    ['空のファイル', '', ''],
    ['YAML の構文エラー', 'Name: [', ''],
    ['FormatVersion がない', 'ArticulationGroups: []', 'FormatVersion'],
    [
      'FormatVersion が違う',
      'FormatVersion: 1\nArticulationGroups: []',
      'FormatVersion',
    ],
    ['ArticulationGroups がない', HEADER, 'ArticulationGroups'],
    ['未知のキー', `${HEADER}ArticulationGroups: []\nUnknown: 1`, 'Unknown'],
    [
      '範囲外の値',
      withMessage('{ Status: 144, Data1: 128 }'),
      'ArticulationGroups[0].Articulations[0].MidiMessages[0].Data1',
    ],
    ['整数でない値', withMessage('{ Status: 144, Data1: C3 }'), 'Data1'],
    ['Status がない', withMessage('{ Data1: 64 }'), 'Status'],
  ])('エラーにする: %s', (_, source, expected) => {
    const result = parseDefinition(source);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.join('\n')).toContain(expected);
    }
  });
});

describe('stringifyDefinition', () => {
  test('空の Description と Extra、無効なチャンネルを出力しない', () => {
    const yaml = stringifyDefinition(
      load(withMessage('{ Status: 144, Channel: -1, Data1: 64 }')),
    );
    expect(yaml).toBe(`${HEADER}ArticulationGroups:
  - Name: Main
    Articulations:
      - Name: Sustain
        MidiMessages:
          - Status: 144
            Data1: 64
`);
  });

  test('特殊な文字列と Extra の並び順を保つ', () => {
    const definition: UniversalDefinition = {
      ...load(withMessage('{ Status: 144, Channel: 0 }')),
      PatchName: "It's: #1 & 'quoted'",
      ProductName: '08',
      Description: '複数行の\n説明 \n\n末尾\n',
      Extra: [
        { key: 'b', value: '- x' },
        { key: '10', value: 'null' },
        { key: '2', value: '' },
      ],
    };
    expect(load(stringifyDefinition(definition))).toEqual(definition);
  });
});
