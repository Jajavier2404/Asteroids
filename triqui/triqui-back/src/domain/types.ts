export type BoardState = Array<'X' | 'O' | null>;

export type PlayerSymbol = 'X' | 'O';

export type GameResult = PlayerSymbol | 'DRAW' | null;

export interface GameState {
  board: BoardState;
  nextTurn: PlayerSymbol;
  winner: GameResult;
}

export interface MatchState {
  players: Player[];
  games: Game[];
  currentGame: Game | null;
  status: 'WAITING' | 'IN_PROGRESS' | 'FINISHED';
  winner: string | null;
}

export interface Player {
  id: string;
  name?: string;
  symbol: string; // Changed from PlayerSymbol to string to match Prisma schema
  gamesWon: number;
}

export interface Game {
  id: string;
  matchId: string;
  gameNumber: number;
  status: string; // Changed from specific status to string to match Prisma schema
  board: BoardState; // This will be handled as a parsed string in the service layer
  nextTurnPlayerId: string;
  winnerPlayerId?: string;
  createdAt: Date;
}

export interface Move {
  id: string;
  gameId: string;
  playerId: string;
  position: number;
  createdAt: Date;
}

// Raw Prisma types (before parsing board)
export interface RawGame {
  id: string;
  matchId: string;
  gameNumber: number;
  status: string;
  board: string; // JSON string representation
  nextTurnPlayerId: string;
  winnerPlayerId?: string;
  createdAt: Date;
}

export interface RawMatch {
  id: string;
  code: string;
  status: string;
  winnerPlayerId?: string;
  createdAt: Date;
  updatedAt: Date;
  players: Player[];
  games: RawGame[]; // Raw games with string board
}