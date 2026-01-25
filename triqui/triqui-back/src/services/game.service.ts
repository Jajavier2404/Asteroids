import { PrismaClient } from '@prisma/client';
import { GameRepository } from '../repositories/game.repo';
import { MoveRepository } from '../repositories/move.repo';

export class GameService {
  private gameRepo: GameRepository;
  private moveRepo: MoveRepository;

  constructor(prisma: PrismaClient) {
    this.gameRepo = new GameRepository(prisma);
    this.moveRepo = new MoveRepository(prisma);
  }

  async getGameHistory(gameId: string) {
    const game = await this.gameRepo.findGameById(gameId);
    if (!game) return null;

    const moves = await this.moveRepo.getMovesByGameId(gameId);

    // Parse the board from string to array
    const parsedGame = {
      ...game,
      board: JSON.parse(game.board)
    };

    return {
      game: parsedGame,
      moves
    };
  }

  async resetGame(gameId: string) {
    const game = await this.gameRepo.findGameById(gameId);
    if (!game) return null;

    // Reset the game board and status - serialize empty board to string
    return await this.gameRepo.updateGame(gameId, {
      board: JSON.stringify(Array(9).fill(null)),
      status: 'PLAYING',
      winnerPlayerId: null
    });
  }
}