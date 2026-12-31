import { describe, it, expect } from 'vitest';
import { avaliar, diasEntre, somarDias, dataValida, validarEntrada, prazoAplicavel } from '../src/lib/regras.js';
import { normalizarEntrada, textoSeguro, lerParametros } from '../src/lib/validators.js';
import { importarCasos, salvarCaso, lerCasos, apagarCaso, exportarCasos, CHAVE } from '../src/lib/store.js';

const base = {
  tipoConta: 'consumo', vencimento: '2026-12-31', canal: 'aplicativo',
  codigo: 'sim', debito: 'nao', situacao: 'ainda-nao',
  conta: 'conta de luz', emissor: '', comprovanteGuardado: false, lembreteCriado: false,
};

describe('fronteiras da virada', () => {
  it('04/01 dentro, 05/01 data segura passou', () => {
    expect(avaliar(base, '2027-01-04').veredito).toBe('dia-util-seguinte');
    expect(avaliar(base, '2027-01-05').veredito).toBe('data-segura-passou');
    expect(avaliar(base, '2027-01-03').prazo.restantesMin).toBe(1);
  });
  it('tributo: 30/12 é hoje, 31/12 já passou', () => {
    const e = { ...base, tipoConta: 'tributo' };
    expect(avaliar(e, '2026-12-30').prazo.restantesMin).toBe(0);
    expect(avaliar(e, '2026-12-30').veredito).toBe('pague-ate-30');
    expect(avaliar(e, '2026-12-31').veredito).toBe('data-segura-passou');
  });
  it('diasEntre e somarDias exatos', () => {
    expect(diasEntre('2026-12-31', '2027-01-04')).toBe(4);
    expect(diasEntre('2027-01-01', '2027-01-04')).toBe(3);
    expect(somarDias('2026-12-30', 1)).toBe('2026-12-31');
    expect(somarDias('2026-12-30', -1)).toBe('2026-12-29');
  });
  it('dataValida fronteiras de ano e mês', () => {
    expect(dataValida('2000-01-01')).toBe(true);
    expect(dataValida('2100-12-31')).toBe(true);
    expect(dataValida('2026-04-31')).toBe(false);
    expect(dataValida('2026-04-30')).toBe(true);
  });
  it('prazoAplicavel rótulos exatos', () => {
    expect(prazoAplicavel(base).rotulo).toContain('04/01/2027, sem juros');
    expect(prazoAplicavel({ ...base, tipoConta: 'tributo' }).rotulo).toContain('antecipe para 30/12/2026');
    expect(prazoAplicavel({ ...base, tipoConta: 'boleto' }).rotulo).toContain('confirmação com o emissor');
    expect(prazoAplicavel({ ...base, vencimento: '2027-02-10' }).rotulo).toContain('vencimento impresso');
  });
});

describe('contadores e prioridade do veredito', () => {
  it('contadores exatos no caso completo com juros', () => {
    const r = avaliar({ ...base, codigo: 'nao', debito: 'nao-sei', canal: 'agencia', situacao: 'cobrou-juros', comprovanteGuardado: true, lembreteCriado: true }, '2026-12-30');
    expect(r.cumpridos + r.atencoes + r.impeditivos + r.graves).toBe(r.sinais.length);
    expect(r.graves).toBe(1);
    expect(r.impeditivos).toBe(0);
  });
  it('prioridade: já pagou manda sobre vencida; vencida manda sobre folga', () => {
    expect(avaliar({ ...base, situacao: 'ja-pagou' }, '2027-02-01').veredito).toBe('ja-pagou');
    expect(avaliar(base, '2027-02-01').veredito).toBe('data-segura-passou');
  });
  it('checkbox só vale com true booleano', () => {
    expect(avaliar({ ...base, comprovanteGuardado: 'sim' }, '2026-12-30').sinais.some((s) => s.id === 'comprovante')).toBe(false);
    expect(avaliar({ ...base, lembreteCriado: 1 }, '2026-12-30').sinais.some((s) => s.id === 'lembrete')).toBe(false);
  });
  it('validar conta 60 passa, 61 reprova', () => {
    expect(validarEntrada({ ...base, conta: 'x'.repeat(60) })).toEqual([]);
    expect(validarEntrada({ ...base, conta: 'x'.repeat(61) })).toHaveLength(1);
  });
});

describe('fronteiras de importação e store', () => {
  it('200000 caracteres passa na forma, 200001 não', () => {
    const vazio = JSON.stringify({ app: 'ultimo-dia-util-30', casos: [] });
    const comEspaco = vazio + ' '.repeat(200000 - vazio.length);
    expect(importarCasos(comEspaco).ok).toBe(true);
    expect(importarCasos(comEspaco + ' ').ok).toBe(false);
  });
  it('salvar substitui e mantém ordem do mais novo', () => {
    const mapa = new Map();
    const s = { getItem: (k) => mapa.get(k) ?? null, setItem: (k, v) => mapa.set(k, v) };
    salvarCaso(s, { id: 'a', rotulo: 'um', salvoEm: '2026-12-30', entrada: base });
    salvarCaso(s, { id: 'b', rotulo: 'dois', salvoEm: '2026-12-30', entrada: base });
    salvarCaso(s, { id: 'a', rotulo: 'um novo', salvoEm: '2026-12-30', entrada: base });
    expect(lerCasos(s).map((c) => c.rotulo)).toEqual(['um novo', 'dois']);
  });
  it('textoSeguro fronteiras de comprimento e controle', () => {
    expect(textoSeguro('abcdef', 6)).toBe('abcdef');
    expect(textoSeguro('abcdef', 5)).toBe('abcde');
    expect(textoSeguro('\u0000\u001f\u007f')).toBe('');
  });
  it('lerParametros só exemplo igual a 1', () => {
    expect(lerParametros('?exemplo=1')).toEqual({ exemplo: true });
    expect(lerParametros('?exemplo=01')).toEqual({ exemplo: false });
    expect(lerParametros('?EXEMPLO=1')).toEqual({ exemplo: false });
  });
  it('normalizar descarta e força cada campo', () => {
    const r = normalizarEntrada({ ...base, canal: 'x', conta: null, comprovanteGuardado: 'sim', extra: 'fora' });
    expect(r).toBeNull();
    const ok = normalizarEntrada({ ...base, conta: '  luz  ', extra: 'fora' });
    expect(ok.conta).toBe('luz');
    expect(ok.extra).toBeUndefined();
  });
  it('store: apagar inexistente, exportar exato, teto exato', () => {
    const mapa = new Map();
    const s = { getItem: (k) => mapa.get(k) ?? null, setItem: (k, v) => mapa.set(k, v) };
    salvarCaso(s, { id: 'a', rotulo: 'um', salvoEm: '2026-12-30', entrada: base });
    expect(apagarCaso(s, 'inexistente').casos).toHaveLength(1);
    expect(JSON.parse(exportarCasos(lerCasos(s)))).toEqual({
      app: 'ultimo-dia-util-30', versao: 1,
      casos: [{ id: 'a', rotulo: 'um', salvoEm: '2026-12-30', entrada: base }],
    });
    for (let i = 0; i < 25; i++) salvarCaso(s, { id: `c${i}`, rotulo: `caso ${i}`, salvoEm: '', entrada: base });
    expect(lerCasos(s)).toHaveLength(20);
    expect(mapa.has(CHAVE)).toBe(true);
  });
  it('importar fronteiras de forma', () => {
    expect(importarCasos(JSON.stringify({ app: 'ultimo-dia-util-30', casos: 'x' })).ok).toBe(false);
    expect(importarCasos(JSON.stringify({ app: 'ultimo-dia-util-30', casos: [] })).casos).toEqual([]);
    expect(importarCasos(42).ok).toBe(false);
  });
});
