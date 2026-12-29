import { describe, expect, it } from 'vitest';
import { buscarOpcion, construirEnlace, slug } from './enlace.js';

describe('enlaces que guardan la selección', () => {
  it('pasa a minúsculas sin tildes ni símbolos', () => {
    expect(slug('Bogotá D.C.')).toBe('bogota-d-c');
    expect(slug('medicina_general')).toBe('medicina-general');
    expect(slug(null)).toBe('');
  });
  it('encuentra la opción y descarta valores desconocidos', () => {
    expect(buscarOpcion(['Bogotá', 'Popayán'], 'popayan')).toBe('Popayán');
    expect(buscarOpcion(['Bogotá'], 'cali')).toBeUndefined();
    expect(buscarOpcion(['Bogotá'], null)).toBeUndefined();
  });
  it('arma el enlace solo con lo de la sección y el periodo', () => {
    const href = 'https://x.app/sala/?periodo=todo&fila=pediatria&utm=a#portada';
    expect(construirEnlace(href, 'tu-ciudad', { ciudad: 'Popayán' })).toBe('https://x.app/sala/?periodo=todo&ciudad=popayan#tu-ciudad');
    expect(construirEnlace(href, 'eps-tendencia', { mm_eps: null, mm_esp: 'medicina_general' })).toBe('https://x.app/sala/?mm_esp=medicina-general#eps-tendencia');
    expect(construirEnlace(href, 'explorar', { series: ['Pediatría', 'Cirugía general'] })).toContain('series=pediatria.cirugia-general');
  });
});
