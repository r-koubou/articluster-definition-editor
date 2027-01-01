import { XIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import type { ExtraEntry } from '@/definition/model';

interface ExtraEditButtonProps {
  /** 何の Extra かを示す表示名 */
  target: string;
  entries: ExtraEntry[];
  onChange: (entries: ExtraEntry[]) => void;
}

export function ExtraEditButton({
  target,
  entries,
  onChange,
}: ExtraEditButtonProps) {
  const update = (index: number, changes: Partial<ExtraEntry>) =>
    onChange(
      entries.map((entry, i) =>
        i === index ? { ...entry, ...changes } : entry,
      ),
    );

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          aria-label={`Edit extra of ${target}`}
        >
          Edit{entries.length > 0 && ` (${entries.length})`}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Extra: {target}</DialogTitle>
          <DialogDescription>
            Additional metadata as key-value pairs.
          </DialogDescription>
        </DialogHeader>
        <ul className="flex max-h-[60svh] flex-col gap-2 overflow-y-auto p-1">
          {entries.map((entry, index) => (
            <li key={index} className="flex items-center gap-2">
              <Input
                aria-label={`Key ${index + 1}`}
                placeholder="Key"
                value={entry.key}
                onChange={(event) => update(index, { key: event.target.value })}
              />
              <Input
                aria-label={`Value ${index + 1}`}
                placeholder="Value"
                value={entry.value}
                onChange={(event) =>
                  update(index, { value: event.target.value })
                }
              />
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={`Delete entry ${index + 1}`}
                onClick={() => onChange(entries.toSpliced(index, 1))}
              >
                <XIcon />
              </Button>
            </li>
          ))}
        </ul>
        <Button
          variant="outline"
          className="justify-self-start"
          onClick={() =>
            onChange([...entries, { key: createKey(entries), value: '' }])
          }
        >
          Add
        </Button>
      </DialogContent>
    </Dialog>
  );
}

function createKey(entries: ExtraEntry[]): string {
  const keys = new Set(entries.map((entry) => entry.key));
  let key = 'New.Key';
  for (let n = 1; keys.has(key); n++) {
    key = `New.Key.${n}`;
  }
  return key;
}
