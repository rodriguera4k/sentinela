import { IsIn, IsOptional, IsString, Length } from 'class-validator';
import { SEVERIDADES, type Severidade } from '../tipos';

export class EventoDto {
  @IsString() @Length(1, 60) origem: string;
  @IsString() @Length(1, 120) recurso: string;
  @IsString() @Length(1, 200) titulo: string;
  @IsIn(SEVERIDADES) severidade: Severidade;
  @IsOptional() @IsIn(['disparado', 'resolvido']) situacao?: 'disparado' | 'resolvido';
}

export class ReconhecerDto {
  @IsString() @Length(1, 80) responsavel: string;
}
