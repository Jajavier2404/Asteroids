import { PrismaClient, Game, Move } from '@prisma/client';

export class GameRepository {
  constructor(private prisma: PrismaClient) {}

  async createGame(matchId: string, gameNumber: number, nextTurnPlayerId: string) {
    return this.prisma.game.create({
      data: {
        matchId,
        gameNumber,
        board: JSON.stringify(Array(9).fill(null)), // Serialize board to string
        nextTurnPlayerId,
        status: 'PLAYING'
      }
    });
  }

  async findCurrentGame(matchId: string): Promise<Game | null> {
    return this.prisma.game.findFirst({
      where: {
        matchId,
        status: 'PLAYING'
      },
      orderBy: {
        gameNumber: 'asc'
      }
    });
  }

  async findGameById(gameId: string): Promise<Game | null> {
    return this.prisma.game.findUnique({
      where: { id: gameId }
    });
  }

  async updateGame(gameId: string, updates: Partial<Game>): Promise<Game> {
    // If board is being updated, serialize it to string
    if (updates.board) {
      updates.board = JSON.stringify(updates.board);
    }

    return this.prisma.game.update({
      where: { id: gameId },
      data: updates
    });
  }

  async endGame(gameId: string, winnerPlayerId?: string): Promise<Game> {
    return this.prisma.game.update({
      where: { id: gameId },
      data: {
        status: 'FINISHED',
        winnerPlayerId
      }
    });
  }

  async getGamesByMatchId(matchId: string): Promise<Game[]> {
    return this.prisma.game.findMany({
      where: { matchId },
      orderBy: { gameNumber: 'asc' }
    });
  }
}