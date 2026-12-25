import { Body, Controller, Get, HttpCode, Param, ParseIntPipe, Post, UseGuards } from '@nestjs/common';
import { EventoDto, ReconhecerDto } from './alerta.dto';
import { AlertasService } from './alertas.service';
import { ChaveGuard } from './chave.guard';

@Controller('alertas')
export class AlertasController {
  constructor(private readonly alertas: AlertasService) {}

  @Get()
  listar() {
    return this.alertas.listar();
  }

  @Post('webhook')
  @UseGuards(ChaveGuard)
  @HttpCode(202)
  receber(@Body() evento: EventoDto) {
    return { alerta: this.alertas.receber(evento) };
  }

  @Post(':id/reconhecer')
  @HttpCode(200)
  reconhecer(@Param('id', ParseIntPipe) id: number, @Body() dados: ReconhecerDto) {
    return this.alertas.reconhecer(id, dados.responsavel);
  }

  @Post(':id/resolver')
  @HttpCode(200)
  resolver(@Param('id', ParseIntPipe) id: number) {
    return this.alertas.resolver(id);
  }
}
