import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Alerta } from '../modelos';
import { Quadro } from './quadro';
import { duracao } from './tempo';

const alerta = (id: number, dados: Partial<Alerta>): Alerta => ({
  id, origem: 't', recurso: `api-${id}`, titulo: 'Fora do ar', severidade: 'alta', status: 'aberto', ocorrencias: 1,
  abertoEm: Date.now(), escalonaEm: null, escalonadoEm: null, responsavel: null, resolvidoEm: null, ...dados,
});

describe('Quadro', () => {
  beforeEach(() => vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => {} }));
  afterEach(() => vi.unstubAllGlobals());

  it('separa os alertas por situação e filtra pela busca', async () => {
    TestBed.configureTestingModule({ imports: [Quadro], providers: [provideHttpClient(), provideHttpClientTesting()] });
    const fixture = TestBed.createComponent(Quadro);
    const http = TestBed.inject(HttpTestingController);
    await new Promise((r) => setTimeout(r, 10));
    http.expectOne('/api/simulador').flush({ ativo: false, emailReal: false });
    http.expectOne('/api/alertas').flush([alerta(1, {}), alerta(2, {}), alerta(3, { status: 'reconhecido', responsavel: 'Ana' })]);
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    const porColuna = () => [...el.querySelectorAll('section')].map((s) => s.querySelectorAll('article').length);
    expect(porColuna()).toEqual([2, 1, 0]);

    const busca = el.querySelector<HTMLInputElement>('input[type=search]')!;
    busca.value = 'API-2';
    busca.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(porColuna()).toEqual([1, 0, 0]);
    fixture.destroy();
  });
});

describe('duracao', () => {
  it('escolhe a unidade pelo tamanho', () => {
    expect(duracao(45_000)).toBe('45s');
    expect(duracao(12 * 60_000)).toBe('12min');
    expect(duracao(185 * 60_000)).toBe('3h 05min');
    expect(duracao(52 * 3_600_000)).toBe('2d 4h');
  });
});
