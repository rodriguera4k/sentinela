export type Severidade = 'baixa' | 'media' | 'alta' | 'critica';

export const SEVERIDADES: { valor: Severidade; nome: string }[] = [
  { valor: 'baixa', nome: 'Baixa' },
  { valor: 'media', nome: 'Média' },
  { valor: 'alta', nome: 'Alta' },
  { valor: 'critica', nome: 'Crítica' },
];

export const nomeSeveridade = (s: Severidade): string => SEVERIDADES.find((x) => x.valor === s)!.nome;

export interface Alerta {
  id: number;
  origem: string;
  recurso: string;
  titulo: string;
  severidade: Severidade;
  status: 'aberto' | 'reconhecido' | 'resolvido';
  ocorrencias: number;
  abertoEm: number;
  escalonaEm: number | null;
  escalonadoEm: number | null;
  responsavel: string | null;
  resolvidoEm: number | null;
}

export interface DadosRegra {
  nome: string;
  recurso: string;
  tituloContem: string;
  severidadeMinima: Severidade;
  esperaMin: number;
  destinatarios: string[];
}

export interface Regra extends DadosRegra {
  id: number;
}

export interface Notificacao {
  id: number;
  destinatarios: string[];
  assunto: string;
  corpo: string;
  situacao: 'enviada' | 'simulada' | 'falhou';
  erro: string | null;
  criadaEm: number;
}
