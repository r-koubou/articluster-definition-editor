import { useId } from 'react';
import type { Dispatch } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { Articulation, MidiMessage } from '@/definition/model';
import { ExtraEditButton } from '@/editor/ExtraEditButton';
import { MidiMessageRow } from '@/editor/MidiMessageRow';
import { Pane } from '@/editor/Pane';
import type { EditorAction } from '@/editor/state';

const TITLE = 'Articulation Edit';
const NEW_MESSAGE: MidiMessage = { Status: 0x90, Data1: 0, Data2: 0 };

interface ArticulationEditProps {
  articulation: Articulation | undefined;
  dispatch: Dispatch<EditorAction>;
}

export function ArticulationEdit({
  articulation,
  dispatch,
}: ArticulationEditProps) {
  const id = useId();

  if (!articulation) {
    return (
      <Pane title={TITLE} className="h-full">
        <p className="p-4 text-sm text-muted-foreground">
          Select or add an articulation
        </p>
      </Pane>
    );
  }

  const messages = articulation.MidiMessages;
  const update = (changes: Partial<Articulation>) =>
    dispatch({ type: 'updateArticulation', changes });

  return (
    <Pane title={TITLE} className="h-full">
      <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto p-4">
        <div className="flex items-center gap-2">
          <Label htmlFor={`${id}-name`} className="w-14 shrink-0">
            Name
          </Label>
          <Input
            id={`${id}-name`}
            aria-label="Articulation name"
            value={articulation.Name}
            onChange={(event) => update({ Name: event.target.value })}
          />
        </div>

        <div className="flex flex-col items-start gap-3">
          <h3 className="text-sm font-medium">MIDI Messages</h3>
          <ol className="flex flex-col gap-3">
            {messages.map((message, index) => (
              <MidiMessageRow
                key={index}
                index={index}
                message={message}
                onChange={(next) =>
                  update({ MidiMessages: messages.with(index, next) })
                }
                onDelete={() =>
                  update({ MidiMessages: messages.toSpliced(index, 1) })
                }
              />
            ))}
          </ol>
          <Button
            onClick={() => update({ MidiMessages: [...messages, NEW_MESSAGE] })}
          >
            Add
          </Button>
        </div>

        <div className="flex items-center gap-2">
          <span className="w-14 shrink-0 text-sm font-medium">Extra</span>
          <ExtraEditButton
            target="Articulation"
            entries={articulation.Extra}
            onChange={(Extra) => update({ Extra })}
          />
        </div>
      </div>
    </Pane>
  );
}
