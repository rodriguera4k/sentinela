import { Injectable, Logger } from '@nestjs/common';
import { createTransport } from 'nodemailer';
import { BancoService } from '../banco/banco.service';
import type { Alerta, Notificacao } from '../tipos';
import { montarMensagem } from './mensagem';

type Linha = Omit<Notificacao, 'destinatarios'> & { destinatarios: string };

@Injectable()
export class NotificacoesService {
  private readonly log = new Logger(NotificacoesService.name);

  constructor(private readonly banco: BancoService) {}

  listar(): Notificacao[] {
    return this.banco
      .todos<Linha>('SELECT * FROM notificacoes ORDER BY id DESC LIMIT 200')
      .map((l) => ({ ...l, destinatarios: JSON.parse(l.destinatarios) }));
  }

  /** Envia por SMTP quando SMTP_URL está definida. Sem ela, só registra a notificação como simulada. */
  async notificar(alerta: Alerta, destinatarios: string[], agora: number): Promise<void> {
    const { assunto, corpo } = montarMensagem(alerta, agora);
    let situacao: Notificacao['situacao'] = 'simulada';
    let erro: string | null = null;

    if (process.env.SMTP_URL) {
      try {
        await createTransport(process.env.SMTP_URL).sendMail({
          from: process.env.SMTP_REMETENTE,
          to: destinatarios,
          subject: assunto,
          text: corpo,
        });
        situacao = 'enviada';
      } catch (e) {
        situacao = 'falhou';
        erro = e instanceof Error ? e.message : String(e);
        this.log.error(`Falha ao notificar o alerta ${alerta.id}: ${erro}`);
      }
    }

    this.banco.executar(
      `INSERT INTO notificacoes (alertaId, destinatarios, assunto, corpo, situacao, erro, criadaEm)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      alerta.id, JSON.stringify(destinatarios), assunto, corpo, situacao, erro, agora,
    );
  }
}
