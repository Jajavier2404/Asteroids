import { PrismaClient, Move } from '@prisma/client';

export class MoveRepository {
  constructor(private prisma: PrismaClient) {}

  async createMove(gameId: string, playerId: string, position: number): Promise<Move> {
    return this.prisma.move.create({
      data: {
        gameId,
        playerId,
        position
      }
    });
  }

  async getMovesByGameId(gameId: string): Promise<Move[]> {
    return this.prisma.move.findMany({
      where: { gameId },
      orderBy: { createdAt: 'asc' }
    });
  }

  async getMovesByPlayerId(playerId: string): Promise<Move[]> {
    return this.prisma.move.findMany({
      where: { playerId }
    });
  }
}