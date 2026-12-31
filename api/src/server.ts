import express from 'express';
import { env } from './env.ts';
import { tokenRouter } from './routes/token.ts';
import { menuRouter } from './routes/menu.ts';

const app = express();
app.use(express.json());

// Each feature gets its own file in routes/ and one line here
app.use('/api/token', tokenRouter);
app.use('/api/menu', menuRouter );

// 127.0.0.1 means only this computer can reach it
app.listen(env.port, '127.0.0.1', (error) => {
  if (error) throw error;
  console.log(`DineLine API running at http://localhost:${env.port}`);
});
