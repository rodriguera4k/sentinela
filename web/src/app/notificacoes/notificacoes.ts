import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Api, mensagemDeErro } from '../api';
import { Notificacao } from '../modelos';

const SITUACAO = { enviada: 'Enviada', simulada: 'Simulada', falhou: 'Falhou' } as const;

@Component({
  selector: 'app-notificacoes',
  imports: [DatePipe],
  template: `
    <div class="titulo">
      <div>
        <h2>Notificações</h2>
        <p class="suave">E-mails gerados quando um alerta passa do prazo sem ninguém assumir.</p>
      </div>
    </div>
    @if (erro()) {
      <p class="erro" role="alert">{{ erro() }}</p>
    }
    @for (n of lista(); track n.id) {
      <details class="painel">
        <summary>
          <span class="situacao" [class.erro]="n.situacao === 'falhou'">{{ situacao[n.situacao] }}</span>
          <strong>{{ n.assunto }}</strong>
          <time class="suave">{{ n.criadaEm | date: 'dd/MM HH:mm' }}</time>
        </summary>
        <p class="suave">Para: {{ n.destinatarios.join(', ') }}</p>
        @if (n.erro) {
          <p class="erro">{{ n.erro }}</p>
        }
        <pre>{{ n.corpo }}</pre>
      </details>
    } @empty {
      @if (lista()) {
        <p class="suave">Nenhuma notificação até agora.</p>
      }
    }
  `,
  styles: `
    details { padding: 12px 18px; margin-bottom: 10px; }
    summary { cursor: pointer; display: flex; gap: 14px; align-items: baseline; flex-wrap: wrap; }
    time { margin-left: auto; font-size: 13px; }
    .situacao { font-size: 13px; min-width: 70px; }
    pre { white-space: pre-wrap; font: inherit; margin: 10px 0 0; padding: 12px; background: var(--fundo); border-radius: 8px; }
  `,
})
export class Notificacoes {
  protected readonly situacao = SITUACAO;
  protected readonly lista = signal<Notificacao[] | null>(null);
  protected readonly erro = signal('');

  constructor() {
    inject(Api)
      .notificacoes()
      .pipe(takeUntilDestroyed())
      .subscribe({ next: (n) => this.lista.set(n), error: (e) => this.erro.set(mensagemDeErro(e)) });
  }
}
