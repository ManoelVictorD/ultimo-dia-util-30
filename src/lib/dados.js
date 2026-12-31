// dados.js - fatos, fontes e validade do Último Dia Útil 30.
// Cada regra carrega fonte e data. O recorte é a virada de
// 2026 para 2027: fora dele, a ferramenta declara o limite em vez
// de extrapolar calendário bancário de outro ano.

export const FRESCOR = {
  atualizadoEm: '2026-12-31',
  validoAte: '2027-01-31',
};

export const DATAS = {
  ultimoDiaUtil: '2026-12-30',
  semAtendimento: '2026-12-31',
  primeiroDiaAno: '2027-01-01',
  // Derivação de calendário a partir da regra da fonte: depois de
  // 01/01/2027 (sexta-feira), o dia útil seguinte é 04/01/2027.
  diaUtilSeguinte: '2027-01-04',
};

const FONTE = 'Febraban, dezembro/2026, conforme análise de mercado de 28/12/2026';
export const REGRAS = {
  ultimoDia: {
    fonte: `${FONTE}: 30/12/2026 é o último dia útil bancário do ano`,
    dataFonte: '2026-12-28',
  },
  semAtendimento: {
    fonte: `${FONTE}: em 31/12/2026 não há atendimento nem compensação bancária`,
    dataFonte: '2026-12-28',
  },
  consumo: {
    fonte: `${FONTE}: conta de consumo vencendo em 31/12/2026 ou 01/01/2027 pode ser paga no dia útil seguinte sem juros`,
    dataFonte: '2026-12-28',
  },
  tributo: {
    fonte: `${FONTE}: tributo não segue a mesma folga da conta de consumo, então a data segura é antecipar para o último dia útil bancário`,
    dataFonte: '2026-12-28',
  },
  conferir: {
    fonte: `${FONTE}: a folga declarada cobre conta de consumo; para boleto comum e outros compromissos, a fonte não publica a mesma regra, então quem confirma é o emissor`,
    dataFonte: '2026-12-28',
  },
  prova: {
    fonte: 'Orientação prática registrada em 31/12/2026: guardar código de barras, valor, vencimento, protocolo e comprovante evita cobrança indevida de juros na virada',
    dataFonte: '2026-12-31',
  },
  escalada: {
    fonte: 'Orientação prática registrada em 31/12/2026: cobrança de juros contrária à regra declarada deve ser contestada primeiro com o emissor, com protocolo, e depois no Procon da cidade e em consumidor.gov.br',
    dataFonte: '2026-12-31',
  },
};

export const OPCOES = {
  tipoConta: ['consumo', 'tributo', 'boleto', 'outro'],
  canal: ['aplicativo', 'agencia', 'caixa-eletronico', 'correspondente', 'nao-sei'],
  codigo: ['sim', 'nao', 'nao-sei'],
  debito: ['sim', 'nao', 'nao-sei'],
  situacao: ['ainda-nao', 'nao-conseguiu', 'cobrou-juros', 'ja-pagou'],
};

export const ROTULOS_OPCAO = {
  tipoConta: {
    consumo: 'Conta de consumo (água, luz, gás, telefone, internet)',
    tributo: 'Tributo (imposto, taxa ou contribuição)',
    boleto: 'Boleto comum (loja, escola, condomínio, serviço)',
    outro: 'Outro compromisso',
  },
  canal: {
    aplicativo: 'Aplicativo ou internet banking',
    agencia: 'Agência bancária',
    'caixa-eletronico': 'Caixa eletrônico',
    correspondente: 'Correspondente ou lotérica',
    'nao-sei': 'Ainda não sei onde vou pagar',
  },
  codigo: {
    sim: 'Tenho o código de barras ou a linha digitável',
    nao: 'Não tenho o código de barras',
    'nao-sei': 'Não sei onde está o código',
  },
  debito: {
    sim: 'Está em débito automático',
    nao: 'Não está em débito automático',
    'nao-sei': 'Não sei se está em débito automático',
  },
  situacao: {
    'ainda-nao': 'Ainda não paguei',
    'nao-conseguiu': 'Tentei e não consegui pagar',
    'cobrou-juros': 'Cobraram juros ou multa',
    'ja-pagou': 'Já paguei e tenho o comprovante',
  },
};
