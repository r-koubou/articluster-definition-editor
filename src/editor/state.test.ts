import { expect, test } from 'vitest';
import type { Articulation, UniversalDefinition } from '@/definition/model';
import { createDefinition } from '@/definition/model';
import { createEditorState, editorReducer } from '@/editor/state';
import type { EditorAction, EditorState } from '@/editor/state';

const articulation = (Name: string): Articulation => ({
  Name,
  MidiMessages: [{ Status: 144, Data1: 60, Data2: 100 }],
  Extra: [{ key: 'a', value: '1' }],
});

const definition: UniversalDefinition = {
  ...createDefinition(),
  ArticulationGroups: [
    {
      Name: 'Main',
      Articulations: ['A', 'B', 'C'].map(articulation),
      Extra: [],
    },
    { Name: 'FX', Articulations: [articulation('D')], Extra: [] },
  ],
};

function run(actions: EditorAction[]): EditorState {
  return actions.reduce(editorReducer, createEditorState(definition));
}

const names = (state: EditorState) =>
  state.definition.ArticulationGroups[state.groupIndex].Articulations.map(
    (item) => item.Name,
  );

test('追加したアーティキュレーションは直前の MIDI メッセージだけを引き継ぐ', () => {
  const state = run([{ type: 'addArticulation', inheritMidiMessages: true }]);
  expect(state.articulationIndex).toBe(3);
  expect(state.definition.ArticulationGroups[0].Articulations[3]).toEqual({
    Name: 'New Articulation',
    MidiMessages: [{ Status: 144, Data1: 60, Data2: 100 }],
    Extra: [],
  });
});

test('引き継がない場合は MIDI メッセージが空になる', () => {
  const state = run([{ type: 'addArticulation', inheritMidiMessages: false }]);
  expect(
    state.definition.ArticulationGroups[0].Articulations[3].MidiMessages,
  ).toEqual([]);
});

test.each([
  { selected: 1, deleted: 0, next: 0 },
  { selected: 1, deleted: 2, next: 1 },
  { selected: 1, deleted: 1, next: 1 },
  { selected: 2, deleted: 2, next: 1 },
  { selected: -1, deleted: 0, next: -1 },
])(
  '$selected 番目を選択中に $deleted 番目を削除すると $next 番目を選択する',
  ({ selected, deleted, next }) => {
    const state = run([
      { type: 'selectArticulation', index: selected },
      { type: 'deleteArticulation', index: deleted },
    ]);
    expect(names(state)).toEqual(
      ['A', 'B', 'C'].filter((_, index) => index !== deleted),
    );
    expect(state.articulationIndex).toBe(next);
  },
);

test('グループを追加すると、そのグループを選択する', () => {
  const state = run([
    { type: 'selectArticulation', index: 0 },
    { type: 'addGroup' },
  ]);
  expect(state).toMatchObject({ groupIndex: 2, articulationIndex: -1 });
});

test('最後のグループを削除すると、その前のグループを選択する', () => {
  const state = run([
    { type: 'selectGroup', index: 1 },
    { type: 'deleteGroup' },
  ]);
  expect(state.groupIndex).toBe(0);
  expect(names(state)).toEqual(['A', 'B', 'C']);
});

test('選択中のものだけを更新し、元の状態は書き換えない', () => {
  const before = structuredClone(definition);
  const state = run([
    { type: 'selectArticulation', index: 1 },
    { type: 'updateArticulation', changes: { Name: 'X' } },
  ]);
  expect(names(state)).toEqual(['A', 'X', 'C']);
  expect(state.definition.ArticulationGroups[1]).toBe(
    definition.ArticulationGroups[1],
  );
  expect(definition).toEqual(before);
});
