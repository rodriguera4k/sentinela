import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <header>
      <a class="marca" routerLink="/"><img src="icone.svg" alt="" width="30" height="30" /> Sentinela</a>
      <nav aria-label="Principal">
        <a routerLink="/" routerLinkActive="ativo" [routerLinkActiveOptions]="{ exact: true }">Alertas</a>
        <a routerLink="/regras" routerLinkActive="ativo">Regras</a>
        <a routerLink="/notificacoes" routerLinkActive="ativo">Notificações</a>
      </nav>
    </header>
    <main><router-outlet /></main>
  `,
  styles: `
    header { display: flex; align-items: center; gap: 32px; flex-wrap: wrap; padding: 12px 28px; background: var(--cartao); border-bottom: 1px solid var(--linha); }
    a { color: inherit; text-decoration: none; }
    .marca { display: flex; align-items: center; gap: 10px; font-size: 18px; font-weight: 700; }
    nav { display: flex; gap: 6px; }
    nav a { padding: 6px 12px; border-radius: 8px; color: var(--suave); }
    nav a.ativo { color: var(--marca); background: color-mix(in srgb, var(--marca) 12%, transparent); font-weight: 600; }
    main { max-width: 1280px; margin: 0 auto; padding: 28px; }
  `,
})
export class App {}
