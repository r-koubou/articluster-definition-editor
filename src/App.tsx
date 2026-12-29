import { Button } from '@/components/ui/button';

export default function App() {
  return (
    <div className="flex min-h-svh flex-col">
      <header className="flex items-center gap-2 border-b px-4 py-2">
        <h1 className="mr-auto text-lg font-semibold">
          Articluster Definition Editor
        </h1>
        {/* 各操作はデータ層と編集画面の実装時に有効化する */}
        <Button variant="outline" disabled>
          New
        </Button>
        <Button variant="outline" disabled>
          Load
        </Button>
        <Button disabled>Save</Button>
      </header>
      <main className="flex-1" />
    </div>
  );
}
