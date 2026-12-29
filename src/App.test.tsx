import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import App from '@/App';

test('ヘッダーにタイトルとファイル操作ボタンを表示する', () => {
  render(<App />);

  expect(
    screen.getByRole('heading', { name: 'Articluster Definition Editor' }),
  ).toBeInTheDocument();
  for (const name of ['New', 'Load', 'Save']) {
    expect(screen.getByRole('button', { name })).toBeDisabled();
  }
});
