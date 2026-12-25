import { Injectable, NotFoundException } from '@nestjs/common';
import { BancoService } from '../banco/banco.service';
import type { Regra } from '../tipos';

type Linha = Omit<Regra, 'destinatarios'> & { destinatarios: string };
type DadosRegra = Omit<Regra, 'id'>;

const paraRegra = (l: Linha): Regra => ({ ...l, destinatarios: JSON.parse(l.destinatarios) });

@Injectable()
export class RegrasService {
  constructor(private readonly banco: BancoService) {}

  listar(): Regra[] {
    return this.banco.todos<Linha>('SELECT * FROM regras ORDER BY nome').map(paraRegra);
  }

  buscar(id: number): Regra {
    const linha = this.banco.um<Linha>('SELECT * FROM regras WHERE id = ?', id);
    if (!linha) throw new NotFoundException('Regra não encontrada');
    return paraRegra(linha);
  }

  criar(d: DadosRegra): Regra {
    const { id } = this.banco.executar(
      `INSERT INTO regras (nome, recurso, tituloContem, severidadeMinima, esperaMin, destinatarios)
       VALUES (?, ?, ?, ?, ?, ?)`,
      ...this.valores(d),
    );
    return this.buscar(id);
  }

  editar(id: number, d: DadosRegra): Regra {
    this.buscar(id);
    this.banco.executar(
      `UPDATE regras SET nome = ?, recurso = ?, tituloContem = ?, severidadeMinima = ?, esperaMin = ?, destinatarios = ?
       WHERE id = ?`,
      ...this.valores(d),
      id,
    );
    return this.buscar(id);
  }

  remover(id: number): void {
    this.buscar(id);
    this.banco.executar('DELETE FROM regras WHERE id = ?', id);
  }

  private valores(d: DadosRegra) {
    return [
      d.nome.trim(),
      d.recurso.trim(),
      d.tituloContem.trim(),
      d.severidadeMinima,
      d.esperaMin,
      JSON.stringify([...new Set(d.destinatarios)]),
    ] as const;
  }
}
