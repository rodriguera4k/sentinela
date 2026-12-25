import { ArrayMaxSize, ArrayNotEmpty, IsEmail, IsIn, IsInt, IsString, Length, Max, MaxLength, Min } from 'class-validator';
import { SEVERIDADES, type Severidade } from '../tipos';

export class RegraDto {
  @IsString() @Length(1, 80) nome: string;
  @IsString() @Length(1, 120) recurso: string;
  @IsString() @MaxLength(120) tituloContem: string = '';
  @IsIn(SEVERIDADES) severidadeMinima: Severidade;
  @IsInt() @Min(0) @Max(1440) esperaMin: number;
  @ArrayNotEmpty() @ArrayMaxSize(20) @IsEmail({}, { each: true }) destinatarios: string[];
}
