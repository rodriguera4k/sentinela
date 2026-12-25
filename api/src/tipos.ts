export const SEVERIDADES = ['baixa', 'media', 'alta', 'critica'] as const;
export type Severidade = (typeof SEVERIDADES)[number];

export type StatusAlerta = 'aberto' | 'reconhecido' | 'resolvido';

/** Quanto maior o número, mais grave. */
export const peso = (s: Severidade): number => SEVERIDADES.indexOf(s);

export interface Alerta {
  id: number;
  origem: string;
  recurso: string;
  titulo: string;
  severidade: Severidade;
  status: StatusAlerta;
  ocorrencias: number;
  abertoEm: number;
  ultimaVezEm: number;
  escalonaEm: number | null;
  escalonadoEm: number | null;
  responsavel: string | null;
  resolvidoEm: number | null;
  regraId: number | null;
}

export interface Regra {
  id: number;
  nome: string;
  recurso: string;
  tituloContem: string;
  severidadeMinima: Severidade;
  esperaMin: number;
  destinatarios: string[];
}

export interface Notificacao {
  id: number;
  alertaId: number;
  destinatarios: string[];
  assunto: string;
  corpo: string;
  situacao: 'enviada' | 'simulada' | 'falhou';
  erro: string | null;
  criadaEm: number;
}
