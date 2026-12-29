import { useRef } from 'react';
import type { ChangeEvent, Dispatch } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { createDefinition } from '@/definition/model';
import type { UniversalDefinition } from '@/definition/model';
import { validateDefinition } from '@/definition/validate';
import { parseDefinition } from '@/definition/yaml';
import { downloadDefinition } from '@/editor/file';
import type { EditorAction } from '@/editor/state';

interface HeaderProps {
  definition: UniversalDefinition;
  dispatch: Dispatch<EditorAction>;
}

export function Header({ definition, dispatch }: HeaderProps) {
  const fileInput = useRef<HTMLInputElement>(null);

  const handleNew = () => {
    dispatch({ type: 'open', definition: createDefinition() });
    toast.success('New definition created');
  };

  const handleLoad = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) {
      return;
    }
    const result = parseDefinition(await file.text());
    // 同じファイルをもう一度選んでも change イベントが起きるようにする
    input.value = '';

    if (result.ok) {
      dispatch({ type: 'open', definition: result.definition });
      toast.success(`Loaded ${file.name}`);
    } else {
      showErrors(`Failed to load ${file.name}`, result.errors);
    }
  };

  const handleSave = () => {
    const errors = validateDefinition(definition);
    if (errors.length > 0) {
      showErrors('Cannot save the definition', errors);
      return;
    }
    downloadDefinition(definition);
    toast.success('YAML exported');
  };

  return (
    <header className="flex items-center gap-2 border-b px-4 py-2">
      <h1 className="mr-auto text-lg font-semibold">
        Articluster Definition Editor
      </h1>
      <Button variant="outline" onClick={handleNew}>
        New
      </Button>
      <Button variant="outline" onClick={() => fileInput.current?.click()}>
        Load
      </Button>
      <Button onClick={handleSave}>Save</Button>
      <input
        ref={fileInput}
        type="file"
        accept=".yaml,.yml"
        aria-label="Definition file"
        className="hidden"
        onChange={handleLoad}
      />
    </header>
  );
}

const MAX_ERRORS = 5;

function showErrors(title: string, errors: string[]) {
  const rest = errors.length - MAX_ERRORS;
  toast.error(title, {
    duration: 10_000,
    closeButton: true,
    description: (
      <ul className="break-words">
        {errors.slice(0, MAX_ERRORS).map((error, index) => (
          <li key={index}>{error}</li>
        ))}
        {rest > 0 && <li>and {rest} more</li>}
      </ul>
    ),
  });
}
