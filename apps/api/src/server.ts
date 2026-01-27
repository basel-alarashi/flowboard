import express, { type Application, type Request, type Response } from 'express';
// import cors from 'cors';
import dotenv from 'dotenv';
import { TaskStatus } from '@flowboard/shared';

dotenv.config();

const app: Application = express();
const PORT = process.env.PORT || 5000;

// app.use(cors());
app.use(express.json());

app.get('/api/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT} ${TaskStatus.TODO}`);
});