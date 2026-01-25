import { describe, it, expect } from 'vitest';
import { checkWinner } from '../src/domain/rules/winChecker';

describe('winChecker', () => {
  it('should detect row wins for X', () => {
    // Top row
    let board: (string | null)[] = ['X', 'X', 'X', null, null, null, null, null, null];
    expect(checkWinner(board as any)).toBe('X');

    // Middle row
    board = [null, null, null, 'X', 'X', 'X', null, null, null];
    expect(checkWinner(board as any)).toBe('X');

    // Bottom row
    board = [null, null, null, null, null, null, 'X', 'X', 'X'];
    expect(checkWinner(board as any)).toBe('X');
  });

  it('should detect row wins for O', () => {
    // Top row
    let board: (string | null)[] = ['O', 'O', 'O', null, null, null, null, null, null];
    expect(checkWinner(board as any)).toBe('O');

    // Middle row
    board = [null, null, null, 'O', 'O', 'O', null, null, null];
    expect(checkWinner(board as any)).toBe('O');

    // Bottom row
    board = [null, null, null, null, null, null, 'O', 'O', 'O'];
    expect(checkWinner(board as any)).toBe('O');
  });

  it('should detect column wins for X', () => {
    // Left column
    let board: (string | null)[] = ['X', null, null, 'X', null, null, 'X', null, null];
    expect(checkWinner(board as any)).toBe('X');

    // Middle column
    board = [null, 'X', null, null, 'X', null, null, 'X', null];
    expect(checkWinner(board as any)).toBe('X');

    // Right column
    board = [null, null, 'X', null, null, 'X', null, null, 'X'];
    expect(checkWinner(board as any)).toBe('X');
  });

  it('should detect column wins for O', () => {
    // Left column
    let board: (string | null)[] = ['O', null, null, 'O', null, null, 'O', null, null];
    expect(checkWinner(board as any)).toBe('O');

    // Middle column
    board = [null, 'O', null, null, 'O', null, null, 'O', null];
    expect(checkWinner(board as any)).toBe('O');

    // Right column
    board = [null, null, 'O', null, null, 'O', null, null, 'O'];
    expect(checkWinner(board as any)).toBe('O');
  });

  it('should detect diagonal wins for X', () => {
    // Top-left to bottom-right
    let board: (string | null)[] = ['X', null, null, null, 'X', null, null, null, 'X'];
    expect(checkWinner(board as any)).toBe('X');

    // Top-right to bottom-left
    board = [null, null, 'X', null, 'X', null, 'X', null, null];
    expect(checkWinner(board as any)).toBe('X');
  });

  it('should detect diagonal wins for O', () => {
    // Top-left to bottom-right
    let board: (string | null)[] = ['O', null, null, null, 'O', null, null, null, 'O'];
    expect(checkWinner(board as any)).toBe('O');

    // Top-right to bottom-left
    board = [null, null, 'O', null, 'O', null, 'O', null, null];
    expect(checkWinner(board as any)).toBe('O');
  });

  it('should return null for no winner yet', () => {
    const board: (string | null)[] = ['X', 'O', 'X', 'O', 'X', 'O', null, null, null];
    expect(checkWinner(board as any)).toBeNull();
  });

  it('should detect draw when board is full with no winner', () => {
    const board: (string | null)[] = ['X', 'O', 'X', 'O', 'X', 'O', 'O', 'X', 'O'];
    expect(checkWinner(board as any)).toBe('DRAW');
  });

  it('should handle empty board', () => {
    const board: (null[]) = Array(9).fill(null);
    expect(checkWinner(board as any)).toBeNull();
  });
});