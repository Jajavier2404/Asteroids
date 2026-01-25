import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { PrismaClient } from '@prisma/client';
import { MatchesService } from '../src/services/matches.service';
import { checkWinner } from '../src/domain/rules/winChecker';

const prisma = new PrismaClient();

describe('MatchesService Integration Tests', () => {
  let matchesService: MatchesService;

  beforeEach(() => {
    matchesService = new MatchesService(prisma);
  });

  afterEach(async () => {
    // Clean up test data
    await prisma.move.deleteMany({});
    await prisma.game.deleteMany({});
    await prisma.player.deleteMany({});
    await prisma.match.deleteMany({});
  });

  it('should prevent move when not player\'s turn', async () => {
    // Create a match with player 1
    const createResult = await matchesService.createMatch('Player1');
    const code = createResult.code;
    
    // Player 1 joins to start the game
    await matchesService.joinMatch(code, 'Player2');
    
    // Get the match to find player IDs
    const match = await matchesService.getMatchByCode(code);
    if (!match) throw new Error('Match not found');
    
    const player1 = match.players.find(p => p.symbol === 'X');
    const player2 = match.players.find(p => p.symbol === 'O');
    
    if (!player1 || !player2) throw new Error('Players not found');
    
    // Player 2 tries to make a move when it's player 1's turn
    await expect(matchesService.makeMove(code, player2.id, 0))
      .rejects
      .toThrow('NOT_YOUR_TURN');
  });

  it('should prevent move on occupied cell', async () => {
    // Create a match with player 1
    const createResult = await matchesService.createMatch('Player1');
    const code = createResult.code;
    
    // Player 2 joins to start the game
    await matchesService.joinMatch(code, 'Player2');
    
    // Get the match to find player IDs
    const match = await matchesService.getMatchByCode(code);
    if (!match) throw new Error('Match not found');
    
    const player1 = match.players.find(p => p.symbol === 'X');
    const player2 = match.players.find(p => p.symbol === 'O');
    
    if (!player1 || !player2) throw new Error('Players not found');
    
    // Player 1 makes a move
    await matchesService.makeMove(code, player1.id, 0);
    
    // Player 2 makes a move (now it's their turn)
    await matchesService.makeMove(code, player2.id, 1);
    
    // Player 1 tries to move to the same spot again
    await expect(matchesService.makeMove(code, player1.id, 0))
      .rejects
      .toThrow('CELL_OCCUPIED');
  });

  it('should handle game win correctly', async () => {
    // Create a match with player 1
    const createResult = await matchesService.createMatch('Player1');
    const code = createResult.code;
    
    // Player 2 joins to start the game
    await matchesService.joinMatch(code, 'Player2');
    
    // Get the match to find player IDs
    const match = await matchesService.getMatchByCode(code);
    if (!match) throw new Error('Match not found');
    
    const player1 = match.players.find(p => p.symbol === 'X');
    const player2 = match.players.find(p => p.symbol === 'O');
    
    if (!player1 || !player2) throw new Error('Players not found');
    
    // Simulate a win for player 1 (top row)
    await matchesService.makeMove(code, player1.id, 0); // X takes top-left
    await matchesService.makeMove(code, player2.id, 3); // O takes middle-left
    await matchesService.makeMove(code, player1.id, 1); // X takes top-center
    await matchesService.makeMove(code, player2.id, 4); // O takes center
    const result = await matchesService.makeMove(code, player1.id, 2); // X takes top-right - WIN!
    
    expect(result.gameEnded).toBe(true);
    expect(result.gameWinner).toBe(player1.id);
  });

  it('should handle game draw correctly', async () => {
    // Create a match with player 1
    const createResult = await matchesService.createMatch('Player1');
    const code = createResult.code;
    
    // Player 2 joins to start the game
    await matchesService.joinMatch(code, 'Player2');
    
    // Get the match to find player IDs
    const match = await matchesService.getMatchByCode(code);
    if (!match) throw new Error('Match not found');
    
    const player1 = match.players.find(p => p.symbol === 'X');
    const player2 = match.players.find(p => p.symbol === 'O');
    
    if (!player1 || !player2) throw new Error('Players not found');
    
    // Create a draw scenario
    await matchesService.makeMove(code, player1.id, 0); // X
    await matchesService.makeMove(code, player2.id, 1); // O
    await matchesService.makeMove(code, player1.id, 2); // X
    await matchesService.makeMove(code, player2.id, 4); // O
    await matchesService.makeMove(code, player1.id, 3); // X
    await matchesService.makeMove(code, player2.id, 5); // O
    await matchesService.makeMove(code, player1.id, 6); // X
    await matchesService.makeMove(code, player2.id, 8); // O
    const result = await matchesService.makeMove(code, player1.id, 7); // X
    
    expect(result.gameEnded).toBe(true);
    expect(result.gameWinner).toBeNull(); // Draw means no winner
  });
});