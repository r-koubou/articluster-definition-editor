import { useReducer } from 'react';
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from '@/components/ui/resizable';
import { Toaster } from '@/components/ui/sonner';
import { ArticulationEdit } from '@/editor/ArticulationEdit';
import { ArticulationList } from '@/editor/ArticulationList';
import { GeneralEdit } from '@/editor/GeneralEdit';
import { Header } from '@/editor/Header';
import {
  createEditorState,
  editorReducer,
  getSelectedArticulation,
} from '@/editor/state';
import { useMediaQuery } from '@/hooks/use-media-query';

export default function App() {
  const [state, dispatch] = useReducer(editorReducer, undefined, () =>
    createEditorState(),
  );
  const isWide = useMediaQuery('(min-width: 640px)');

  return (
    <div className="flex h-svh flex-col">
      <Header definition={state.definition} dispatch={dispatch} />
      <main className="flex min-h-0 flex-1 flex-col overflow-y-auto">
        <GeneralEdit definition={state.definition} dispatch={dispatch} />
        <div className={isWide ? 'min-h-96 flex-1' : 'h-[48rem] shrink-0'}>
          <ResizablePanelGroup orientation={isWide ? 'horizontal' : 'vertical'}>
            <ResizablePanel
              defaultSize={isWide ? '280px' : '55%'}
              minSize="220px"
              maxSize="70%"
            >
              <ArticulationList state={state} dispatch={dispatch} />
            </ResizablePanel>
            <ResizableHandle withHandle />
            <ResizablePanel>
              <ArticulationEdit
                articulation={getSelectedArticulation(state)}
                dispatch={dispatch}
              />
            </ResizablePanel>
          </ResizablePanelGroup>
        </div>
      </main>
      <footer className="border-t px-4 py-1 text-right text-xs text-muted-foreground">
        <a
          className="underline"
          href="https://github.com/r-koubou/articluster-definition-editor"
          target="_blank"
          rel="noopener"
        >
          GitHub
        </a>{' '}
        | (c) R-Koubou All rights reserved.
      </footer>
      <Toaster position="bottom-right" />
    </div>
  );
}
