import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import App from '@/App';

let saved: Blob | undefined;

beforeEach(() => {
  saved = undefined;
  URL.createObjectURL = (blob) => {
    saved = blob as Blob;
    return 'blob:test';
  };
  URL.revokeObjectURL = () => {};
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

const SOURCE = `FormatVersion: 0
Id: 34023d3f-30b0-4646-90e8-5d2978d09d43
Author: Author
ManufacturerName: Manufacturer
ProductName: Product
PatchName: Patch
ArticulationGroups:
  - Name: Main
    Articulations:
      - Name: Sustain
        MidiMessages:
          - Status: 144
            Data1: 60
            Data2: 100
`;

const click = (name: string | RegExp) =>
  userEvent.click(screen.getByRole('button', { name }));

/**
 * jsdom では要素の位置がすべて 0 になり、リサイズ用のハンドルがクリックを
 * 横取りするため、クリックせずにフォーカスして入力する
 */
async function type(label: string, text: string) {
  const input = screen.getByLabelText<HTMLInputElement>(label);
  act(() => input.focus());
  input.setSelectionRange(input.value.length, input.value.length);
  await userEvent.keyboard(text);
}

async function load(source: string, name = 'patch.yaml') {
  await userEvent.upload(
    screen.getByLabelText('Definition file'),
    new File([source], name),
  );
}

test('読み込んで編集した内容を保存する', async () => {
  render(<App />);
  await load(SOURCE);
  await screen.findByText('Loaded patch.yaml');

  await type('Patch', ' 2');
  await click('Sustain');
  await type('Articulation name', ' Long');

  await click('Add');
  const message = within(
    screen.getByRole('listitem', { name: 'MIDI message 2' }),
  );
  await userEvent.selectOptions(
    message.getByLabelText('Status'),
    'Control Change',
  );
  fireEvent.change(message.getByLabelText('Channel'), {
    target: { value: '3' },
  });
  fireEvent.change(message.getByLabelText('Data1'), {
    target: { value: '200' },
  });
  fireEvent.change(message.getByLabelText('Data2'), { target: { value: '' } });

  await click('Edit extra of Group');
  await click('Add');
  await type('Value 1', 'v');
  await click('Close');

  await click('Save');
  expect(await saved?.text()).toBe(
    SOURCE.replace('PatchName: Patch', 'PatchName: Patch 2').replace(
      'Name: Sustain',
      'Name: Sustain Long',
    ) +
      `          - Status: 176
            Channel: 3
            Data1: 127
    Extra:
      New.Key: v
`,
  );
});

test('必須項目が空のときは保存せず、理由を表示する', async () => {
  render(<App />);
  await click('Save');
  expect(await screen.findByText('PatchName is required')).toBeVisible();
  expect(saved).toBeUndefined();
});

test('読み込めないファイルでは、編集中の内容を残す', async () => {
  render(<App />);
  await type('Patch', 'Editing');
  await load('FormatVersion: 9', 'broken.yaml');
  expect(await screen.findByText('Failed to load broken.yaml')).toBeVisible();
  expect(screen.getByLabelText('Patch')).toHaveValue('Editing');
});

test('最後の1つのグループは削除できない', async () => {
  render(<App />);
  await click('Delete group');
  expect(await screen.findByText('Cannot delete the last group')).toBeVisible();
  expect(screen.getByLabelText('Group name')).toHaveValue('Default');
});
