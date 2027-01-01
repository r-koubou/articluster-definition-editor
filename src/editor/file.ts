import type { UniversalDefinition } from '@/definition/model';
import { stringifyDefinition } from '@/definition/yaml';

export function getFileName(definition: UniversalDefinition): string {
  return `${definition.PatchName.replace(/[^a-zA-Z0-9_-]/g, '_')}.yaml`;
}

export function downloadDefinition(definition: UniversalDefinition): void {
  const blob = new Blob([stringifyDefinition(definition)], {
    type: 'text/plain;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = getFileName(definition);
  link.click();
  URL.revokeObjectURL(url);
}
