import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { AlertasController } from './alertas/alertas.controller';
import { AlertasService } from './alertas/alertas.service';
import { Escalonador } from './alertas/escalonador';
import { BancoService } from './banco/banco.service';
import { NotificacoesController } from './notificacoes/notificacoes.controller';
import { NotificacoesService } from './notificacoes/notificacoes.service';
import { RegrasController } from './regras/regras.controller';
import { RegrasService } from './regras/regras.service';
import { SimuladorController } from './simulador/simulador.controller';

@Module({
  imports: [ScheduleModule.forRoot()],
  controllers: [AlertasController, RegrasController, NotificacoesController, SimuladorController],
  providers: [BancoService, AlertasService, RegrasService, NotificacoesService, Escalonador],
})
export class AppModule {}
