import { PrismaClient } from '@prisma/client';

export class MatchRepository {
  constructor(private prisma: PrismaClient) {}

  async createMatch(code: string) {
    return this.prisma.match.create({
      data: {
        code,
        status: 'WAITING',
      },
    });
  }

  async findByCode(code: string) {
    const match = await this.prisma.match.findUnique({
      where: { code },
      include: {
        players: true,
        games: {
          include: {
            moves: {
              orderBy: { createdAt: 'asc' }
            }
          },
          orderBy: { gameNumber: 'asc' }
        }
      }
    });

    // Parse boards in games from string to array
    if (match && match.games) {
      const parsedGames = match.games.map((game: any) => ({
        ...game,
        board: JSON.parse(game.board)
      }));

      return {
        ...match,
        games: parsedGames
      };
    }

    return match;
  }

  async findById(id: string) {
    const match = await this.prisma.match.findUnique({
      where: { id },
      include: {
        players: true,
        games: {
          include: {
            moves: {
              orderBy: { createdAt: 'asc' }
            }
          },
          orderBy: { gameNumber: 'asc' }
        }
      }
    });

    // Parse boards in games from string to array
    if (match && match.games) {
      const parsedGames = match.games.map((game: any) => ({
        ...game,
        board: JSON.parse(game.board)
      }));

      return {
        ...match,
        games: parsedGames
      };
    }

    return match;
  }

  async updateMatchStatus(matchId: string, status: 'WAITING' | 'IN_PROGRESS' | 'FINISHED', winnerPlayerId?: string) {
    return this.prisma.match.update({
      where: { id: matchId },
      data: {
        status,
        winnerPlayerId
      }
    });
  }

  async addPlayerToMatch(matchId: string, name: string, symbol: 'X' | 'O') {
    return this.prisma.player.create({
      data: {
        matchId,
        name,
        symbol,
      }
    });
  }

  async getPlayersByMatchId(matchId: string) {
    return this.prisma.player.findMany({
      where: { matchId }
    });
  }

  async getPlayerById(playerId: string) {
    return this.prisma.player.findUnique({
      where: { id: playerId }
    });
  }

  async incrementPlayerWins(playerId: string) {
    return this.prisma.player.update({
      where: { id: playerId },
      data: {
        gamesWon: {
          increment: 1
        }
      }
    });
  }
}