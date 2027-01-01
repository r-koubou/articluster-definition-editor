import type { ReactNode } from 'react';
import { XIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  NativeSelect,
  NativeSelectOption,
} from '@/components/ui/native-select';
import {
  MIDI_MESSAGE_TYPES,
  getMessageType,
  getNoteLabel,
} from '@/definition/midi';
import type { MidiMessage } from '@/definition/model';

const NOTES = Array.from({ length: 128 }, (_, note) => note);

interface MidiMessageRowProps {
  index: number;
  message: MidiMessage;
  onChange: (message: MidiMessage) => void;
  onDelete: () => void;
}

export function MidiMessageRow({
  index,
  message,
  onChange,
  onDelete,
}: MidiMessageRowProps) {
  const type = getMessageType(message.Status);
  const isNote = type === 'Note On' || type === 'Note Off';
  const update = (changes: Partial<MidiMessage>) =>
    onChange({ ...message, ...changes });

  return (
    <li
      aria-label={`MIDI message ${index + 1}`}
      className="flex flex-wrap items-end gap-3"
    >
      <Field label="Channel">
        <NumberInput
          max={15}
          value={message.Channel}
          onChange={(Channel) => update({ Channel })}
        />
      </Field>
      <Field label="Status">
        <NativeSelect
          value={type ? message.Status & 0xf0 : message.Status}
          onChange={(event) =>
            update({
              // チャンネルを含むステータス値では、その部分を保つ
              Status:
                Number(event.target.value) | (type ? message.Status & 0x0f : 0),
            })
          }
        >
          {MIDI_MESSAGE_TYPES.map(({ label, status }) => (
            <NativeSelectOption key={status} value={status}>
              {label}
            </NativeSelectOption>
          ))}
          {!type && (
            <NativeSelectOption value={message.Status}>
              System ({message.Status})
            </NativeSelectOption>
          )}
        </NativeSelect>
      </Field>
      <Field label="Data1">
        {isNote ? (
          <NativeSelect
            value={message.Data1 ?? ''}
            onChange={(event) => update({ Data1: Number(event.target.value) })}
          >
            {message.Data1 === undefined && (
              <NativeSelectOption value="" disabled>
                –
              </NativeSelectOption>
            )}
            {NOTES.map((note) => (
              <NativeSelectOption key={note} value={note}>
                {getNoteLabel(note)}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        ) : (
          <NumberInput
            max={127}
            value={message.Data1}
            onChange={(Data1) => update({ Data1 })}
          />
        )}
      </Field>
      <Field label="Data2">
        <NumberInput
          max={127}
          value={message.Data2}
          onChange={(Data2) => update({ Data2 })}
        />
      </Field>
      <Button
        variant="ghost"
        size="icon"
        aria-label={`Delete MIDI message ${index + 1}`}
        onClick={onDelete}
      >
        <XIcon />
      </Button>
    </li>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1 text-xs text-muted-foreground">
      {label}
      <span className="text-foreground">{children}</span>
    </label>
  );
}

interface NumberInputProps {
  max: number;
  value: number | undefined;
  onChange: (value: number | undefined) => void;
}

/** 0 から max までの整数。空欄と負の値（-1）は「指定なし」を表す */
function NumberInput({ max, value, onChange }: NumberInputProps) {
  return (
    <Input
      type="number"
      className="w-20"
      min={-1}
      max={max}
      placeholder="–"
      value={value ?? ''}
      onChange={(event) => {
        const next = Math.trunc(event.target.valueAsNumber);
        onChange(next >= 0 ? Math.min(next, max) : undefined);
      }}
    />
  );
}
