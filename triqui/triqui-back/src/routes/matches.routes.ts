import { Router } from 'express';
import { MatchesController } from '../controllers/matches.controller';

const router = Router();
const matchesController = new MatchesController();

router.post('/', (req, res) => matchesController.createMatch(req, res));
router.post('/join', (req, res) => matchesController.joinMatch(req, res));
router.get('/:code', (req, res) => matchesController.getMatchByCode(req, res));
router.post('/:code/move', (req, res) => matchesController.makeMove(req, res));

export default router;