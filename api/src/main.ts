import 'reflect-metadata';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import type { NextFunction, Request, Response } from 'express';
import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';

if (existsSync('.env')) process.loadEnvFile('.env');

async function iniciar(): Promise<void> {
  // Importado depois do .env, porque o banco lê as variáveis ao ser criado
  const { AppModule } = await import('./app.module.js');
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.setGlobalPrefix('api');
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  app.enableShutdownHooks();

  // Com a interface compilada, a própria API serve o painel
  const painel = resolve(process.env.PAINEL_DIR ?? join(__dirname, '../../web/dist/web/browser'));
  if (existsSync(join(painel, 'index.html'))) {
    app.useStaticAssets(painel);
    app.use((req: Request, res: Response, next: NextFunction) => {
      if (req.method !== 'GET' || req.path.startsWith('/api')) return next();
      res.sendFile('index.html', { root: painel });
    });
  }

  const porta = Number(process.env.PORTA ?? 3000);
  await app.listen(porta, process.env.HOST ?? '127.0.0.1');
  console.log(`Sentinela em http://localhost:${porta}`);
}

void iniciar();
