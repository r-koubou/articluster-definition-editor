import type { ExtraEntry, UniversalDefinition } from '@/definition/model';

// Articluster は Id を C# の Guid として読むため、UUID のバージョンは問わない
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

const REQUIRED_FIELDS = [
  'Id',
  'Author',
  'ManufacturerName',
  'ProductName',
  'PatchName',
] as const;

/** 保存前の検証。問題がなければ空の配列を返す */
export function validateDefinition(definition: UniversalDefinition): string[] {
  const errors: string[] = REQUIRED_FIELDS.filter(
    (field) => definition[field].trim() === '',
  ).map((field) => `${field} is required`);

  if (definition.Id.trim() !== '' && !UUID.test(definition.Id)) {
    errors.push('Id must be a UUID');
  }

  errors.push(...findDuplicateKeys('Extra', definition.Extra));
  for (const group of definition.ArticulationGroups) {
    errors.push(...findDuplicateKeys(`${group.Name}: Extra`, group.Extra));
    for (const articulation of group.Articulations) {
      errors.push(
        ...findDuplicateKeys(
          `${group.Name} / ${articulation.Name}: Extra`,
          articulation.Extra,
        ),
      );
    }
  }
  return errors;
}

function findDuplicateKeys(label: string, entries: ExtraEntry[]): string[] {
  const keys = entries.map((entry) => entry.key);
  const duplicates = keys.filter((key, index) => keys.indexOf(key) !== index);
  return [...new Set(duplicates)].map(
    (key) => `${label} has a duplicate key "${key}"`,
  );
}
