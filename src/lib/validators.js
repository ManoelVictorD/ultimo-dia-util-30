// validators.js - validação e saneamento de tudo que entra de fora
// (formulário, URL, arquivo importado, armazenamento local).
// Dado ruim vira erro legível, nunca exceção nem tela quebrada.

import { validarEntrada } from './regras.js';
import { OPCOES } from './dados.js';

const MAX_TEXTO = 120;

export function textoSeguro(valor, max = MAX_TEXTO) {
  if (typeof valor !== 'string') return '';
  return valor.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, max);
}

export function normalizarEntrada(bruto) {
  if (!bruto || typeof bruto !== 'object' || Array.isArray(bruto)) return null;
  const entrada = {
    tipoConta: OPCOES.tipoConta.includes(bruto.tipoConta) ? bruto.tipoConta : '',
    vencimento: typeof bruto.vencimento === 'string' ? bruto.vencimento : '',
    canal: OPCOES.canal.includes(bruto.canal) ? bruto.canal : '',
    codigo: OPCOES.codigo.includes(bruto.codigo) ? bruto.codigo : '',
    debito: OPCOES.debito.includes(bruto.debito) ? bruto.debito : '',
    situacao: OPCOES.situacao.includes(bruto.situacao) ? bruto.situacao : '',
    conta: textoSeguro(bruto.conta, 60),
    emissor: textoSeguro(bruto.emissor, 60),
    comprovanteGuardado: bruto.comprovanteGuardado === true,
    lembreteCriado: bruto.lembreteCriado === true,
  };
  return validarEntrada(entrada).length === 0 ? entrada : null;
}

// Parâmetros de URL aceitos: só exemplo=1 (demonstração determinística
// dos gates visuais). Nenhum parâmetro muda regra, data ou veredito.
export function lerParametros(busca) {
  const params = new URLSearchParams(typeof busca === 'string' ? busca : '');
  return { exemplo: params.get('exemplo') === '1' };
}
