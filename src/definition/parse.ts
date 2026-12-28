import { LineCounter, isMap, isScalar, isSeq, parseDocument } from 'yaml';
import {
  FORMAT_VERSION,
  type Articulation,
  type ArticulationGroup,
  type ExtraEntry,
  type MidiMessage,
  type UniversalDefinition,
} from './model';

/** 定義ファイルとして読み込めないことを表す。message は画面にそのまま表示できる */
export class DefinitionParseError extends Error {
  override name = 'DefinitionParseError';
}

/** YAML のノードと、エラー表示用の位置情報 */
interface Cursor {
  node: unknown;
  /** 例: ArticulationGroups[0].Name */
  path: string;
  fail: (message: string, path: string, node?: unknown) => never;
}

type Fields<Required extends string, Optional extends string> = Record<
  Required,
  Cursor
> &
  Partial<Record<Optional, Cursor>>;

export function parseDefinition(text: string): UniversalDefinition {
  const lineCounter = new LineCounter();
  // failsafe はすべてのスカラーを文字列として扱う
  const doc = parseDocument(text, { schema: 'failsafe', lineCounter });

  const problem = doc.errors[0] ?? doc.warnings[0];
  if (problem) {
    throw new DefinitionParseError(
      `YAML として読み込めません: ${problem.message}`,
    );
  }

  const fail: Cursor['fail'] = (message, path, node) => {
    const offset = (node as { range?: [number, number, number] } | undefined)
      ?.range?.[0];
    const line =
      offset === undefined ? '' : `${lineCounter.linePos(offset).line} 行目: `;
    throw new DefinitionParseError(
      `${line}${path ? `${path}: ` : ''}${message}`,
    );
  };

  return readDefinition({ node: doc.contents, path: '', fail });
}

function readDefinition(cursor: Cursor): UniversalDefinition {
  const f = readFields(
    cursor,
    [
      'FormatVersion',
      'Id',
      'Author',
      'ManufacturerName',
      'ProductName',
      'PatchName',
      'ArticulationGroups',
    ],
    ['Description', 'Extra'],
  );

  const version = readString(f.FormatVersion);
  if (version !== String(FORMAT_VERSION)) {
    f.FormatVersion.fail(
      `対応していないバージョンです（対応: ${FORMAT_VERSION}、ファイル: ${version}）`,
      f.FormatVersion.path,
      f.FormatVersion.node,
    );
  }

  return {
    id: readString(f.Id),
    author: readString(f.Author),
    manufacturerName: readString(f.ManufacturerName),
    productName: readString(f.ProductName),
    patchName: readString(f.PatchName),
    description: f.Description && readString(f.Description),
    articulationGroups: readList(f.ArticulationGroups, readGroup),
    extra: f.Extra && readExtra(f.Extra),
  };
}

function readGroup(cursor: Cursor): ArticulationGroup {
  const f = readFields(cursor, ['Name', 'Articulations'], ['Extra']);
  return {
    name: readString(f.Name),
    articulations: readList(f.Articulations, readArticulation),
    extra: f.Extra && readExtra(f.Extra),
  };
}

function readArticulation(cursor: Cursor): Articulation {
  const f = readFields(cursor, ['Name', 'MidiMessages'], ['Extra']);
  return {
    name: readString(f.Name),
    midiMessages: readList(f.MidiMessages, readMidiMessage),
    extra: f.Extra && readExtra(f.Extra),
  };
}

function readMidiMessage(cursor: Cursor): MidiMessage {
  const f = readFields(cursor, ['Status'], ['Channel', 'Data1', 'Data2']);
  return {
    status: readInteger(f.Status, 0, 255),
    channel: f.Channel && readInteger(f.Channel, -1, 15),
    data1: f.Data1 && readInteger(f.Data1, 0, 127),
    data2: f.Data2 && readInteger(f.Data2, 0, 127),
  };
}

function readExtra(cursor: Cursor): ExtraEntry[] {
  return readEntries(cursor).map(([key, value]) => ({
    key,
    value: readString(value),
  }));
}

/** マッピングを読む。必須項目の欠落と未知の項目はエラーにする */
function readFields<R extends string, O extends string>(
  cursor: Cursor,
  required: readonly R[],
  optional: readonly O[],
): Fields<R, O> {
  const known: readonly string[] = [...required, ...optional];
  const fields = new Map<string, Cursor>();
  for (const [key, value] of readEntries(cursor)) {
    if (!known.includes(key)) {
      cursor.fail(`未知の項目です`, value.path, value.node);
    }
    fields.set(key, value);
  }
  for (const key of required) {
    if (!fields.has(key)) {
      cursor.fail(`必須項目 ${key} がありません`, cursor.path, cursor.node);
    }
  }
  return Object.fromEntries(fields) as Fields<R, O>;
}

function readEntries({ node, path, fail }: Cursor): [string, Cursor][] {
  if (!isMap(node)) {
    return fail('「キー: 値」の形式ではありません', path, node);
  }
  return node.items.map((pair) => {
    const key = readString({ node: pair.key, path, fail });
    return [
      key,
      { node: pair.value, path: path ? `${path}.${key}` : key, fail },
    ];
  });
}

function readList<T>(
  { node, path, fail }: Cursor,
  readItem: (cursor: Cursor) => T,
): T[] {
  if (!isSeq(node)) {
    return fail('配列ではありません', path, node);
  }
  return node.items.map((item, i) =>
    readItem({ node: item, path: `${path}[${i}]`, fail }),
  );
}

function readString({ node, path, fail }: Cursor): string {
  if (!isScalar(node) || typeof node.value !== 'string') {
    return fail('文字列ではありません', path, node);
  }
  return node.value;
}

function readInteger(cursor: Cursor, min: number, max: number): number {
  const text = readString(cursor);
  const value = /^-?\d+$/.test(text) ? Number(text) : NaN;
  if (!(value >= min && value <= max)) {
    cursor.fail(
      `${min} から ${max} の整数ではありません（値: ${text}）`,
      cursor.path,
      cursor.node,
    );
  }
  return value;
}
