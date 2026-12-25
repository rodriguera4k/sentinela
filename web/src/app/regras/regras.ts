import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AbstractControl, NonNullableFormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { Observable } from 'rxjs';
import { Api, mensagemDeErro } from '../api';
import { nomeSeveridade, Regra, SEVERIDADES, Severidade } from '../modelos';

export const separarEmails = (texto: string): string[] => texto.split(/[\s,;]+/).filter(Boolean);

function emailsValidos(c: AbstractControl<string>): ValidationErrors | null {
  const lista = separarEmails(c.value);
  return lista.length && lista.every((e) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)) ? null : { emails: true };
}

@Component({
  selector: 'app-regras',
  imports: [ReactiveFormsModule],
  templateUrl: './regras.html',
  styleUrl: './regras.css',
})
export class Regras {
  private readonly api = inject(Api);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly severidades = SEVERIDADES;
  protected readonly nomeSeveridade = nomeSeveridade;
  protected readonly regras = signal<Regra[] | null>(null);
  protected readonly editando = signal<Regra | 'nova' | null>(null);
  protected readonly erro = signal('');

  protected readonly form = inject(NonNullableFormBuilder).group({
    nome: ['', [Validators.required, Validators.maxLength(80)]],
    recurso: ['', [Validators.required, Validators.maxLength(120)]],
    tituloContem: ['', Validators.maxLength(120)],
    severidadeMinima: ['media' as Severidade],
    esperaMin: [15, [Validators.required, Validators.min(0), Validators.max(1440)]],
    destinatarios: ['', emailsValidos],
  });

  constructor() {
    this.carregar();
  }

  protected abrir(regra: Regra | 'nova'): void {
    this.form.reset(regra === 'nova' ? undefined : { ...regra, destinatarios: regra.destinatarios.join(', ') });
    this.erro.set('');
    this.editando.set(regra);
  }

  protected salvar(): void {
    this.form.markAllAsTouched();
    const alvo = this.editando();
    if (this.form.invalid || !alvo) return;
    const valor = this.form.getRawValue();
    const dados = { ...valor, destinatarios: separarEmails(valor.destinatarios) };
    this.executar(alvo === 'nova' ? this.api.criarRegra(dados) : this.api.editarRegra(alvo.id, dados));
  }

  protected remover(r: Regra): void {
    if (confirm(`Remover a regra "${r.nome}"?`)) this.executar(this.api.removerRegra(r.id));
  }

  protected invalido(campo: keyof typeof this.form.controls): boolean {
    const c = this.form.controls[campo];
    return c.touched && c.invalid;
  }

  private carregar(): void {
    this.api
      .regras()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({ next: (r) => this.regras.set(r), error: (e) => this.erro.set(mensagemDeErro(e)) });
  }

  private executar(acao: Observable<unknown>): void {
    acao.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => {
        this.editando.set(null);
        this.erro.set('');
        this.carregar();
      },
      error: (e) => this.erro.set(mensagemDeErro(e)),
    });
  }
}
