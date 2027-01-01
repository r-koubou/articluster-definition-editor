import { useId } from 'react';
import type { Dispatch } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { UniversalDefinition } from '@/definition/model';
import { ExtraEditButton } from '@/editor/ExtraEditButton';
import { Pane } from '@/editor/Pane';
import type { EditorAction } from '@/editor/state';

const TEXT_FIELDS = [
  { name: 'Id', label: 'ID' },
  { name: 'Author', label: 'Author' },
  { name: 'ManufacturerName', label: 'Manufacturer' },
  { name: 'ProductName', label: 'Product' },
  { name: 'PatchName', label: 'Patch' },
] as const;

interface GeneralEditProps {
  definition: UniversalDefinition;
  dispatch: Dispatch<EditorAction>;
}

export function GeneralEdit({ definition, dispatch }: GeneralEditProps) {
  const id = useId();
  const update = (changes: Partial<UniversalDefinition>) =>
    dispatch({ type: 'updateDefinition', changes });

  return (
    <Pane title="General" className="shrink-0 border-b">
      <div className="grid p-4 gap-x-6 gap-y-3 md:grid-cols-2">
        {TEXT_FIELDS.map(({ name, label }) => (
          <div key={name} className="flex items-center gap-2">
            <Label htmlFor={`${id}-${name}`} className="w-28 shrink-0">
              {label}
            </Label>
            <Input
              id={`${id}-${name}`}
              value={definition[name]}
              onChange={(event) => update({ [name]: event.target.value })}
            />
          </div>
        ))}
        <div className="flex items-center gap-2">
          <span className="w-28 shrink-0 text-sm font-medium">Extra</span>
          <ExtraEditButton
            target="Definition"
            entries={definition.Extra}
            onChange={(Extra) => update({ Extra })}
          />
        </div>
        <div className="flex items-start gap-2 md:col-span-2">
          <Label htmlFor={`${id}-Description`} className="mt-2 w-28 shrink-0">
            Description
          </Label>
          <Textarea
            id={`${id}-Description`}
            rows={1}
            className="min-h-8"
            value={definition.Description}
            onChange={(event) => update({ Description: event.target.value })}
          />
        </div>
      </div>
    </Pane>
  );
}
