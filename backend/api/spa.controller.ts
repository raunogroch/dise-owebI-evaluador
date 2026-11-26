import { All, Controller, Req, Res } from '@nestjs/common';
import type { Request, Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';

const ROOT_DIR = path.resolve(__dirname, '..', '..', '..');
const FRONTEND_DIR = path.join(ROOT_DIR, 'frontend');

/** Sirve el frontend estático y devuelve index.html para rutas de la SPA. */
@Controller()
export class SpaController {
  @All('{*path}')
  fallback(@Req() req: Request, @Res() res: Response) {
    if (req.path.startsWith('/api/')) {
      return res.status(404).json({ error: 'Endpoint no encontrado.' });
    }
    if (req.path.startsWith('/uploads/')) {
      return res.status(404).type('text/plain').send('Archivo no encontrado');
    }

    const filePath = path.resolve(FRONTEND_DIR, `.${req.path}`);
    const isInsideFrontend = filePath === FRONTEND_DIR || filePath.startsWith(FRONTEND_DIR + path.sep);
    if (
      isInsideFrontend &&
      req.method === 'GET' &&
      fs.existsSync(filePath) &&
      fs.statSync(filePath).isFile()
    ) {
      return res.sendFile(filePath);
    }

    return res.sendFile(path.join(FRONTEND_DIR, 'index.html'));
  }
}
