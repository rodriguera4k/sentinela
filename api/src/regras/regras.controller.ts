import { Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Post, Put } from '@nestjs/common';
import { RegraDto } from './regra.dto';
import { RegrasService } from './regras.service';

@Controller('regras')
export class RegrasController {
  constructor(private readonly regras: RegrasService) {}

  @Get()
  listar() {
    return this.regras.listar();
  }

  @Post()
  criar(@Body() dados: RegraDto) {
    return this.regras.criar(dados);
  }

  @Put(':id')
  editar(@Param('id', ParseIntPipe) id: number, @Body() dados: RegraDto) {
    return this.regras.editar(id, dados);
  }

  @Delete(':id')
  @HttpCode(204)
  remover(@Param('id', ParseIntPipe) id: number) {
    this.regras.remover(id);
  }
}
