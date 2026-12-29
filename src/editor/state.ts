import { createDefinition } from '@/definition/model';
import type {
  Articulation,
  ArticulationGroup,
  UniversalDefinition,
} from '@/definition/model';

export interface EditorState {
  definition: UniversalDefinition;
  groupIndex: number;
  /** 未選択のときは -1 */
  articulationIndex: number;
}

export type EditorAction =
  | { type: 'open'; definition: UniversalDefinition }
  | { type: 'updateDefinition'; changes: Partial<UniversalDefinition> }
  | { type: 'selectGroup'; index: number }
  | { type: 'addGroup' }
  | { type: 'deleteGroup' }
  | { type: 'updateGroup'; changes: Partial<ArticulationGroup> }
  | { type: 'selectArticulation'; index: number }
  | { type: 'addArticulation'; inheritMidiMessages: boolean }
  | { type: 'deleteArticulation'; index: number }
  | { type: 'updateArticulation'; changes: Partial<Articulation> };

export function createEditorState(
  definition: UniversalDefinition = createDefinition(),
): EditorState {
  return { definition, groupIndex: 0, articulationIndex: -1 };
}

export function getSelectedGroup(
  state: EditorState,
): ArticulationGroup | undefined {
  return state.definition.ArticulationGroups[state.groupIndex];
}

export function getSelectedArticulation(
  state: EditorState,
): Articulation | undefined {
  return getSelectedGroup(state)?.Articulations[state.articulationIndex];
}

/**
 * 現在の状態と操作から、次の状態を作る。
 * React は参照の違いで変更を検知するため、元の状態は書き換えない。
 */
export function editorReducer(
  state: EditorState,
  action: EditorAction,
): EditorState {
  const groups = state.definition.ArticulationGroups;
  const articulations = getSelectedGroup(state)?.Articulations ?? [];

  switch (action.type) {
    case 'open':
      return createEditorState(action.definition);

    case 'updateDefinition':
      return {
        ...state,
        definition: { ...state.definition, ...action.changes },
      };

    case 'selectGroup':
      return { ...state, groupIndex: action.index, articulationIndex: -1 };

    case 'addGroup':
      return {
        ...withGroups(state, [
          ...groups,
          { Name: 'New Group', Articulations: [], Extra: [] },
        ]),
        groupIndex: groups.length,
        articulationIndex: -1,
      };

    case 'deleteGroup':
      return {
        ...withGroups(state, groups.toSpliced(state.groupIndex, 1)),
        groupIndex: Math.max(0, Math.min(state.groupIndex, groups.length - 2)),
        articulationIndex: -1,
      };

    case 'updateGroup':
      return withGroups(
        state,
        groups.map((group, index) =>
          index === state.groupIndex ? { ...group, ...action.changes } : group,
        ),
      );

    case 'selectArticulation':
      return { ...state, articulationIndex: action.index };

    case 'addArticulation':
      return {
        ...withArticulations(state, [
          ...articulations,
          {
            Name: 'New Articulation',
            MidiMessages: action.inheritMidiMessages
              ? (articulations.at(-1)?.MidiMessages ?? [])
              : [],
            Extra: [],
          },
        ]),
        articulationIndex: articulations.length,
      };

    case 'deleteArticulation': {
      const { articulationIndex: selected } = state;
      // 選択中より前を消したときも、同じ項目を選択したままにする
      const next = action.index < selected ? selected - 1 : selected;
      return {
        ...withArticulations(state, articulations.toSpliced(action.index, 1)),
        articulationIndex: Math.min(next, articulations.length - 2),
      };
    }

    case 'updateArticulation':
      return withArticulations(
        state,
        articulations.map((articulation, index) =>
          index === state.articulationIndex
            ? { ...articulation, ...action.changes }
            : articulation,
        ),
      );
  }
}

function withGroups(
  state: EditorState,
  ArticulationGroups: ArticulationGroup[],
): EditorState {
  return { ...state, definition: { ...state.definition, ArticulationGroups } };
}

function withArticulations(
  state: EditorState,
  Articulations: Articulation[],
): EditorState {
  return editorReducer(state, {
    type: 'updateGroup',
    changes: { Articulations },
  });
}
