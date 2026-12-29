import { parseDocument, stringify } from 'yaml';
import { z } from 'zod';
import { FORMAT_VERSION } from '@/definition/model';
import type { ExtraEntry, UniversalDefinition } from '@/definition/model';

export type ParseResult =
  | { ok: true; definition: UniversalDefinition }
  | { ok: false; errors: string[] };

// YAML の値はすべて文字列として読み、型はここで決める。
// 読み込み側の YamlDotNet と同じ考え方で、PatchName: 08 の先頭の 0 も失われない。

const text = z.string().default('');

const integer = (min: number, max: number) =>
  z
    .string()
    .regex(/^-?\d+$/, 'Expected an integer')
    .transform(Number)
    .pipe(z.number().min(min).max(max));

/** 値のないキー（`MidiMessages:` だけの行）は空の一覧として扱う */
const list = <T extends z.ZodType>(item: T) =>
  z.preprocess(
    (value) => (value === undefined || value === '' ? [] : value),
    z.array(item),
  );

const extra = z.preprocess(
  (value) => (value === undefined || value === '' ? new Map() : value),
  z
    .map(z.string(), z.string())
    .transform((map): ExtraEntry[] =>
      Array.from(map, ([key, value]) => ({ key, value })),
    ),
);

/** 未知のキーは、保存時に黙って失われないようエラーにする */
const mapping = <T extends z.ZodRawShape>(shape: T) =>
  z.preprocess(
    (value) => (value instanceof Map ? Object.fromEntries(value) : value),
    z.strictObject(shape),
  );

const midiMessageSchema = mapping({
  Status: integer(0x80, 0xff),
  // -1 は省略と同じ意味
  Channel: integer(-1, 15)
    .transform((channel) => (channel === -1 ? undefined : channel))
    .optional(),
  Data1: integer(0, 127).optional(),
  Data2: integer(0, 127).optional(),
});

const articulationSchema = mapping({
  Name: text,
  MidiMessages: list(midiMessageSchema),
  Extra: extra,
});

const articulationGroupSchema = mapping({
  Name: text,
  Articulations: list(articulationSchema),
  Extra: extra,
});

const definitionSchema = mapping({
  FormatVersion: z.literal(
    String(FORMAT_VERSION),
    `Unsupported format version. Expected ${FORMAT_VERSION}`,
  ),
  Id: z
    .string()
    .optional()
    .transform((id) => id || crypto.randomUUID()),
  Author: text,
  ManufacturerName: text,
  ProductName: text,
  PatchName: text,
  Description: text,
  ArticulationGroups: z.array(articulationGroupSchema),
  Extra: extra,
});

/** 必須項目が空でも読み込む。編集で直せるよう、保存前の検証で知らせる */
export function parseDefinition(source: string): ParseResult {
  const document = parseDocument(source, { schema: 'failsafe' });
  if (document.errors.length > 0) {
    return { ok: false, errors: document.errors.map((e) => e.message) };
  }

  const result = definitionSchema.safeParse(document.toJS({ mapAsMap: true }));
  if (!result.success) {
    return {
      ok: false,
      errors: result.error.issues.map((issue) =>
        [formatPath(issue.path), issue.message].filter(Boolean).join(': '),
      ),
    };
  }

  const { FormatVersion: _, ...definition } = result.data;
  return { ok: true, definition };
}

function formatPath(path: readonly PropertyKey[]): string {
  return path
    .map((key) => (typeof key === 'number' ? `[${key}]` : `.${String(key)}`))
    .join('')
    .replace(/^\./, '');
}

export function stringifyDefinition(definition: UniversalDefinition): string {
  // undefined の項目は出力されない
  const file = {
    FormatVersion: FORMAT_VERSION,
    Id: definition.Id,
    Author: definition.Author,
    ManufacturerName: definition.ManufacturerName,
    ProductName: definition.ProductName,
    PatchName: definition.PatchName,
    Description: definition.Description || undefined,
    ArticulationGroups: definition.ArticulationGroups.map((group) => ({
      Name: group.Name,
      Articulations: group.Articulations.map((articulation) => ({
        Name: articulation.Name,
        MidiMessages: articulation.MidiMessages.map((message) => ({
          Status: message.Status,
          Channel: message.Channel,
          Data1: message.Data1,
          Data2: message.Data2,
        })),
        Extra: toExtraMap(articulation.Extra),
      })),
      Extra: toExtraMap(group.Extra),
    })),
    Extra: toExtraMap(definition.Extra),
  };
  return stringify(file, {
    aliasDuplicateObjects: false,
    lineWidth: 0,
    singleQuote: true,
  });
}

function toExtraMap(entries: ExtraEntry[]): Map<string, string> | undefined {
  return entries.length > 0
    ? new Map(entries.map(({ key, value }) => [key, value]))
    : undefined;
}
