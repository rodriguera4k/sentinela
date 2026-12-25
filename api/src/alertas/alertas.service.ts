import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { BancoService } from '../banco/banco.service';
import { NotificacoesService } from '../notificacoes/notificacoes.service';
import { escolherRegra } from '../regras/escolher-regra';
import { RegrasService } from '../regras/regras.service';
import { peso, type Alerta } from '../tipos';
import type { EventoDto } from './alerta.dto';

const MINUTO = 60_000;
const DIA = 24 * 60 * MINUTO;

@Injectable()
export class AlertasService {
  private escalonando = false;

  constructor(
    private readonly banco: BancoService,
    private readonly regras: RegrasService,
    private readonly notificacoes: NotificacoesService,
  ) {}

  /** Alertas ativos e os resolvidos nas últimas 24 horas. */
  listar(agora = Date.now()): Alerta[] {
    return this.banco.todos<Alerta>(
      `SELECT * FROM alertas WHERE status <> 'resolvido' OR resolvidoEm > ? ORDER BY abertoEm DESC`,
      agora - DIA,
    );
  }

  buscar(id: number): Alerta {
    const alerta = this.banco.um<Alerta>('SELECT * FROM alertas WHERE id = ?', id);
    if (!alerta) throw new NotFoundException('Alerta não encontrado');
    return alerta;
  }

  /** Recebe um evento de monitoramento. Eventos repetidos somam no alerta que já está ativo. */
  receber(e: EventoDto, agora = Date.now()): Alerta | null {
    const ativo = this.banco.um<Alerta>(
      `SELECT * FROM alertas WHERE origem = ? AND recurso = ? AND titulo = ? AND status <> 'resolvido'`,
      e.origem, e.recurso, e.titulo,
    );

    if (e.situacao === 'resolvido') return ativo ? this.resolver(ativo.id, agora) : null;
    if (!ativo) return this.abrir(e, agora);

    this.banco.executar(
      'UPDATE alertas SET ocorrencias = ocorrencias + 1, ultimaVezEm = ? WHERE id = ?', agora, ativo.id,
    );
    // Se piorou, a regra que vale pode ser outra. O prazo continua contando da abertura.
    if (peso(e.severidade) > peso(ativo.severidade)) {
      const regra = escolherRegra(this.regras.listar(), e);
      this.banco.executar(
        'UPDATE alertas SET severidade = ?, regraId = ?, escalonaEm = ? WHERE id = ?',
        e.severidade, regra?.id ?? null, regra ? ativo.abertoEm + regra.esperaMin * MINUTO : null, ativo.id,
      );
    }
    return this.buscar(ativo.id);
  }

  reconhecer(id: number, responsavel: string): Alerta {
    const alerta = this.buscar(id);
    if (alerta.status !== 'aberto') throw new ConflictException('Só dá para assumir um alerta aberto');
    this.banco.executar(
      `UPDATE alertas SET status = 'reconhecido', responsavel = ? WHERE id = ?`, responsavel.trim(), id,
    );
    return this.buscar(id);
  }

  resolver(id: number, agora = Date.now()): Alerta {
    const alerta = this.buscar(id);
    if (alerta.status === 'resolvido') throw new ConflictException('Este alerta já foi resolvido');
    this.banco.executar(`UPDATE alertas SET status = 'resolvido', resolvidoEm = ? WHERE id = ?`, agora, id);
    return this.buscar(id);
  }

  /** Notifica os alertas que passaram do prazo sem ninguém assumir. Cada alerta é notificado uma vez. */
  async escalonarVencidos(agora = Date.now()): Promise<number> {
    if (this.escalonando) return 0; // o ciclo anterior ainda está enviando e-mails
    this.escalonando = true;
    try {
      const vencidos = this.banco.todos<Alerta>(
        `SELECT * FROM alertas WHERE status = 'aberto' AND escalonadoEm IS NULL AND escalonaEm <= ?`, agora,
      );
      const regras = new Map(this.regras.listar().map((r) => [r.id, r]));
      let total = 0;
      for (const alerta of vencidos) {
        const regra = alerta.regraId === null ? undefined : regras.get(alerta.regraId);
        if (!regra) continue;
        // Alguém pode ter assumido o alerta enquanto o e-mail anterior era enviado
        const { linhas } = this.banco.executar(
          `UPDATE alertas SET escalonadoEm = ? WHERE id = ? AND status = 'aberto'`, agora, alerta.id,
        );
        if (linhas === 0) continue;
        await this.notificacoes.notificar(alerta, regra.destinatarios, agora);
        total++;
      }
      return total;
    } finally {
      this.escalonando = false;
    }
  }

  private abrir(e: EventoDto, agora: number): Alerta {
    const regra = escolherRegra(this.regras.listar(), e);
    const { id } = this.banco.executar(
      `INSERT INTO alertas (origem, recurso, titulo, severidade, abertoEm, ultimaVezEm, escalonaEm, regraId)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      e.origem, e.recurso, e.titulo, e.severidade, agora, agora,
      regra ? agora + regra.esperaMin * MINUTO : null, regra?.id ?? null,
    );
    return this.buscar(id);
  }
}
