import type { Alerta } from '../tipos';

const NOMES = { baixa: 'Baixa', media: 'Média', alta: 'Alta', critica: 'Crítica' } as const;

/** Monta o assunto e o corpo (texto puro) do e-mail de escalonamento. */
export function montarMensagem(a: Alerta, agora: number): { assunto: string; corpo: string } {
  const minutos = Math.floor((agora - a.abertoEm) / 60_000);
  const espera = minutos === 1 ? '1 minuto' : `${minutos} minutos`;
  return {
    assunto: `[${NOMES[a.severidade]}] ${a.recurso}: ${a.titulo}`.replace(/\s+/g, ' '),
    corpo: [
      `O alerta abaixo está aberto há ${espera} e ninguém o assumiu.`,
      '',
      `Recurso: ${a.recurso}`,
      `Problema: ${a.titulo}`,
      `Severidade: ${NOMES[a.severidade]}`,
      `Origem: ${a.origem}`,
      `Ocorrências: ${a.ocorrencias}`,
      '',
      'Abra o Sentinela para assumir ou resolver.',
    ].join('\n'),
  };
}
