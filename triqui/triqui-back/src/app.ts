import express, { Application } from 'express';
import cors from 'cors';
import matchesRoutes from './routes/matches.routes';
import { errorHandler } from './middlewares/errorHandler';

const app: Application = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/matches', matchesRoutes);

// Error handling middleware
app.use(errorHandler);

export default app;