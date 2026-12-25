import { describe, expect, it } from 'vitest';
import { combina, escolherRegra } from '../src/regras/escolher-regra';
import type { Regra } from '../src/tipos';

const regra = (id: number, r: Partial<Regra>): Regra => ({
  id, nome: `r${id}`, recurso: '*', tituloContem: '', severidadeMinima: 'baixa', esperaMin: 10, destinatarios: ['a@x.com'], ...r,
});
const alvo = { recurso: 'api-pagamentos', titulo: 'Erro 5xx', severidade: 'alta' as const };

describe('combina', () => {
  it('aceita * e ignora maiúsculas', () => {
    expect(combina('API-pagamentos', 'api-*')).toBe(true);
    expect(combina('web-api-1', 'api-*')).toBe(false);
  });
  it('trata os outros símbolos como texto comum', () => {
    expect(combina('dbx1', 'db.1')).toBe(false);
    expect(combina('db.1', 'db.1')).toBe(true);
  });
});

describe('escolherRegra', () => {
  it('prefere o recurso exato ao padrão com *', () => {
    const r = escolherRegra([regra(1, { recurso: 'api-pagamento*' }), regra(2, { recurso: 'api-pagamentos' })], alvo);
    expect(r?.id).toBe(2);
  });
  it('prefere a regra que também fixa o título', () => {
    expect(escolherRegra([regra(1, { recurso: 'api-*' }), regra(2, { recurso: 'api-*', tituloContem: '5XX' })], alvo)?.id).toBe(2);
  });
  it('ignora regra que exige severidade maior', () => {
    expect(escolherRegra([regra(1, { severidadeMinima: 'critica' })], alvo)).toBeNull();
  });
});
