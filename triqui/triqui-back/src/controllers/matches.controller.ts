import { Request, Response } from 'express';
import { MatchesService } from '../services/matches.service';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';

const prisma = new PrismaClient();

export class MatchesController {
  private matchesService: MatchesService;

  constructor() {
    this.matchesService = new MatchesService(prisma);
  }

  async createMatch(req: Request, res: Response) {
    try {
      const { playerName } = req.body;

      // Validate input
      const playerNameSchema = z.string().min(1).max(50).optional();
      const validatedPlayerName = playerNameSchema.parse(playerName);

      const result = await this.matchesService.createMatch(validatedPlayerName || 'Player 1');
      
      res.status(201).json(result);
    } catch (error: any) {
      if (error.message === 'ZodError') {
        return res.status(400).json({ error: { code: 'INVALID_INPUT', message: error.errors } });
      }
      res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'An unexpected error occurred' } });
    }
  }

  async joinMatch(req: Request, res: Response) {
    try {
      const { code, playerName } = req.body;

      // Validate input
      const codeSchema = z.string().length(6);
      const playerNameSchema = z.string().min(1).max(50).optional();
      
      const validatedCode = codeSchema.parse(code);
      const validatedPlayerName = playerNameSchema.parse(playerName);

      const result = await this.matchesService.joinMatch(validatedCode, validatedPlayerName || 'Player 2');
      
      res.status(200).json(result);
    } catch (error: any) {
      if (error.message === 'MATCH_NOT_FOUND') {
        return res.status(404).json({ error: { code: 'MATCH_NOT_FOUND', message: 'Match not found' } });
      }
      if (error.message === 'ROOM_FULL') {
        return res.status(409).json({ error: { code: 'ROOM_FULL', message: 'Room is full' } });
      }
      if (error.message === 'ZodError') {
        return res.status(400).json({ error: { code: 'INVALID_INPUT', message: error.errors } });
      }
      res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'An unexpected error occurred' } });
    }
  }

  async makeMove(req: Request, res: Response) {
    try {
      const { code } = req.params;
      const { playerId, position } = req.body;

      // Validate input
      const codeSchema = z.string().length(6);
      const playerIdSchema = z.string();
      const positionSchema = z.number().int().min(0).max(8);
      
      const validatedCode = codeSchema.parse(code);
      const validatedPlayerId = playerIdSchema.parse(playerId);
      const validatedPosition = positionSchema.parse(position);

      const result = await this.matchesService.makeMove(validatedCode, validatedPlayerId, validatedPosition);
      
      res.status(200).json(result);
    } catch (error: any) {
      if (error.message === 'MATCH_NOT_FOUND') {
        return res.status(404).json({ error: { code: 'MATCH_NOT_FOUND', message: 'Match not found' } });
      }
      if (error.message === 'MATCH_FINISHED') {
        return res.status(409).json({ error: { code: 'MATCH_FINISHED', message: 'Match already finished' } });
      }
      if (error.message === 'GAME_FINISHED') {
        return res.status(409).json({ error: { code: 'GAME_FINISHED', message: 'Game already finished' } });
      }
      if (error.message === 'PLAYER_NOT_IN_MATCH') {
        return res.status(409).json({ error: { code: 'PLAYER_NOT_IN_MATCH', message: 'Player not in this match' } });
      }
      if (error.message === 'NOT_YOUR_TURN') {
        return res.status(409).json({ error: { code: 'NOT_YOUR_TURN', message: 'Not your turn' } });
      }
      if (error.message === 'CELL_OCCUPIED') {
        return res.status(409).json({ error: { code: 'CELL_OCCUPIED', message: 'Cell is occupied' } });
      }
      if (error.message === 'ZodError') {
        return res.status(400).json({ error: { code: 'INVALID_INPUT', message: error.errors } });
      }
      res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'An unexpected error occurred' } });
    }
  }

  async getMatchByCode(req: Request, res: Response) {
    try {
      const { code } = req.params;

      // Validate input
      const codeSchema = z.string().length(6);
      const validatedCode = codeSchema.parse(code);

      const match = await this.matchesService.getMatchByCode(validatedCode);
      
      if (!match) {
        return res.status(404).json({ error: { code: 'MATCH_NOT_FOUND', message: 'Match not found' } });
      }
      
      res.status(200).json(match);
    } catch (error: any) {
      if (error.message === 'ZodError') {
        return res.status(400).json({ error: { code: 'INVALID_INPUT', message: error.errors } });
      }
      res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'An unexpected error occurred' } });
    }
  }
}