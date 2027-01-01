import { useId, useState } from 'react';
import type { Dispatch } from 'react';
import { PlusIcon, XIcon } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  NativeSelect,
  NativeSelectOption,
} from '@/components/ui/native-select';
import { ExtraEditButton } from '@/editor/ExtraEditButton';
import { getSelectedGroup } from '@/editor/state';
import type { EditorAction, EditorState } from '@/editor/state';

interface ArticulationListProps {
  state: EditorState;
  dispatch: Dispatch<EditorAction>;
}

export function ArticulationList({ state, dispatch }: ArticulationListProps) {
  const id = useId();
  const [inheritMidiMessages, setInheritMidiMessages] = useState(true);
  const groups = state.definition.ArticulationGroups;
  const group = getSelectedGroup(state);

  const handleDeleteGroup = () => {
    if (groups.length <= 1) {
      toast.error('Cannot delete the last group');
      return;
    }
    dispatch({ type: 'deleteGroup' });
    toast.success('Group deleted');
  };

  return (
    <section aria-label="Articulations" className="flex h-full flex-col">
      <div className="flex flex-col gap-2 border-b p-3">
        <div className="flex items-center gap-1">
          <Label htmlFor={`${id}-group`} className="w-14 shrink-0">
            Group
          </Label>
          <NativeSelect
            id={`${id}-group`}
            className="min-w-0 flex-1"
            value={state.groupIndex}
            onChange={(event) =>
              dispatch({
                type: 'selectGroup',
                index: Number(event.target.value),
              })
            }
          >
            {groups.map((item, index) => (
              <NativeSelectOption key={index} value={index}>
                {item.Name || '(unnamed)'}
              </NativeSelectOption>
            ))}
          </NativeSelect>
          <Button
            variant="outline"
            size="icon-sm"
            aria-label="Add group"
            onClick={() => {
              dispatch({ type: 'addGroup' });
              toast.success('Group added');
            }}
          >
            <PlusIcon />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Delete group"
            onClick={handleDeleteGroup}
          >
            <XIcon />
          </Button>
        </div>
        {group && (
          <>
            <div className="flex items-center gap-1">
              <Label htmlFor={`${id}-name`} className="w-14 shrink-0">
                Name
              </Label>
              <Input
                id={`${id}-name`}
                aria-label="Group name"
                value={group.Name}
                onChange={(event) =>
                  dispatch({
                    type: 'updateGroup',
                    changes: { Name: event.target.value },
                  })
                }
              />
            </div>
            <div className="flex items-center gap-1">
              <span className="w-14 shrink-0 text-sm font-medium">Extra</span>
              <ExtraEditButton
                target="Group"
                entries={group.Extra}
                onChange={(Extra) =>
                  dispatch({ type: 'updateGroup', changes: { Extra } })
                }
              />
            </div>
          </>
        )}
      </div>

      <ul className="min-h-0 flex-1 overflow-y-auto">
        {group?.Articulations.map((articulation, index) => {
          const name = articulation.Name || '(unnamed)';
          const selected = index === state.articulationIndex;
          return (
            <li
              key={index}
              className="flex items-center border-b pr-2 has-aria-pressed:bg-accent"
            >
              <button
                type="button"
                aria-pressed={selected || undefined}
                className="min-w-0 flex-1 truncate px-3 py-2 text-left text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
                onClick={() => dispatch({ type: 'selectArticulation', index })}
              >
                {name}
              </button>
              <Button
                variant="ghost"
                size="icon-xs"
                aria-label={`Delete ${name}`}
                onClick={() => {
                  dispatch({ type: 'deleteArticulation', index });
                  toast.success('Articulation deleted');
                }}
              >
                <XIcon />
              </Button>
            </li>
          );
        })}
      </ul>

      <div className="flex flex-col gap-2 border-t p-3">
        <Button
          disabled={!group}
          onClick={() =>
            dispatch({ type: 'addArticulation', inheritMidiMessages })
          }
        >
          <PlusIcon />
          Articulation
        </Button>
        <Label className="text-xs font-normal">
          <Checkbox
            checked={inheritMidiMessages}
            onCheckedChange={(checked) =>
              setInheritMidiMessages(checked === true)
            }
          />
          Inherit MIDI messages from previous
        </Label>
      </div>
    </section>
  );
}
