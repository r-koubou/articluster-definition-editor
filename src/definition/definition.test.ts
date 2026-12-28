import { globSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, test } from 'vitest';
import type { UniversalDefinition } from './model';
import { DefinitionParseError, parseDefinition } from './parse';
import { serializeDefinition } from './serialize';

const SAMPLE = `FormatVersion: 0
Id: 8edf8e3b-2f5c-4e83-9273-f4b0ec299098
Author: R-Koubou
ManufacturerName: Acme Corp
ProductName: My Synth
PatchName: Lead
ArticulationGroups:
  - Name: Lead
    Articulations:
      - Name: Idle
        MidiMessages: []
      - Name: Sustain
        MidiMessages:
          - Status: 144
            Data1: 96
            Data2: 120
        Extra:
          Cubase.ArticulationType: Direction
`;

const roundTrip = (text: string) => serializeDefinition(parseDefinition(text));

const withValues = (
  values: Partial<UniversalDefinition>,
): UniversalDefinition => ({ ...parseDefinition(SAMPLE), ...values });

describe('往復', () => {
  test('読み込んで保存しても内容が変わらない', () => {
    expect(roundTrip(SAMPLE)).toBe(SAMPLE);
  });

  test.each([
    ['Channel -1 と省略を区別する', 'Data1: 96', 'Channel: -1'],
    ['ステータスの下位4ビットを保持する', 'Status: 144', 'Status: 145'],
    ['空の Extra を保持する', /Extra:\n.*\n/, 'Extra: {}\n'],
    [
      'Extra のキーの順序を保持する',
      'Cubase.ArticulationType: Direction',
      "'10': a\n          '2': b",
    ],
  ])('%s', (_, from, to) => {
    const text = SAMPLE.replace(from, to);
    expect(text).not.toBe(SAMPLE);
    expect(roundTrip(text)).toBe(text);
  });

  test('数値に見える文字列を変えない', () => {
    const text = SAMPLE.replace('My Synth', '5.10');
    expect(parseDefinition(text).productName).toBe('5.10');
    expect(roundTrip(text)).toContain("ProductName: '5.10'\n");
  });
});

describe('文字列の出力', () => {
  test.each([
    'yes',
    'on',
    'y',
    'n',
    'No',
    '8.12',
    '1_000',
    '12:30',
    '0x1F',
    '2001-12-14',
    'null',
    '~',
    '',
    '=',
    '<<',
    ' a',
    'a ',
    '- a',
    '#a',
    'a: b',
    'a #b',
    '*a',
    '&a',
    '@a',
    '%a',
    '!a',
    '[a',
    '{a',
    "'a",
    '"a',
    "it's: x",
  ])('%j はシングルクォートで囲む', (value) => {
    const text = serializeDefinition(withValues({ patchName: value }));
    expect(text).toContain(`PatchName: '${value.replaceAll("'", "''")}'\n`);
    expect(parseDefinition(text).patchName).toBe(value);
  });

  test.each([
    'Sust, Trill Tongued',
    'Chords >',
    'XF-APOC*',
    "Let's",
    '3-4',
    'E7',
    '7th',
    'N Harmonic @F9 Str7',
    '日本語',
    'a'.repeat(200) + ' ' + 'b'.repeat(200),
  ])('%j は囲まない', (value) => {
    const text = serializeDefinition(withValues({ patchName: value }));
    expect(text).toContain(`PatchName: ${value}\n`);
    expect(parseDefinition(text).patchName).toBe(value);
  });

  test.each([
    'a\nb',
    'a\n\n b ',
    '\n',
    'a\tb',
    '\t',
    'a\u0007b',
    '\r',
    '\ufeffa',
  ])('%j を保存しても値が変わらない', (value) => {
    const extra = [{ key: value, value }];
    const text = serializeDefinition(withValues({ patchName: value, extra }));
    expect(parseDefinition(text)).toMatchObject({ patchName: value, extra });
  });
});

describe('Description の出力', () => {
  test.each([
    ['', 'Description: ""\n'],
    ['one line', 'Description: |-\n  one line\n'],
    ['yes', 'Description: |-\n  yes\n'],
    ['a\n\nb: c # d', 'Description: |-\n  a\n\n  b: c # d\n'],
    ['a\r\nb\n', 'Description: |-\n  a\n  b\n'],
  ])('%j', (description, expected) => {
    expect(serializeDefinition(withValues({ description }))).toContain(
      expected,
    );
  });

  test.each(['  indented\nb', 'a\n  ', ' ', 'a'.repeat(300), 'a\u0007b'])(
    '%j を保存しても値が変わらない',
    (description) => {
      const text = serializeDefinition(withValues({ description }));
      expect(parseDefinition(text).description).toBe(description);
    },
  );
});

describe('読み込みエラー', () => {
  test.each<[string, string | RegExp, string, RegExp]>([
    ['必須項目の欠落', /Author.*\n/, '', /必須項目 Author/],
    ['未知の項目', 'Author:', 'Foo: 1\nAuthor:', /3 行目: Foo: 未知の項目/],
    ['入れ子の未知の項目', 'Data2:', 'Data3:', /MidiMessages\[0\]\.Data3/],
    [
      '対応外のバージョン',
      'FormatVersion: 0',
      'FormatVersion: 1',
      /バージョン/,
    ],
    ['範囲外の値', 'Data1: 96', 'Data1: 128', /0 から 127/],
    ['整数でない値', 'Data1: 96', 'Data1: 9.5', /0 から 127/],
    ['値のない整数', 'Data1: 96', 'Data1:', /0 から 127/],
    [
      '配列でない値',
      'MidiMessages: []',
      'MidiMessages: a',
      /配列ではありません/,
    ],
    ['文字列でない Extra', 'Direction', '[a]', /文字列ではありません/],
    ['重複した項目', 'Author:', 'Id: a\nAuthor:', /YAML として/],
    ['壊れた YAML', 'Author: R', 'Author: "R', /YAML として/],
    ['空のファイル', /[^]*/, '', /形式ではありません/],
  ])('%s', (_, from, to, message) => {
    const parse = () => parseDefinition(SAMPLE.replace(from, to));
    expect(parse).toThrow(DefinitionParseError);
    expect(parse).toThrow(message);
  });
});

// ArticulationMappingFiles をクローンした場所を環境変数で渡したときだけ実行する
const mappingFilesDir = process.env.ARTICULATION_MAPPING_FILES_DIR;

describe.skipIf(!mappingFilesDir)('ArticulationMappingFiles', () => {
  const root = path.join(mappingFilesDir ?? '', 'articluster-files');
  const files = mappingFilesDir ? globSync('**/*.yaml', { cwd: root }) : [];

  test('対象ファイルがある', () => {
    expect(files.length).toBeGreaterThan(0);
  });

  // 必要のないクォートは外れるため、クォートの有無だけは差として許容する
  const withoutQuotes = (text: string) =>
    text.replace(/: (['"])(.*)\1$/gm, ': $2');

  test.each(files)('%s', (file) => {
    const text = readFileSync(path.join(root, file), 'utf8');
    const saved = roundTrip(text);
    expect(parseDefinition(saved)).toEqual(parseDefinition(text));
    expect(withoutQuotes(saved)).toBe(withoutQuotes(text));
    expect(roundTrip(saved)).toBe(saved);
  });
});
