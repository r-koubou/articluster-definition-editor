/** MIDI メッセージの種類と、チャンネル部分（下位4ビット）を除いたステータス値 */
export const MIDI_MESSAGE_TYPES = [
  { label: 'Note On', status: 0x90 },
  { label: 'Note Off', status: 0x80 },
  { label: 'Control Change', status: 0xb0 },
  { label: 'Program Change', status: 0xc0 },
  { label: 'Pitch Bend', status: 0xe0 },
  { label: 'Aftertouch', status: 0xd0 },
  { label: 'Polyphonic Aftertouch', status: 0xa0 },
] as const;

export type MidiMessageType = (typeof MIDI_MESSAGE_TYPES)[number]['label'];

/** ステータス値から種類を求める。システムメッセージ（0xF0 以降）は undefined */
export function getMessageType(status: number): MidiMessageType | undefined {
  return MIDI_MESSAGE_TYPES.find((type) => type.status === (status & 0xf0))
    ?.label;
}

const NOTE_NAMES = [
  'C',
  'C#',
  'D',
  'D#',
  'E',
  'F',
  'F#',
  'G',
  'G#',
  'A',
  'A#',
  'B',
];

/** ノート番号の表示名。YAMAHA 式（60 = C3） */
export function getNoteLabel(note: number): string {
  return `${note}: ${NOTE_NAMES[note % 12]}${Math.floor(note / 12) - 2}`;
}
