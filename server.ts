import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import chatHandler, { type ServerlessRequest, type ServerlessResponse } from './api/chat.ts';
import configHandler from './api/config.ts';
import vipHandler from './api/vip.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

type HandlerFn = (req: ServerlessRequest, res: ServerlessResponse) => Promise<void> | void;

function adaptServerless(handler: HandlerFn) {
  return async (req: Request, res: Response) => {
    const adaptedReq: ServerlessRequest = {
      method: req.method,
      body: req.body,
    };
    const adaptedRes: ServerlessResponse = {
      status(code: number) {
        res.status(code);
        return adaptedRes;
      },
      json(data: unknown) {
        res.json(data);
      },
      setHeader(name: string, value: string) {
        res.setHeader(name, value);
      },
    };
    try {
      await handler(adaptedReq, adaptedRes);
    } catch (err) {
      console.error('API route error:', err);
      if (!res.headersSent) {
        res.status(500).json({ error: 'Internal server error' });
      }
    }
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.all('/api/chat', adaptServerless(chatHandler));
  app.all('/api/coach', adaptServerless(chatHandler));
  app.all('/api/vip', adaptServerless(vipHandler));
  app.all('/api/config', adaptServerless(configHandler));

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Not found');
      }
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
