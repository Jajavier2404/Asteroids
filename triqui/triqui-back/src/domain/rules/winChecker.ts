import { BoardState, GameResult } from '../types';

/**
 * Checks if there's a winner in the current board state
 * @param board Array of 9 elements representing the game board
 * @returns 'X' if X wins, 'O' if O wins, 'DRAW' if board is full with no winner, null if game continues
 */
export const checkWinner = (board: BoardState): GameResult => {
  // Define winning combinations (indices)
  const winPatterns = [
    // Rows
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    // Columns
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    // Diagonals
    [0, 4, 8],
    [2, 4, 6]
  ];

  // Check for winner
  for (const pattern of winPatterns) {
    const [a, b, c] = pattern;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return board[a]; // Return the winning symbol ('X' or 'O')
    }
  }

  // Check for draw (board is full)
  let isBoardFull = true;
  for (let i = 0; i < 9; i++) {
    if (board[i] === null) {
      isBoardFull = false;
      break;
    }
  }
  if (isBoardFull) {
    return 'DRAW';
  }

  // Game continues
  return null;
};