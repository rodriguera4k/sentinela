import { peso, type Regra, type Severidade } from '../tipos';

interface Alvo {
  recurso: string;
  titulo: string;
  severidade: Severidade;
}

/** Compara o recurso com um padrão em que * vale por qualquer texto. */
export function combina(recurso: string, padrao: string): boolean {
  const partes = padrao.split('*').map((p) => p.replace(/[.+?^${}()|[\]\\]/g, '\\$&'));
  return new RegExp(`^${partes.join('.*')}$`, 'i').test(recurso);
}

/** Recurso exato vale mais que padrão com *, e quanto mais texto a regra fixa, mais específica ela é. */
function especificidade(r: Regra): number {
  const exato = r.recurso.includes('*') ? 0 : 1000;
  return exato + r.recurso.replaceAll('*', '').length + r.tituloContem.length;
}

export function escolherRegra(regras: Regra[], alvo: Alvo): Regra | null {
  const titulo = alvo.titulo.toLowerCase();
  const candidatas = regras.filter(
    (r) =>
      combina(alvo.recurso, r.recurso) &&
      titulo.includes(r.tituloContem.toLowerCase()) &&
      peso(alvo.severidade) >= peso(r.severidadeMinima),
  );
  candidatas.sort(
    (a, b) =>
      especificidade(b) - especificidade(a) ||
      peso(b.severidadeMinima) - peso(a.severidadeMinima) ||
      a.id - b.id,
  );
  return candidatas[0] ?? null;
}
