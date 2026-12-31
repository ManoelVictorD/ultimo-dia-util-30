// fuzz.mjs - fuzzing das funções puras, seed fixo.
// Invariantes: entrada qualquer nunca lança exceção; folga de
// consumo só para consumo na virada; escalada só com juros ou
// tentativa frustrada; contadores somam os sinais.

import { avaliar } from '../src/lib/regras.js';
import { normalizarEntrada } from '../src/lib/validators.js';
import { importarCasos as importar } from '../src/lib/store.js';

let seed = 20261230;
function aleatorio() {
  seed = (seed * 1103515245 + 12345) % 2147483648;
  return seed / 2147483648;
}
const escolher = (lista) => lista[Math.floor(aleatorio() * lista.length)];

const ITERACOES = 4000;

for (let i = 0; i < ITERACOES; i++) {
  const entrada = {
    tipoConta: escolher(['consumo', 'tributo', 'boleto', 'outro', '', null]),
    vencimento: escolher(['2026-12-30', '2026-12-31', '2027-01-01', '2027-01-10', '2026-02-30', 'lixo', null]),
    canal: escolher(['aplicativo', 'agencia', 'caixa-eletronico', 'correspondente', 'nao-sei', 'x']),
    codigo: escolher(['sim', 'nao', 'nao-sei', 'x']),
    debito: escolher(['sim', 'nao', 'nao-sei', '']),
    situacao: escolher(['ainda-nao', 'nao-conseguiu', 'cobrou-juros', 'ja-pagou', '']),
    conta: escolher(['conta de luz', '', '<img onerror>', 'x'.repeat(80), null]),
    emissor: escolher(['', 'Concessionária Exemplo', null]),
    comprovanteGuardado: aleatorio() > 0.7,
    lembreteCriado: aleatorio() > 0.6,
  };
  const hoje = escolher(['2026-12-28', '2026-12-30', '2026-12-31', '2027-01-04', '2027-01-20']);
  const r = avaliar(entrada, hoje);
  if (r.ok) {
    if (r.veredito === 'dia-util-seguinte' && entrada.tipoConta !== 'consumo') {
      throw new Error('invariante: folga de consumo fora de consumo');
    }
    if (r.prazo.vencido && entrada.situacao !== 'ja-pagou' && r.veredito !== 'data-segura-passou') {
      throw new Error('invariante: data segura vencida sem veredito próprio');
    }
    const escalada = entrada.situacao === 'cobrou-juros' || entrada.situacao === 'nao-conseguiu';
    if (escalada && !r.blocoEscalada) throw new Error('invariante: juros ou frustração sem escalada');
    if (!escalada && r.blocoEscalada) throw new Error('invariante: escalada sem juros nem frustração');
    if (r.cumpridos + r.atencoes + r.impeditivos + r.graves !== r.sinais.length) {
      throw new Error('invariante: contadores não somam os sinais');
    }
    if (!r.textoPronto.includes('protocolo')) throw new Error('invariante: texto pronto ausente');
  }
  normalizarEntrada(entrada);
  importar(JSON.stringify({ app: 'ultimo-dia-util-30', casos: [{ entrada }] }));
  importar(escolher(['', 'lixo', '{}', '[]', null]));
}

console.log(`Fuzz OK: ${ITERACOES} iterações, invariantes mantidas.`);
