// relatorio.js - resumo em texto puro da conferência, para copiar,
// imprimir ou guardar. Texto puro cola em qualquer lugar sem
// carregar formatação nem script.

import { FRESCOR, ROTULOS_OPCAO } from './dados.js';
import { formatarData } from './regras.js';

const NIVEL = { grave: 'ESCALE', impeditivo: 'NÃO COBRE', atencao: 'CONFERIR', ok: 'A SEU FAVOR' };

export function montarRelatorio(entrada, resultado) {
  if (!resultado?.ok) return '';
  const linhas = [
    'ÚLTIMO DIA ÚTIL 30 - resumo da conferência',
    `Veredito: ${resultado.rotulo}`,
    `Conta: ${entrada.conta || 'não informada'}`,
    `Emissor: ${entrada.emissor || 'não informado'}`,
    `Tipo da conta: ${ROTULOS_OPCAO.tipoConta[entrada.tipoConta]}`,
    `Vencimento impresso: ${formatarData(entrada.vencimento)}`,
    `Data segura: ${formatarData(resultado.prazo.limiteMin)} (${resultado.prazo.rotulo})`,
    `Canal de pagamento: ${ROTULOS_OPCAO.canal[entrada.canal]}`,
    `Código de barras: ${ROTULOS_OPCAO.codigo[entrada.codigo]}`,
    `Débito automático: ${ROTULOS_OPCAO.debito[entrada.debito]}`,
    `Situação: ${ROTULOS_OPCAO.situacao[entrada.situacao]}`,
    '',
    'Regra por regra:',
  ];
  for (const s of resultado.sinais) {
    linhas.push(`- [${NIVEL[s.nivel]}] ${s.titulo}: ${s.detalhe} [${s.fonte}; conferido em ${formatarData(s.dataFonte)}]`);
  }
  linhas.push('', 'Lista de conferência antes de pagar:');
  for (const item of resultado.listaConferencia) linhas.push(`- ${item}`);
  linhas.push('', 'Texto pronto para confirmar com o emissor:', resultado.textoPronto);
  linhas.push('', 'Roteiro:');
  resultado.roteiro.forEach((passo, i) => linhas.push(`${i + 1}. ${passo}`));
  if (resultado.blocoEscalada) {
    linhas.push('', 'Se cobraram juros ou não conseguiu pagar:');
    for (const p of resultado.blocoEscalada) linhas.push(`- ${p.titulo}: ${p.detalhe}`);
  }
  linhas.push(
    '',
    'Alertas:',
    ...resultado.alertas.map((a) => `- ${a}`),
    '',
    `Ferramenta educativa, sem vínculo com banco, Febraban ou governo. Não paga conta e nunca pede senha, CPF ou cartão. Regras conferidas em ${formatarData(FRESCOR.atualizadoEm)}, com fonte Febraban de dezembro/2026.`,
  );
  return linhas.join('\n');
}
