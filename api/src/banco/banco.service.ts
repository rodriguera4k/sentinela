import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { DatabaseSync, type SQLInputValue } from 'node:sqlite';

const ESQUEMA = `
CREATE TABLE IF NOT EXISTS regras (
  id INTEGER PRIMARY KEY,
  nome TEXT NOT NULL,
  recurso TEXT NOT NULL,
  tituloContem TEXT NOT NULL DEFAULT '',
  severidadeMinima TEXT NOT NULL,
  esperaMin INTEGER NOT NULL,
  destinatarios TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS alertas (
  id INTEGER PRIMARY KEY,
  origem TEXT NOT NULL,
  recurso TEXT NOT NULL,
  titulo TEXT NOT NULL,
  severidade TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'aberto',
  ocorrencias INTEGER NOT NULL DEFAULT 1,
  abertoEm INTEGER NOT NULL,
  ultimaVezEm INTEGER NOT NULL,
  escalonaEm INTEGER,
  escalonadoEm INTEGER,
  responsavel TEXT,
  resolvidoEm INTEGER,
  regraId INTEGER REFERENCES regras(id) ON DELETE SET NULL
);
-- Garante no banco que o mesmo problema não abre dois alertas ao mesmo tempo
CREATE UNIQUE INDEX IF NOT EXISTS alerta_ativo_unico
  ON alertas (origem, recurso, titulo) WHERE status <> 'resolvido';
CREATE TABLE IF NOT EXISTS notificacoes (
  id INTEGER PRIMARY KEY,
  alertaId INTEGER NOT NULL REFERENCES alertas(id) ON DELETE CASCADE,
  destinatarios TEXT NOT NULL,
  assunto TEXT NOT NULL,
  corpo TEXT NOT NULL,
  situacao TEXT NOT NULL,
  erro TEXT,
  criadaEm INTEGER NOT NULL
);
`;

@Injectable()
export class BancoService implements OnModuleDestroy {
  private readonly db: DatabaseSync;

  constructor() {
    const caminho = process.env.BANCO ?? 'dados/sentinela.db';
    if (caminho !== ':memory:') mkdirSync(dirname(caminho), { recursive: true });
    this.db = new DatabaseSync(caminho);
    this.db.exec('PRAGMA foreign_keys = ON');
    this.db.exec(ESQUEMA);
  }

  todos<T>(sql: string, ...params: SQLInputValue[]): T[] {
    return this.db.prepare(sql).all(...params) as T[];
  }

  um<T>(sql: string, ...params: SQLInputValue[]): T | undefined {
    return this.db.prepare(sql).get(...params) as T | undefined;
  }

  /** Executa INSERT, UPDATE ou DELETE. */
  executar(sql: string, ...params: SQLInputValue[]): { id: number; linhas: number } {
    const r = this.db.prepare(sql).run(...params);
    return { id: Number(r.lastInsertRowid), linhas: Number(r.changes) };
  }

  onModuleDestroy(): void {
    this.db.close();
  }
}
