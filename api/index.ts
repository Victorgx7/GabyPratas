import type { Request, Response } from 'express';
import { criarApp } from '../src/server/app.js';

const app = criarApp();

export default function handler(req: Request, res: Response) {
  const url = new URL(req.url || '/', `https://${req.headers.host || 'localhost'}`);
  const apiPath = url.searchParams.get('__path');

  if (!apiPath) {
    return res.status(404).json({ erro: 'Rota da API não encontrada.' });
  }

  url.searchParams.delete('__path');
  req.url = `/api/${apiPath}${url.search}`;
  return app(req, res);
}
