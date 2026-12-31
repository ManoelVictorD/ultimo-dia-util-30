import { describe, it, expect } from 'vitest';
import { textoSeguro, normalizarEntrada, lerParametros } from '../src/lib/validators.js';
import { CHAVE, lerCasos, salvarCaso, apagarCaso, exportarCasos, importarCasos } from '../src/lib/store.js';
import { montarRelatorio } from '../src/lib/relatorio.js';
import { avaliar } from '../src/lib/regras.js';

const entrada = {
  tipoConta: 'consumo', vencimento: '2026-12-31', canal: 'aplicativo',
  codigo: 'sim', debito: 'nao', situacao: 'ainda-nao',
  conta: 'conta de luz', emissor: '', comprovanteGuardado: false, lembreteCriado: true,
};

function memoria() {
  const mapa = new Map();
  return {
    getItem: (k) => mapa.get(k) ?? null,
    setItem: (k, v) => mapa.set(k, v),
    mapa,
  };
}

describe('textoSeguro', () => {
  it('remove controle, apara e trunca', () => {
    expect(textoSeguro('  conta\u0001 de luz  ')).toBe('conta de luz');
    expect(textoSeguro('x'.repeat(200), 60)).toHaveLength(60);
    expect(textoSeguro('abc')).toBe('abc');
  });
  it('não-texto vira vazio', () => {
    expect(textoSeguro(null)).toBe('');
    expect(textoSeguro(42)).toBe('');
    expect(textoSeguro({})).toBe('');
  });
});

describe('normalizarEntrada', () => {
  it('aceita entrada válida e descarta chave extra', () => {
    const r = normalizarEntrada({ ...entrada, senha: 'nunca', extra: 1 });
    expect(r).toEqual(entrada);
    expect(r.senha).toBeUndefined();
  });
  it('força booleanos e trunca conta e emissor', () => {
    const r = normalizarEntrada({ ...entrada, conta: 'x'.repeat(90), emissor: 'y'.repeat(90), comprovanteGuardado: 'sim', lembreteCriado: 1 });
    expect(r.conta).toHaveLength(60);
    expect(r.emissor).toHaveLength(60);
    expect(r.comprovanteGuardado).toBe(false);
    expect(r.lembreteCriado).toBe(false);
  });
  it('forma irrecuperável retorna null', () => {
    expect(normalizarEntrada(null)).toBeNull();
    expect(normalizarEntrada([])).toBeNull();
    expect(normalizarEntrada('x')).toBeNull();
    expect(normalizarEntrada({ ...entrada, tipoConta: 'x' })).toBeNull();
    expect(normalizarEntrada({ ...entrada, vencimento: 20261231 })).toBeNull();
  });
});

describe('lerParametros', () => {
  it('só exemplo=1 vale; nada muda regra ou veredito', () => {
    expect(lerParametros('?exemplo=1')).toEqual({ exemplo: true });
    expect(lerParametros('?exemplo=0')).toEqual({ exemplo: false });
    expect(lerParametros('?hoje=2027-01-04&veredito=ja-pagou')).toEqual({ exemplo: false });
    expect(lerParametros('')).toEqual({ exemplo: false });
    expect(lerParametros(null)).toEqual({ exemplo: false });
  });
});

describe('store local', () => {
  it('chave própria do app', () => {
    expect(CHAVE).toBe('ultimo-dia-util-30:casos:v1');
  });
  it('salvar, ler e apagar', () => {
    const s = memoria();
    const r = salvarCaso(s, { id: 'caso-1', rotulo: 'Luz da virada', salvoEm: '2026-12-30T00:00:00Z', entrada });
    expect(r.ok).toBe(true);
    expect(lerCasos(s)).toHaveLength(1);
    expect(lerCasos(s)[0].rotulo).toBe('Luz da virada');
    expect(apagarCaso(s, 'caso-1').ok).toBe(true);
    expect(lerCasos(s)).toEqual([]);
  });
  it('salvar inválido e storage que lança viram erro legível', () => {
    expect(salvarCaso(memoria(), { entrada: { tipoConta: 'x' } }).ok).toBe(false);
    const quebrado = { getItem: () => null, setItem: () => { throw new Error('cheio'); } };
    expect(salvarCaso(quebrado, { entrada }).erro).toContain('indisponível');
    expect(apagarCaso(quebrado, 'x').ok).toBe(false);
  });
  it('dado corrompido vira lista vazia, nunca quebra', () => {
    const s = memoria();
    s.setItem(CHAVE, '{quebrado');
    expect(lerCasos(s)).toEqual([]);
    s.setItem(CHAVE, '{"nao":"lista"}');
    expect(lerCasos(s)).toEqual([]);
    s.setItem(CHAVE, JSON.stringify([{ entrada: { tipoConta: 'x' } }, null, 'lixo']));
    expect(lerCasos(s)).toEqual([]);
    const lanca = { getItem: () => { throw new Error('sem acesso'); }, setItem: () => {} };
    expect(lerCasos(lanca)).toEqual([]);
  });
  it('exportar e importar com ida e volta', () => {
    const s = memoria();
    salvarCaso(s, { id: 'a', rotulo: 'um', salvoEm: '2026-12-30', entrada });
    const texto = exportarCasos(lerCasos(s));
    expect(JSON.parse(texto).app).toBe('ultimo-dia-util-30');
    const r = importarCasos(texto);
    expect(r.ok).toBe(true);
    expect(r.casos).toHaveLength(1);
    expect(r.casos[0].entrada).toEqual(entrada);
  });
  it('importar rejeita forma errada', () => {
    expect(importarCasos('lixo').ok).toBe(false);
    expect(importarCasos('{}').ok).toBe(false);
    expect(importarCasos(JSON.stringify({ app: 'outro', casos: [] })).ok).toBe(false);
    expect(importarCasos('x'.repeat(200001)).ok).toBe(false);
    expect(importarCasos(null).ok).toBe(false);
  });
  it('relatório usa a entrada salva sem vazar chave extra', () => {
    const texto = montarRelatorio(entrada, avaliar(entrada, '2026-12-30'));
    expect(texto).toContain('ÚLTIMO DIA ÚTIL 30');
    expect(texto).toContain('Data segura: 04/01/2027');
    expect(texto).not.toContain('senha:');
  });
});

describe('ramos de padrão do relatório e do store', () => {
  it('relatório sem conta nem emissor', () => {
    const e = { ...entrada, conta: '', emissor: '' };
    const texto = montarRelatorio(e, avaliar(e, '2026-12-30'));
    expect(texto).toContain('Conta: não informada');
    expect(texto).toContain('Emissor: não informado');
    expect(montarRelatorio(e, { ok: false })).toBe('');
    expect(montarRelatorio(e, null)).toBe('');
  });
  it('saneado e salvar preenchem id e rótulo padrão', () => {
    const s = memoria();
    const r = salvarCaso(s, { entrada });
    expect(r.casos[0].id).toBe('caso-1');
    expect(r.casos[0].rotulo).toBe('Conferência salva');
    const importado = importarCasos(JSON.stringify({ app: 'ultimo-dia-util-30', casos: [{ entrada }] }));
    expect(importado.casos[0].id).toBe('caso');
  });
});
