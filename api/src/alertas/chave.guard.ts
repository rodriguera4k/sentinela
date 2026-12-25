import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import type { Request } from 'express';
import { createHash, timingSafeEqual } from 'node:crypto';

const resumo = (s: string) => createHash('sha256').update(s).digest();

/** Exige o cabeçalho x-api-key quando WEBHOOK_CHAVE está definida. */
@Injectable()
export class ChaveGuard implements CanActivate {
  canActivate(contexto: ExecutionContext): boolean {
    const esperada = process.env.WEBHOOK_CHAVE;
    if (!esperada) return true;
    const recebida = contexto.switchToHttp().getRequest<Request>().header('x-api-key') ?? '';
    if (!timingSafeEqual(resumo(recebida), resumo(esperada))) throw new UnauthorizedException('Chave inválida');
    return true;
  }
}
