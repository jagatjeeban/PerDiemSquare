import express, { type NextFunction, type Request, type Response } from 'express';

import { serverEnv } from './env';
import { listActiveLocations, SquareApiError } from './square';

const app = express();

app.use(express.json());

app.get('/health', (_request, response) => {
  response.json({ status: 'ok' });
});

app.get('/api/locations', async (_request, response, next) => {
  try {
    const locations = await listActiveLocations();
    response.json(locations);
  } catch (error) {
    next(error);
  }
});

app.use((error: unknown, _request: Request, response: Response, _next: NextFunction) => {
  if (error instanceof SquareApiError) {
    const status = error.statusCode === 429 ? 429 : 502;

    response.status(status).json({
      message: error.message,
      source: 'square',
      statusCode: error.statusCode,
      details: error.details,
    });
    return;
  }

  response.status(500).json({
    message: 'Unexpected server error',
  });
});

app.listen(serverEnv.PORT, () => {
  console.info(`Per Diem Square API listening on http://localhost:${serverEnv.PORT}`);
});
