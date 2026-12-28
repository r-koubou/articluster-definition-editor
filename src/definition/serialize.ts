import { Document, Pair, Scalar, YAMLMap, YAMLSeq, stringify } from 'yaml';
import { FORMAT_VERSION, type ExtraEntry } from './model';
import type {
  Articulation,
  ArticulationGroup,
  MidiMessage,
  UniversalDefinition,
} from './model';

/** AGENTS.md の「YAML の出力形式」に従って出力する */
export function serializeDefinition(definition: UniversalDefinition): string {
  const doc = new Document(null);
  doc.contents = toMap([
    ['FormatVersion', new Scalar(FORMAT_VERSION)],
    ['Id', toText(definition.id)],
    ['Author', toText(definition.author)],
    ['ManufacturerName', toText(definition.manufacturerName)],
    ['ProductName', toText(definition.productName)],
    ['PatchName', toText(definition.patchName)],
    [
      'Description',
      definition.description === undefined
        ? undefined
        : toDescription(definition.description),
    ],
    ['ArticulationGroups', toSeq(definition.articulationGroups, fromGroup)],
    ['Extra', fromExtra(definition.extra)],
  ]) as unknown as typeof doc.contents;
  return doc.toString({ lineWidth: 0, indent: 2, indentSeq: true });
}

function fromGroup(group: ArticulationGroup): YAMLMap {
  return toMap([
    ['Name', toText(group.name)],
    ['Articulations', toSeq(group.articulations, fromArticulation)],
    ['Extra', fromExtra(group.extra)],
  ]);
}

function fromArticulation(articulation: Articulation): YAMLMap {
  return toMap([
    ['Name', toText(articulation.name)],
    ['MidiMessages', toSeq(articulation.midiMessages, fromMidiMessage)],
    ['Extra', fromExtra(articulation.extra)],
  ]);
}

function fromMidiMessage(message: MidiMessage): YAMLMap {
  return toMap([
    ['Status', toInteger(message.status)],
    ['Channel', toInteger(message.channel)],
    ['Data1', toInteger(message.data1)],
    ['Data2', toInteger(message.data2)],
  ]);
}

function fromExtra(extra: ExtraEntry[] | undefined): YAMLMap | undefined {
  if (!extra) return undefined;
  const map = new YAMLMap();
  map.items = extra.map(
    ({ key, value }) => new Pair(toText(key), toText(value)),
  );
  return map;
}

/** 値が undefined の項目は出力しない */
function toMap(entries: [string, unknown][]): YAMLMap {
  const map = new YAMLMap();
  map.items = entries
    .filter(([, value]) => value !== undefined)
    .map(([key, value]) => new Pair(new Scalar(key), value));
  return map;
}

function toSeq<T>(items: T[], convert: (item: T) => YAMLMap): YAMLSeq {
  const seq = new YAMLSeq();
  seq.items = items.map(convert);
  return seq;
}

function toInteger(value: number | undefined): Scalar | undefined {
  return value === undefined ? undefined : new Scalar(value);
}

/** シングルクォートでは表せず、エスケープが必要な文字 */
const NEEDS_ESCAPE = /[\x00-\x08\x0b-\x1f\x7f-\x9f\u2028\u2029\ufeff]/;

function toText(value: string): Scalar {
  const scalar = new Scalar(value);
  if (NEEDS_ESCAPE.test(value)) {
    scalar.type = 'QUOTE_DOUBLE';
  } else if (!isPlainSafe(value)) {
    scalar.type = 'QUOTE_SINGLE';
  }
  return scalar;
}

/** クォートなしで書いても、YAML 1.1 で同じ文字列として読めるか */
function isPlainSafe(value: string): boolean {
  // = と << は YAML 1.1 で特別な意味を持つ
  if (value === '=' || value === '<<') return false;
  // yaml ライブラリは E7 のようなコード名も 1.1 の数値とみなすが、実際は文字列
  if (/^[eE]\d+$/.test(value)) return true;
  return stringify(value, { version: '1.1', lineWidth: 0 }) === `${value}\n`;
}

/**
 * |- は末尾の改行を保持しないため、先に取り除く。
 * 空白だけの値やエスケープが必要な値は |- で表せないため、クォートする。
 */
function toDescription(value: string): Scalar {
  const text = value.replace(/\r\n?/g, '\n').replace(/\n+$/, '');
  const scalar = new Scalar(text);
  scalar.type =
    text.trim() === '' || NEEDS_ESCAPE.test(text)
      ? 'QUOTE_DOUBLE'
      : 'BLOCK_LITERAL';
  return scalar;
}
