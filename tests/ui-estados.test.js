// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest';
import { montarResultado, montarVazio, montarErro, montarSalvos, montarCarregando } from '../src/ui.js';
import { avaliar } from '../src/lib/regras.js';

const base = {
  tipoConta: 'consumo', vencimento: '2026-12-31', canal: 'aplicativo',
  codigo: 'sim', debito: 'nao', situacao: 'ainda-nao',
  conta: 'conta de luz', emissor: '', comprovanteGuardado: false, lembreteCriado: true,
};

describe('estados da interface (A95)', () => {
  it('sucesso consumo: folha da virada, marcos e texto pronto', () => {
    const node = montarResultado(document, base, avaliar(base, '2026-12-30'));
    expect(node.dataset.estado).toBe('sucesso');
    expect(node.textContent).toContain('CONSUMO NA VIRADA');
    expect(node.textContent).toContain('data segura 04/01/2027');
    expect(node.textContent).toContain('Texto pronto para confirmar com o emissor');
    expect(node.querySelector('.folha-folga')).not.toBeNull();
  });
  it('antecipar, conferir, vencida e paga têm folha própria', () => {
    const antecipar = montarResultado(document, base, avaliar({ ...base, tipoConta: 'tributo' }, '2026-12-28'));
    expect(antecipar.querySelector('.folha-antecipar')).not.toBeNull();
    const confira = montarResultado(document, base, avaliar({ ...base, tipoConta: 'boleto' }, '2026-12-28'));
    expect(confira.querySelector('.folha-confira')).not.toBeNull();
    const vencida = montarResultado(document, base, avaliar(base, '2027-01-05'));
    expect(vencida.querySelector('.folha-vencida')).not.toBeNull();
    const paga = montarResultado(document, base, avaliar({ ...base, situacao: 'ja-pagou' }, '2026-12-30'));
    expect(paga.querySelector('.folha-paga')).not.toBeNull();
  });
  it('juros mostra escalada e selo grave', () => {
    const e = { ...base, situacao: 'cobrou-juros' };
    const node = montarResultado(document, e, avaliar(e, '2027-01-04'));
    expect(node.textContent).toContain('como contestar');
    expect(node.querySelector('.selo-grave')).not.toBeNull();
  });
  it('ações chamam os callbacks, inclusive copiar texto', () => {
    const onSalvar = vi.fn(); const onCopiar = vi.fn();
    const onImprimir = vi.fn(); const onCopiarTexto = vi.fn();
    const node = montarResultado(document, base, avaliar(base, '2026-12-30'), { onSalvar, onCopiar, onImprimir, onCopiarTexto });
    for (const b of node.querySelectorAll('button')) b.click();
    expect(onSalvar).toHaveBeenCalledTimes(1);
    expect(onCopiar).toHaveBeenCalledTimes(1);
    expect(onImprimir).toHaveBeenCalledTimes(1);
    expect(onCopiarTexto).toHaveBeenCalledTimes(1);
  });
  it('sem callbacks não quebra ao clicar', () => {
    const node = montarResultado(document, base, avaliar(base, '2026-12-30'));
    for (const b of node.querySelectorAll('button')) expect(() => b.click()).not.toThrow();
  });
  it('conta com payload vira texto, nunca marcação', () => {
    const e = { ...base, conta: '<img src=x onerror=alert(1)>' };
    const node = montarResultado(document, e, avaliar(e, '2026-12-30'));
    expect(node.querySelector('img')).toBeNull();
    expect(node.textContent).toContain('<img src=x onerror=alert(1)>');
  });
  it('carregando: skeleton com aria-busy e role status', () => {
    const node = montarCarregando(document);
    expect(node.dataset.estado).toBe('carregando');
    expect(node.getAttribute('aria-busy')).toBe('true');
    expect(node.getAttribute('role')).toBe('status');
    expect(montarCarregando(document, 'Importando…').textContent).toContain('Importando');
  });
  it('vazio e erro legíveis', () => {
    expect(montarVazio(document).textContent).toContain('Nenhuma conferência ainda');
    const erro = montarErro(document, ['Conte o tipo da conta.']);
    expect(erro.getAttribute('role')).toBe('alert');
    expect(erro.textContent).toContain('Conte o tipo da conta.');
  });
  it('salvos: vazio, lista com abrir/apagar e payload como texto', () => {
    expect(montarSalvos(document, []).dataset.estado).toBe('vazio');
    const onAbrir = vi.fn(); const onApagar = vi.fn();
    const casos = [{ id: 'a', rotulo: '<script>alert(1)</script>', salvoEm: '', entrada: base }];
    const node = montarSalvos(document, casos, { onAbrir, onApagar });
    expect(node.querySelector('script')).toBeNull();
    const botoes = node.querySelectorAll('button');
    botoes[0].click(); botoes[1].click();
    expect(onAbrir).toHaveBeenCalledWith(casos[0]);
    expect(onApagar).toHaveBeenCalledWith(casos[0]);
    const semCallback = montarSalvos(document, casos);
    for (const b of semCallback.querySelectorAll('button')) expect(() => b.click()).not.toThrow();
  });
});
