import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { App } from './App';

test('アプリの見出しを表示する', () => {
  render(<App />);
  expect(
    screen.getByRole('heading', { name: 'Articluster Definition Editor' }),
  ).toBeTruthy();
});
