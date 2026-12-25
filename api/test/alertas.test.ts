import { ConflictException } from '@nestjs/common';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AlertasService } from '../src/alertas/alertas.service';
import { BancoService } from '../src/banco/banco.service';
import { NotificacoesService } from '../src/notificacoes/notificacoes.service';
import { RegrasService } from '../src/regras/regras.service';

const T0 = 1_800_000_000_000;
const MIN = 60_000;
const evento = { origem: 'teste', recurso: 'api-a', titulo: 'Fora do ar', severidade: 'alta' as const };

let banco: BancoService, regras: RegrasService, notificacoes: NotificacoesService, alertas: AlertasService;

beforeEach(() => {
  vi.stubEnv('BANCO', ':memory:');
  vi.stubEnv('SMTP_URL', '');
  banco = new BancoService();
  regras = new RegrasService(banco);
  notificacoes = new NotificacoesService(banco);
  alertas = new AlertasService(banco, regras, notificacoes);
  regras.criar({ nome: 'APIs', recurso: 'api-*', tituloContem: '', severidadeMinima: 'media', esperaMin: 10, destinatarios: ['a@x.com'] });
});
afterEach(() => {
  banco.onModuleDestroy();
  vi.unstubAllEnvs();
});

describe('receber', () => {
  it('soma ocorrências em vez de abrir outro alerta', () => {
    alertas.receber(evento, T0);
    const a = alertas.receber(evento, T0 + MIN);
    expect(a).toMatchObject({ ocorrencias: 2, abertoEm: T0, ultimaVezEm: T0 + MIN });
    expect(alertas.listar(T0 + MIN)).toHaveLength(1);
  });
  it('abre um alerta novo se o anterior já foi resolvido', () => {
    alertas.receber(evento, T0);
    alertas.receber({ ...evento, situacao: 'resolvido' }, T0 + MIN);
    alertas.receber(evento, T0 + 2 * MIN);
    expect(alertas.listar(T0 + 2 * MIN).map((a) => a.status)).toEqual(['aberto', 'resolvido']);
  });
  it('ignora a resolução de um problema desconhecido', () => {
    expect(alertas.receber({ ...evento, situacao: 'resolvido' }, T0)).toBeNull();
  });
  it('recalcula a regra e o prazo quando a severidade piora', () => {
    regras.criar({ nome: 'Críticos', recurso: 'api-a', tituloContem: '', severidadeMinima: 'critica', esperaMin: 2, destinatarios: ['b@x.com'] });
    expect(alertas.receber(evento, T0)?.escalonaEm).toBe(T0 + 10 * MIN);
    expect(alertas.receber({ ...evento, severidade: 'critica' }, T0 + MIN)?.escalonaEm).toBe(T0 + 2 * MIN);
  });
});

describe('escalonarVencidos', () => {
  it('notifica uma única vez, só depois do prazo', async () => {
    alertas.receber(evento, T0);
    expect(await alertas.escalonarVencidos(T0 + 9 * MIN)).toBe(0);
    expect(await alertas.escalonarVencidos(T0 + 10 * MIN)).toBe(1);
    expect(await alertas.escalonarVencidos(T0 + 11 * MIN)).toBe(0);
    expect(notificacoes.listar()).toMatchObject([{ situacao: 'simulada', destinatarios: ['a@x.com'], assunto: '[Alta] api-a: Fora do ar' }]);
  });
  it('não notifica alerta que alguém assumiu', async () => {
    const a = alertas.receber(evento, T0)!;
    alertas.reconhecer(a.id, 'Ana');
    expect(await alertas.escalonarVencidos(T0 + 60 * MIN)).toBe(0);
  });
  it('não notifica alerta sem regra', async () => {
    alertas.receber({ ...evento, recurso: 'web' }, T0);
    expect(await alertas.escalonarVencidos(T0 + 60 * MIN)).toBe(0);
  });
});

it('não deixa assumir nem resolver um alerta já resolvido', () => {
  const a = alertas.receber(evento, T0)!;
  alertas.resolver(a.id, T0);
  expect(() => alertas.reconhecer(a.id, 'Ana')).toThrow(ConflictException);
  expect(() => alertas.resolver(a.id, T0)).toThrow(ConflictException);
});
it('mantém os alertas quando a regra deles é removida', () => {
  const a = alertas.receber(evento, T0)!;
  regras.remover(a.regraId!);
  expect(alertas.buscar(a.id).regraId).toBeNull();
});
