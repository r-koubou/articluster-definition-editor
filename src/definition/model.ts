/** 対応している定義ファイルの FormatVersion */
export const FORMAT_VERSION = 0;

/**
 * Extra の1項目。
 * 数字だけのキーを持つオブジェクトは JavaScript が順序を入れ替えるため、配列で保持する。
 */
export interface ExtraEntry {
  key: string;
  value: string;
}

export interface MidiMessage {
  /** ステータスバイト。下位4ビットの値も含めてそのまま保持する */
  status: number;
  /** -1 または undefined はチャンネル指定なし */
  channel?: number;
  data1?: number;
  data2?: number;
}

export interface Articulation {
  name: string;
  midiMessages: MidiMessage[];
  extra?: ExtraEntry[];
}

export interface ArticulationGroup {
  name: string;
  articulations: Articulation[];
  extra?: ExtraEntry[];
}

/**
 * 省略可能な項目の undefined は「ファイルに項目がない」ことを表す。
 * 空の値とは区別し、保存時に項目を増やさない。
 */
export interface UniversalDefinition {
  id: string;
  author: string;
  manufacturerName: string;
  productName: string;
  patchName: string;
  description?: string;
  articulationGroups: ArticulationGroup[];
  extra?: ExtraEntry[];
}
