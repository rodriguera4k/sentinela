import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, EMPTY, exhaustMap, interval, merge, Observable, Subject, timer } from 'rxjs';
import { Api, mensagemDeErro } from '../api';
import { Alerta, nomeSeveridade, SEVERIDADES, Severidade } from '../modelos';
import { duracao } from './tempo';

const COLUNAS = [
  { status: 'aberto', nome: 'Abertos', vazio: 'Nenhum alerta aberto.' },
  { status: 'reconhecido', nome: 'Assumidos', vazio: 'Ninguém assumiu alertas ainda.' },
  { status: 'resolvido', nome: 'Resolvidos em 24 h', vazio: 'Nada resolvido nas últimas 24 horas.' },
] as const;

@Component({
  selector: 'app-quadro',
  templateUrl: './quadro.html',
  styleUrl: './quadro.css',
})
export class Quadro {
  private readonly api = inject(Api);
  private readonly destroyRef = inject(DestroyRef);
  private readonly recarregar = new Subject<void>();

  protected readonly severidades = SEVERIDADES;
  protected readonly nomeSeveridade = nomeSeveridade;
  protected readonly duracao = duracao;

  protected readonly alertas = signal<Alerta[]>([]);
  protected readonly carregado = signal(false);
  protected readonly erro = signal('');
  protected readonly agora = signal(Date.now());
  protected readonly busca = signal('');
  protected readonly severidade = signal<Severidade | ''>('');
  protected readonly simulador = signal(false);
  protected readonly nome = signal(localStorage.getItem('responsavel') ?? '');

  protected readonly colunas = computed(() => {
    const termo = this.busca().trim().toLowerCase();
    const severidade = this.severidade();
    const visiveis = this.alertas().filter(
      (a) =>
        (!severidade || a.severidade === severidade) && `${a.recurso} ${a.titulo}`.toLowerCase().includes(termo),
    );
    return COLUNAS.map((c) => ({ ...c, itens: visiveis.filter((a) => a.status === c.status) }));
  });

  constructor() {
    merge(timer(0, 5_000), this.recarregar)
      .pipe(
        exhaustMap(() =>
          this.api.alertas().pipe(
            catchError((e) => {
              this.erro.set(mensagemDeErro(e));
              return EMPTY;
            }),
          ),
        ),
        takeUntilDestroyed(),
      )
      .subscribe((lista) => {
        this.alertas.set(lista);
        this.carregado.set(true);
        this.erro.set('');
      });
    interval(1_000).pipe(takeUntilDestroyed()).subscribe(() => this.agora.set(Date.now()));
    this.api
      .simulador()
      .pipe(catchError(() => EMPTY), takeUntilDestroyed())
      .subscribe((s) => this.simulador.set(s.ativo));
  }

  protected definirNome(nome: string): void {
    this.nome.set(nome);
    localStorage.setItem('responsavel', nome.trim());
  }

  protected assumir(a: Alerta): void {
    this.executar(this.api.reconhecer(a.id, this.nome().trim()));
  }

  protected resolver(a: Alerta): void {
    this.executar(this.api.resolver(a.id));
  }

  protected simular(): void {
    this.executar(this.api.simular());
  }

  protected prazo(a: Alerta): string {
    if (a.escalonadoEm) return 'Equipe notificada';
    if (!a.escalonaEm) return 'Sem regra: ninguém será avisado';
    const falta = a.escalonaEm - this.agora();
    return falta > 0 ? `Avisa a equipe em ${duracao(falta)}` : 'Avisando a equipe';
  }

  private executar(acao: Observable<unknown>): void {
    acao.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => this.recarregar.next(),
      error: (e) => this.erro.set(mensagemDeErro(e)),
    });
  }
}
