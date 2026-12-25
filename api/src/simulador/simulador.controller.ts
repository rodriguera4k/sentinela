import { Controller, Get, HttpCode, NotFoundException, Post } from '@nestjs/common';
import { AlertasService } from '../alertas/alertas.service';
import type { EventoDto } from '../alertas/alerta.dto';
import { RegrasService } from '../regras/regras.service';

const EXEMPLOS: EventoDto[] = [
  { origem: 'simulador', recurso: 'api-pagamentos', titulo: 'Taxa de erro 5xx acima de 5%', severidade: 'critica' },
  { origem: 'simulador', recurso: 'api-catalogo', titulo: 'Tempo de resposta acima de 2 s', severidade: 'alta' },
  { origem: 'simulador', recurso: 'db-principal', titulo: 'Uso de disco em 91%', severidade: 'alta' },
  { origem: 'simulador', recurso: 'fila-emails', titulo: 'Mais de 1.000 mensagens pendentes', severidade: 'media' },
  { origem: 'simulador', recurso: 'web-loja', titulo: 'Certificado TLS vence em 10 dias', severidade: 'baixa' },
];

/** Dados de demonstração. Só funciona com SIMULADOR=1. */
@Controller('simulador')
export class SimuladorController {
  constructor(
    private readonly alertas: AlertasService,
    private readonly regras: RegrasService,
  ) {}

  @Get()
  estado() {
    return { ativo: this.ativo(), emailReal: Boolean(process.env.SMTP_URL) };
  }

  @Post()
  @HttpCode(200)
  gerar() {
    if (!this.ativo()) throw new NotFoundException('Simulador desligado');
    if (this.regras.listar().length === 0) {
      this.regras.criar({ nome: 'APIs', recurso: 'api-*', tituloContem: '', severidadeMinima: 'alta', esperaMin: 1, destinatarios: ['plantao@exemplo.com'] });
      this.regras.criar({ nome: 'Banco principal', recurso: 'db-principal', tituloContem: 'disco', severidadeMinima: 'media', esperaMin: 15, destinatarios: ['dados@exemplo.com'] });
      this.regras.criar({ nome: 'Demais recursos', recurso: '*', tituloContem: '', severidadeMinima: 'media', esperaMin: 30, destinatarios: ['suporte@exemplo.com'] });
    }
    EXEMPLOS.forEach((e) => this.alertas.receber(e));
    return { gerados: EXEMPLOS.length };
  }

  private ativo(): boolean {
    return process.env.SIMULADOR === '1';
  }
}
