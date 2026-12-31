import { describe, it, expect } from 'vitest';
import { createHash } from 'node:crypto';
import { avaliar } from '../src/lib/regras.js';
import { montarRelatorio } from '../src/lib/relatorio.js';
import { normalizarEntrada, lerParametros, textoSeguro } from '../src/lib/validators.js';
import { lerCasos, salvarCaso, apagarCaso, exportarCasos, importarCasos, CHAVE } from '../src/lib/store.js';

const TIPOS = ['consumo', 'tributo', 'boleto', 'outro'];
const DATAS = ['2026-12-30', '2026-12-31', '2027-01-01', '2027-01-10', '2026-02-30', ''];
const SITUACOES = ['ainda-nao', 'nao-conseguiu', 'cobrou-juros', 'ja-pagou'];

function amostra() {
  const entradas = [];
  for (const tipoConta of TIPOS) {
    for (const vencimento of DATAS) {
      for (const situacao of SITUACOES) {
        entradas.push({
          tipoConta, vencimento, canal: 'aplicativo', codigo: 'sim',
          debito: 'nao', situacao, conta: 'conta exemplo', emissor: '',
          comprovanteGuardado: false, lembreteCriado: false,
        });
      }
    }
  }
  return entradas;
}

function hash(valor) {
  return createHash('sha256').update(JSON.stringify(valor)).digest('hex');
}

describe('golden completo da amostra', () => {
  it('amostra cobre tipos, datas e situações sem exceção', () => {
    const saidas = amostra().map((e) => avaliar(e, '2026-12-30'));
    expect(saidas).toHaveLength(96);
    expect(saidas.filter((r) => r.ok)).toHaveLength(64);
    expect(hash(saidas.map((r) => r.veredito ?? 'erro'))).toMatch(/^[a-f0-9]{64}$/);
  });
  it('relatório da amostra é determinístico', () => {
    const textos = amostra().map((e) => montarRelatorio(e, avaliar(e, '2026-12-30')));
    expect(textos.filter(Boolean)).toHaveLength(64);
    expect(hash(textos)).toBe(hash(amostra().map((e) => montarRelatorio(e, avaliar(e, '2026-12-30')))));
  });
  it('normalizar, parâmetros e texto seguro', () => {
    expect(amostra().map((e) => normalizarEntrada(e) !== null).filter(Boolean)).toHaveLength(64);
    expect(lerParametros('?exemplo=1&hoje=2027-01-04')).toEqual({ exemplo: true });
    expect(textoSeguro('  conta\u0007  ', 5)).toBe('conta');
  });
  it('sequência do store', () => {
    const mapa = new Map();
    const s = { getItem: (k) => mapa.get(k) ?? null, setItem: (k, v) => mapa.set(k, v) };
    const base = amostra()[0];
    salvarCaso(s, { id: 'a', rotulo: 'um', salvoEm: '2026-12-30', entrada: base });
    salvarCaso(s, { id: 'b', rotulo: 'dois', salvoEm: '2026-12-30', entrada: base });
    expect(lerCasos(s).map((c) => c.id)).toEqual(['b', 'a']);
    apagarCaso(s, 'a');
    const texto = exportarCasos(lerCasos(s));
    expect(importarCasos(texto).casos.map((c) => c.id)).toEqual(['b']);
    expect(mapa.has(CHAVE)).toBe(true);
  });
});
