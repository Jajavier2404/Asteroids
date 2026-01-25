import { PrismaClient } from '@prisma/client';
import { MatchRepository } from '../repositories/match.repo';
import { GameRepository } from '../repositories/game.repo';
import { MoveRepository } from '../repositories/move.repo';
import { checkWinner } from '../domain/rules/winChecker';
import { BoardState } from '../domain/types';

export class MatchesService {
  private matchRepo: MatchRepository;
  private gameRepo: GameRepository;
  private moveRepo: MoveRepository;

  constructor(prisma: PrismaClient) {
    this.matchRepo = new MatchRepository(prisma);
    this.gameRepo = new GameRepository(prisma);
    this.moveRepo = new MoveRepository(prisma);
  }

  async createMatch(playerName: string): Promise<{ code: string; matchId: string; player: { id: string; symbol: 'X' } }> {
    // Generate a random 6-character code
    const code = this.generateCode();

    // Create the match
    const match = await this.matchRepo.createMatch(code);

    // Add the first player (X)
    const player = await this.matchRepo.addPlayerToMatch(match.id, playerName, 'X');

    return {
      code,
      matchId: match.id,
      player: {
        id: player.id,
        symbol: player.symbol as 'X'
      }
    };
  }

  async joinMatch(code: string, playerName: string): Promise<{ matchId: string; players: { id: string; symbol: 'X' | 'O' }[]; currentGame: { gameNumber: number; board: BoardState; nextTurnPlayerId: string } }> {
    const match = await this.matchRepo.findByCode(code);

    if (!match) {
      throw new Error('MATCH_NOT_FOUND');
    }

    if (match.status !== 'WAITING') {
      throw new Error('ROOM_FULL');
    }

    // Add the second player (O)
    const player = await this.matchRepo.addPlayerToMatch(match.id, playerName, 'O');

    // Update match status to IN_PROGRESS
    await this.matchRepo.updateMatchStatus(match.id, 'IN_PROGRESS');

    // Create the first game
    const players = await this.matchRepo.getPlayersByMatchId(match.id);
    const xPlayer = players.find(p => p.symbol === 'X');

    if (!xPlayer) {
      throw new Error('MISSING_X_PLAYER');
    }

    const game = await this.gameRepo.createGame(match.id, 1, xPlayer.id);

    // Parse the board from string to BoardState
    const parsedBoard = JSON.parse(game.board) as BoardState;

    return {
      matchId: match.id,
      players: players.map(p => ({ id: p.id, symbol: p.symbol as 'X' | 'O' })),
      currentGame: {
        gameNumber: game.gameNumber,
        board: parsedBoard,
        nextTurnPlayerId: game.nextTurnPlayerId
      }
    };
  }

  async makeMove(code: string, playerId: string, position: number): Promise<any> {
    const prisma = new PrismaClient();
    try {
      // For this version of Prisma, we'll implement the transaction using the array of promises approach
      // First, get the initial data outside the transaction
      const match = await this.matchRepo.findByCode(code);

      if (!match) {
        throw new Error('MATCH_NOT_FOUND');
      }

      if (match.status !== 'IN_PROGRESS') {
        throw new Error('MATCH_FINISHED');
      }

      // Find the current playing game
      const currentGame = await this.gameRepo.findCurrentGame(match.id);

      if (!currentGame) {
        throw new Error('NO_CURRENT_GAME');
      }

      if (currentGame.status !== 'PLAYING') {
        throw new Error('GAME_FINISHED');
      }

      // Validate player belongs to the match
      const player = await this.matchRepo.getPlayerById(playerId);
      if (!player || player.matchId !== match.id) {
        throw new Error('PLAYER_NOT_IN_MATCH');
      }

      // Validate it's the player's turn
      if (currentGame.nextTurnPlayerId !== playerId) {
        throw new Error('NOT_YOUR_TURN');
      }

      // Parse the board from string to BoardState
      const board = JSON.parse(currentGame.board) as BoardState;

      // Validate position is available
      if (board[position] !== null) {
        throw new Error('CELL_OCCUPIED');
      }

      // Update the board
      const updatedBoard = [...board];
      updatedBoard[position] = player.symbol as 'X' | 'O';

      // Check for winner or draw
      const winner = checkWinner(updatedBoard);

      // Prepare the transaction operations
      const operations = [];

      // Create the move
      operations.push(
        prisma.move.create({
          data: {
            gameId: currentGame.id,
            playerId,
            position
          }
        })
      );

      // Update the game
      operations.push(
        prisma.game.update({
          where: { id: currentGame.id },
          data: {
            board: JSON.stringify(updatedBoard),
            nextTurnPlayerId: winner ? currentGame.nextTurnPlayerId : this.getNextPlayerId(match.players || [], currentGame.nextTurnPlayerId)
          }
        })
      );

      // Update the game status based on the outcome
      if (winner && winner !== 'DRAW') {
        operations.push(
          prisma.game.update({
            where: { id: currentGame.id },
            data: {
              status: 'FINISHED',
              winnerPlayerId: playerId
            }
          })
        );

        operations.push(
          prisma.player.update({
            where: { id: playerId },
            data: {
              gamesWon: {
                increment: 1
              }
            }
          })
        );
      } else if (winner === 'DRAW') {
        operations.push(
          prisma.game.update({
            where: { id: currentGame.id },
            data: {
              status: 'FINISHED'
            }
          })
        );
      }

      // Execute all operations in a transaction
      const results = await prisma.$transaction(operations);

      // Check if the match should end (someone has won 2 games)
      const players = await this.matchRepo.getPlayersByMatchId(match.id);
      const winnerPlayer = players.find(p => p.id === playerId);
      const loserPlayer = players.find(p => p.id !== playerId);

      // Check if either player has won 2 games
      const playerAWins = winnerPlayer?.gamesWon ?? 0;
      const playerBWins = loserPlayer?.gamesWon ?? 0;

      // If someone has reached 2 wins, end the match
      if (playerAWins >= 2 || playerBWins >= 2) {
        const matchWinner = playerAWins >= 2 ? winnerPlayer : loserPlayer;
        await this.matchRepo.updateMatchStatus(match.id, 'FINISHED', matchWinner?.id || undefined);

        return {
          gameEnded: true,
          matchFinished: true,
          winner: matchWinner?.id || null,
          gameWinner: winner !== 'DRAW' ? playerId : null
        };
      } else {
        // Check if we need to create the next game
        const games = await this.gameRepo.getGamesByMatchId(match.id);
        const finishedGames = games.filter((g: any) => g.status === 'FINISHED');

        if (finishedGames.length < 3 && (winner || winner === 'DRAW')) { // BO3 - max 3 games
          // Determine who starts the next game (alternates starting player)
          const nextGameNumber = finishedGames.length + 1;
          const nextStartingPlayerId = this.getNextStartingPlayerId(players, nextGameNumber);

          // Create new game with serialized empty board if we still have games left
          if (finishedGames.length < 3) {
            await this.gameRepo.createGame(match.id, nextGameNumber, nextStartingPlayerId);
          } else {
            // All 3 games played, determine winner by most wins
            const playerWithMostWins = players.reduce((prev: any, current: any) =>
              (prev.gamesWon > current.gamesWon) ? prev : current
            );

            await this.matchRepo.updateMatchStatus(match.id, 'FINISHED', playerWithMostWins.id);

            return {
              gameEnded: true,
              matchFinished: true,
              winner: playerWithMostWins.id,
              gameWinner: winner !== 'DRAW' ? playerId : null
            };
          }
        } else if (finishedGames.length >= 3) {
          // All 3 games played, determine winner by most wins
          const playerWithMostWins = players.reduce((prev: any, current: any) =>
            (prev.gamesWon > current.gamesWon) ? prev : current
          );

          await this.matchRepo.updateMatchStatus(match.id, 'FINISHED', playerWithMostWins.id);

          return {
            gameEnded: true,
            matchFinished: true,
            winner: playerWithMostWins.id,
            gameWinner: winner !== 'DRAW' ? playerId : null
          };
        }
      }

      // Get the updated game to return the next turn player ID
      const updatedGame = await this.gameRepo.findGameById(currentGame.id);

      return {
        gameEnded: winner !== null,
        matchFinished: false,
        gameWinner: winner !== 'DRAW' ? playerId : null,
        nextTurnPlayerId: updatedGame?.nextTurnPlayerId
      };
    } finally {
      await prisma.$disconnect();
    }
  }

  async getMatchByCode(code: string) {
    const match = await this.matchRepo.findByCode(code);

    return match;
  }

  private generateCode(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 6; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }

  private getNextPlayerId(players: any[], currentPlayerId: string): string {
    const currentPlayer = players.find(p => p.id === currentPlayerId);
    if (!currentPlayer) return players[0].id; // fallback

    const otherPlayer = players.find(p => p.id !== currentPlayerId);
    return otherPlayer ? otherPlayer.id : currentPlayerId;
  }

  private getNextStartingPlayerId(players: any[], gameNumber: number): string {
    // In BO3, typically the player who didn't start the previous game starts the next one
    // For game 1, X always starts (which is handled elsewhere)
    // For subsequent games, alternate the starting player
    if (gameNumber % 2 === 1) {
      // Odd-numbered games (1, 3): X starts
      const xPlayer = players.find(p => p.symbol === 'X');
      return xPlayer ? xPlayer.id : players[0].id;
    } else {
      // Even-numbered games (2): O starts
      const oPlayer = players.find(p => p.symbol === 'O');
      return oPlayer ? oPlayer.id : players[0].id;
    }
  }
}