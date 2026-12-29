/**
 * Articluster の Universal Definition。
 * プロパティ名は YAML のキーに合わせている。
 */

/** スキーマが未確定のため 0。確定後に 1 となる予定 */
export const FORMAT_VERSION = 0;

export interface UniversalDefinition {
  Id: string;
  Author: string;
  ManufacturerName: string;
  ProductName: string;
  PatchName: string;
  Description: string;
  ArticulationGroups: ArticulationGroup[];
  Extra: ExtraEntry[];
}

export interface ArticulationGroup {
  Name: string;
  Articulations: Articulation[];
  Extra: ExtraEntry[];
}

export interface Articulation {
  Name: string;
  MidiMessages: MidiMessage[];
  Extra: ExtraEntry[];
}

/** 省略された項目は、変換時に無視される */
export interface MidiMessage {
  Status: number;
  Channel?: number;
  Data1?: number;
  Data2?: number;
}

/**
 * YAML ではマッピング。オブジェクトで持つと "1" のような数字のキーの
 * 並び順が変わるため、配列で持つ。
 */
export interface ExtraEntry {
  key: string;
  value: string;
}

export function createDefinition(): UniversalDefinition {
  return {
    Id: crypto.randomUUID(),
    Author: '',
    ManufacturerName: '',
    ProductName: '',
    PatchName: '',
    Description: '',
    ArticulationGroups: [
      {
        Name: 'Default',
        Articulations: [{ Name: 'Idle', MidiMessages: [], Extra: [] }],
        Extra: [],
      },
    ],
    Extra: [],
  };
}
