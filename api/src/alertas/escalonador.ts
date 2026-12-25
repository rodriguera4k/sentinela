import { Injectable } from '@nestjs/common';
import { Interval } from '@nestjs/schedule';
import { AlertasService } from './alertas.service';

@Injectable()
export class Escalonador {
  constructor(private readonly alertas: AlertasService) {}

  @Interval(5_000)
  async executar(): Promise<void> {
    await this.alertas.escalonarVencidos();
  }
}
