import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', title: 'Alertas · Sentinela', loadComponent: () => import('./alertas/quadro').then((m) => m.Quadro) },
  { path: 'regras', title: 'Regras · Sentinela', loadComponent: () => import('./regras/regras').then((m) => m.Regras) },
  {
    path: 'notificacoes',
    title: 'Notificações · Sentinela',
    loadComponent: () => import('./notificacoes/notificacoes').then((m) => m.Notificacoes),
  },
  { path: '**', redirectTo: '' },
];
