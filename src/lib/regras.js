// regras.js - motor de conferência do Último Dia Útil 30.
// Funções puras, sem DOM e sem rede. A entrada descreve a conta e
// a saída traz veredito, data segura, sinais com fonte, lista de
// conferência, roteiro e texto pronto. A ferramenta não paga nada,
// não acessa banco e nunca pede senha ou CPF.

import { REGRAS, OPCOES, DATAS } from './dados.js';

export const ROTULOS_VEREDITO = {
  'pague-ate-30': 'PAGUE ATÉ 30/12: ÚLTIMO DIA ÚTIL BANCÁRIO',
  'dia-util-seguinte': 'CONSUMO NA VIRADA: PODE PAGAR NO DIA ÚTIL SEGUINTE SEM JUROS',
  'confira-emissor': 'CONFIRA COM O EMISSOR: A FOLGA DECLARADA É SÓ PARA CONSUMO',
  'data-segura-passou': 'A DATA SEGURA JÁ PASSOU: PAGUE AGORA E GUARDE A PROVA',
  'ja-pagou': 'JÁ PAGO: GUARDE O COMPROVANTE E CONFIRA A BAIXA',
};

export function dataValida(iso) {
  if (typeof iso !== 'string') return false;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return false;
  const ano = Number(m[1]);
  const mes = Number(m[2]);
  const dia = Number(m[3]);
  if (ano < 2000 || ano > 2100 || mes < 1 || mes > 12 || dia < 1 || dia > 31) return false;
  const d = new Date(Date.UTC(ano, mes - 1, dia));
  return d.getUTCFullYear() === ano && d.getUTCMonth() === mes - 1 && d.getUTCDate() === dia;
}

export function diasEntre(deISO, ateISO) {
  if (!dataValida(deISO) || !dataValida(ateISO)) return null;
  const de = Date.parse(`${deISO}T00:00:00Z`);
  const ate = Date.parse(`${ateISO}T00:00:00Z`);
  return Math.round((ate - de) / 86400000);
}

export function somarDias(iso, dias) {
  if (!dataValida(iso) || !Number.isInteger(dias)) return null;
  const d = new Date(Date.parse(`${iso}T00:00:00Z`) + dias * 86400000);
  return d.toISOString().slice(0, 10);
}

export function formatarData(iso) {
  if (!dataValida(iso)) return '';
  return iso.split('-').reverse().join('/');
}

function naVirada(vencimento) {
  return vencimento === DATAS.semAtendimento || vencimento === DATAS.primeiroDiaAno;
}

// Data segura para pagar sem depender de atendimento em 31/12.
// limiteMin é a data recomendada; limiteMax é o teto declarado
// quando a regra da fonte cobre o caso. Sem cobertura, os dois
// coincidem na data conservadora e o emissor confirma.
export function prazoAplicavel(entrada) {
  const vencimento = entrada.vencimento;
  if (naVirada(vencimento) && entrada.tipoConta === 'consumo') {
    return {
      tipo: 'consumo-virada',
      diasMin: diasEntre(vencimento, DATAS.diaUtilSeguinte),
      diasMax: diasEntre(vencimento, DATAS.diaUtilSeguinte),
      limiteMin: DATAS.diaUtilSeguinte,
      limiteMax: DATAS.diaUtilSeguinte,
      rotulo: 'conta de consumo vencendo em 31/12 ou 01/01 pode pagar no dia útil seguinte, 04/01/2027, sem juros',
    };
  }
  if (naVirada(vencimento) && entrada.tipoConta === 'tributo') {
    return {
      tipo: 'tributo-antecipar',
      diasMin: diasEntre(vencimento, DATAS.ultimoDiaUtil),
      diasMax: diasEntre(vencimento, DATAS.ultimoDiaUtil),
      limiteMin: DATAS.ultimoDiaUtil,
      limiteMax: DATAS.ultimoDiaUtil,
      rotulo: 'tributo não segue a folga do consumo: antecipe para 30/12/2026, último dia útil bancário',
    };
  }
  if (naVirada(vencimento)) {
    return {
      tipo: 'conferir-emissor',
      diasMin: diasEntre(vencimento, DATAS.ultimoDiaUtil),
      diasMax: diasEntre(vencimento, DATAS.ultimoDiaUtil),
      limiteMin: DATAS.ultimoDiaUtil,
      limiteMax: DATAS.ultimoDiaUtil,
      rotulo: 'a fonte não declara folga para este tipo: data conservadora em 30/12/2026 e confirmação com o emissor',
    };
  }
  return {
    tipo: 'vencimento-normal',
    diasMin: 0,
    diasMax: 0,
    limiteMin: vencimento,
    limiteMax: vencimento,
    rotulo: 'fora da virada declarada: vale o vencimento impresso, sem extrapolar regra de outro período',
  };
}

export function validarEntrada(entrada) {
  const erros = [];
  if (!entrada || typeof entrada !== 'object') return ['Preencha a conferência para ver o resultado.'];
  if (!OPCOES.tipoConta.includes(entrada.tipoConta)) erros.push('Conte o tipo da conta: consumo, tributo, boleto comum ou outro.');
  if (!dataValida(entrada.vencimento)) erros.push('Informe o vencimento impresso em data válida, por exemplo 31/12/2026.');
  if (!OPCOES.canal.includes(entrada.canal)) erros.push('Conte onde pretende pagar: aplicativo, agência, caixa eletrônico, correspondente ou ainda não sabe.');
  if (!OPCOES.codigo.includes(entrada.codigo)) erros.push('Conte se você tem o código de barras ou a linha digitável.');
  if (!OPCOES.debito.includes(entrada.debito)) erros.push('Conte se a conta está em débito automático.');
  if (!OPCOES.situacao.includes(entrada.situacao)) erros.push('Conte a situação: ainda não pagou, não conseguiu, cobraram juros ou já pagou.');
  if (typeof entrada.conta !== 'string' || entrada.conta.length > 60) erros.push('O nome da conta deve ter até 60 caracteres.');
  if (typeof entrada.emissor !== 'string' || entrada.emissor.length > 60) erros.push('O nome do emissor deve ter até 60 caracteres.');
  return erros;
}

function sinal(id, nivel, titulo, detalhe, regra) {
  return { id, nivel, titulo, detalhe, fonte: regra.fonte, dataFonte: regra.dataFonte };
}

export function avaliar(entrada, hojeISO = '2026-12-30') {
  const erros = validarEntrada(entrada);
  if (erros.length) return { ok: false, erros };
  if (!dataValida(hojeISO)) return { ok: false, erros: ['Data de referência inválida. Recarregue a página e tente de novo.'] };

  const prazo = prazoAplicavel(entrada);
  const decorridos = diasEntre(entrada.vencimento, hojeISO);
  const restantesMin = diasEntre(hojeISO, prazo.limiteMin);
  const restantesMax = diasEntre(hojeISO, prazo.limiteMax);
  const sinais = [];

  if (prazo.tipo === 'consumo-virada') {
    sinais.push(sinal('regra', 'ok', 'Conta de consumo tem folga declarada na virada',
      'Vencendo em 31/12/2026 ou 01/01/2027, a conta de consumo pode ser paga no dia útil seguinte, 04/01/2027, sem juros. Se puder pagar antes, melhor ainda: folga é rede de segurança, não convite para atrasar.', REGRAS.consumo));
  } else if (prazo.tipo === 'tributo-antecipar') {
    sinais.push(sinal('regra', 'impeditivo', 'Tributo não segue a folga do consumo',
      'A mesma folga não vale para tributo. Com vencimento em 31/12/2026 ou 01/01/2027 e sem atendimento nem compensação em 31/12, a data segura é antecipar para 30/12/2026.', REGRAS.tributo));
  } else if (prazo.tipo === 'conferir-emissor') {
    sinais.push(sinal('regra', 'atencao', 'Folga declarada é só para conta de consumo',
      'Para boleto comum e outros compromissos, a fonte não publica a mesma folga. Não presuma: confirme com o emissor por escrito ou use a data conservadora de 30/12/2026.', REGRAS.conferir));
  } else {
    sinais.push(sinal('regra', 'atencao', 'Vencimento fora da virada declarada',
      'A regra conferida cobre o último dia útil bancário de 2026 e os vencimentos de 31/12/2026 e 01/01/2027. Fora desse recorte, vale o vencimento impresso e a orientação do emissor, sem extrapolar calendário.', REGRAS.ultimoDia));
  }

  sinais.push(sinal('calendario', 'atencao', '30/12 é o último dia útil bancário; 31/12 não tem atendimento',
    'Quem depende de agência, compensação ou confirmação do banco precisa resolver até 30/12/2026. Em 31/12/2026 não há atendimento nem compensação, segundo a fonte.', REGRAS.semAtendimento));

  if (entrada.situacao === 'ja-pagou') {
    sinais.push(sinal('prazo', 'ok', 'Pagamento já feito: confira a baixa',
      'Guarde o comprovante com data, valor e código de barras. Depois da virada, confira se a conta baixou e se nenhum juros foi lançado sobre um pagamento feito na data segura.', REGRAS.prova));
  } else if (restantesMax < 0) {
    sinais.push(sinal('prazo', 'grave', `A data segura era ${formatarData(prazo.limiteMax)} e já passou`,
      'Pague o quanto antes pelo canal disponível, guarde protocolo e comprovante e, se cobrarem juros contrários à regra declarada para consumo, conteste com a prova na mão.', REGRAS.escalada));
  } else if (restantesMin === 0) {
    sinais.push(sinal('prazo', 'atencao', `Hoje é a data segura: ${formatarData(prazo.limiteMin)}`,
      'Resolva hoje, sem deixar para o fim do dia. Confira valor, vencimento e código antes de confirmar e guarde o comprovante na hora.', REGRAS.prova));
  } else {
    sinais.push(sinal('prazo', 'ok', `Data segura em ${formatarData(prazo.limiteMin)} (faltam ${restantesMin} dia(s))`,
      `Vencimento impresso em ${formatarData(entrada.vencimento)}. Programe o pagamento para a data segura e crie um lembrete: a virada mistura feriado, viagem e banco fechado.`, REGRAS.prova));
  }

  if (entrada.codigo === 'sim') {
    sinais.push(sinal('codigo', 'ok', 'Código de barras na mão',
      'Confira se o código corresponde a esta conta, a este vencimento e a este valor antes de confirmar. Código de outra fatura paga a conta errada com comprovante bonito.', REGRAS.prova));
  } else if (entrada.codigo === 'nao') {
    sinais.push(sinal('codigo', 'atencao', 'Sem código de barras, peça a segunda via antes da virada',
      'Peça a segunda via ao emissor ainda em dia útil. Sem código, agência e aplicativo não têm o que pagar, e 31/12 não resolve pendência.', REGRAS.prova));
  } else {
    sinais.push(sinal('codigo', 'atencao', 'Localize o código de barras agora',
      'Procure na fatura, no e-mail do emissor e no aplicativo oficial. Não pague por código recebido de desconhecido em mensagem: confira sempre no canal oficial do emissor.', REGRAS.prova));
  }

  if (entrada.debito === 'sim') {
    sinais.push(sinal('debito', 'atencao', 'Débito automático precisa de saldo e confirmação',
      'Deixe saldo suficiente antes da virada e confira depois se o débito aconteceu. Débito automático sem saldo vira atraso com juros, mesmo com a conta cadastrada.', REGRAS.prova));
  } else if (entrada.debito === 'nao-sei') {
    sinais.push(sinal('debito', 'atencao', 'Confira se está em débito automático',
      'Olhe o extrato dos meses anteriores ou o cadastro no banco. Pagar duas vezes e não pagar nenhuma nascem da mesma dúvida.', REGRAS.prova));
  } else {
    sinais.push(sinal('debito', 'ok', 'Pagamento manual, sob seu controle',
      'Como não há débito automático, o lembrete da data segura é o que protege. Guarde o comprovante assim que pagar.', REGRAS.prova));
  }

  if (entrada.canal === 'agencia') {
    sinais.push(sinal('canal', 'atencao', 'Agência só até o último dia útil',
      'Atendimento em agência depende do dia útil bancário: resolva até 30/12/2026. Em 31/12/2026 não há atendimento, segundo a fonte.', REGRAS.semAtendimento));
  } else if (entrada.canal === 'nao-sei') {
    sinais.push(sinal('canal', 'atencao', 'Escolha o canal antes da virada',
      'Defina onde vai pagar e teste o acesso ainda em dia útil. Canal descoberto na véspera, sem senha ou sem código, é o atraso clássico da virada.', REGRAS.prova));
  } else {
    sinais.push(sinal('canal', 'ok', 'Canal definido: confira valor e código antes de confirmar',
      'Em qualquer canal, a conferência é a mesma: emissor, vencimento, valor e código de barras. Comprovante guardado fecha o ciclo.', REGRAS.prova));
  }

  if (entrada.comprovanteGuardado === true) {
    sinais.push(sinal('comprovante', 'ok', 'Comprovante ou fatura guardados',
      'Prova guardada é o que separa contestação rápida de discussão longa sobre juros na virada.', REGRAS.prova));
  }
  if (entrada.lembreteCriado === true) {
    sinais.push(sinal('lembrete', 'ok', 'Lembrete criado para a data segura',
      'Lembrete na data segura, não no vencimento impresso, é o detalhe que evita o erro que esta página existe para prevenir.', REGRAS.prova));
  }

  if (entrada.situacao === 'cobrou-juros') {
    sinais.push(sinal('situacao', prazo.tipo === 'consumo-virada' ? 'grave' : 'atencao',
      prazo.tipo === 'consumo-virada' ? 'Juros em consumo na virada contrariam a regra declarada' : 'Juros cobrados: conteste com a regra do seu tipo de conta',
      'Junte fatura, vencimento, comprovante com a data do pagamento e o lançamento dos juros. Conteste primeiro com o emissor, com protocolo, citando a regra e a fonte.', REGRAS.escalada));
  } else if (entrada.situacao === 'nao-conseguiu') {
    sinais.push(sinal('situacao', 'atencao', 'Tentativa frustrada também é prova',
      'Guarde print, protocolo ou anotação de data, horário e canal da tentativa. Tente outro canal ainda na data segura e registre tudo.', REGRAS.escalada));
  } else if (entrada.situacao === 'ainda-nao') {
    sinais.push(sinal('situacao', 'ok', 'Ainda dá para programar com calma',
      'Use a data segura calculada, confira o código e deixe o comprovante guardado no mesmo lugar da fatura.', REGRAS.prova));
  }

  let veredito;
  if (entrada.situacao === 'ja-pagou') veredito = 'ja-pagou';
  else if (restantesMax < 0) veredito = 'data-segura-passou';
  else if (prazo.tipo === 'consumo-virada') veredito = 'dia-util-seguinte';
  else if (prazo.tipo === 'conferir-emissor') veredito = 'confira-emissor';
  else veredito = 'pague-ate-30';

  const listaConferencia = [
    entrada.codigo === 'sim' ? 'Código de barras ou linha digitável conferidos contra a fatura' : 'Segunda via com código de barras pedida ao emissor em dia útil',
    `Valor e vencimento impresso conferidos: ${formatarData(entrada.vencimento)}`,
    `Data segura anotada: ${formatarData(prazo.limiteMin)}`,
    entrada.debito === 'sim' ? 'Saldo suficiente para o débito automático antes da virada' : 'Lembrete criado para a data segura, não para o vencimento impresso',
    'Comprovante guardado com data, valor e código de barras',
    'Protocolo de qualquer atendimento ou contestação anotado',
  ];

  const roteiro = [
    'Confira tipo da conta, vencimento impresso, valor e código de barras na fatura oficial do emissor.',
    `Programe o pagamento para ${formatarData(prazo.limiteMin)}, a data segura calculada para o seu caso.`,
    'Antes de confirmar, releia emissor, vencimento e valor na tela ou no caixa: código trocado paga a conta errada.',
    'Guarde o comprovante e confira a baixa depois da virada, olhando se nenhum juros indevido foi lançado.',
    'Se cobrarem juros contrários à regra declarada, conteste com o emissor com protocolo e, sem solução, registre no Procon e em consumidor.gov.br.',
  ];

  const alertas = [
    'Esta página é educativa, não é banco, não paga conta e nunca pede senha, CPF ou cartão. Quem confirma o caso é o emissor e o seu banco.',
    'A regra conferida vale para a virada de 2026 para 2027. Outro ano, outro calendário: reconfira a fonte antes de reutilizar a data.',
    'Não pague por código de barras recebido de desconhecido. Segunda via só no canal oficial do emissor.',
    'Folga para consumo não é atraso programado: pagar antes da virada continua sendo o caminho mais tranquilo.',
  ];

  const blocoEscalada = (entrada.situacao === 'cobrou-juros' || entrada.situacao === 'nao-conseguiu')
    ? [
      { titulo: 'Junte a prova completa', detalhe: 'Fatura com vencimento, código de barras, comprovante ou tentativa com data e horário, e o lançamento dos juros, se houver.', fonte: REGRAS.prova.fonte, dataFonte: REGRAS.prova.dataFonte },
      { titulo: 'Conteste com o emissor, com protocolo', detalhe: 'Cite a regra do seu tipo de conta, a fonte e a data do pagamento. Peça a retirada dos juros e a confirmação por escrito.', fonte: REGRAS.escalada.fonte, dataFonte: REGRAS.escalada.dataFonte },
      { titulo: 'Sem solução, Procon e consumidor.gov.br', detalhe: 'Registre com protocolo do emissor, fatura, comprovante e a resposta recebida. Guarde tudo até a baixa definitiva.', fonte: REGRAS.escalada.fonte, dataFonte: REGRAS.escalada.dataFonte },
    ]
    : null;

  const contaTexto = entrada.conta || 'minha conta';
  const emissorTexto = entrada.emissor ? `, do emissor ${entrada.emissor}` : '';
  const textoPronto = [
    `Olá, tudo bem? Preciso confirmar a data segura de pagamento de ${contaTexto}${emissorTexto}, com vencimento impresso em ${formatarData(entrada.vencimento)}.`,
    prazo.tipo === 'consumo-virada'
      ? 'Pela regra divulgada pela Febraban em dezembro/2026, conta de consumo vencendo em 31/12/2026 ou 01/01/2027 pode ser paga no dia útil seguinte sem juros. Podem confirmar por escrito que o pagamento em 04/01/2027 não terá juros nem multa?'
      : prazo.tipo === 'tributo-antecipar'
        ? 'Entendi que tributo não segue a folga da conta de consumo e que 30/12/2026 é o último dia útil bancário. Podem confirmar a data limite e o código correto para pagamento antecipado?'
        : 'Podem confirmar por escrito qual é a data limite de pagamento sem juros ou multa na virada do ano para esta conta?',
    'Podem me passar o número de protocolo deste atendimento, por favor? Obrigado.',
  ].join(' ');

  return {
    ok: true,
    veredito,
    rotulo: ROTULOS_VEREDITO[veredito],
    sinais,
    cumpridos: sinais.filter((s) => s.nivel === 'ok').length,
    atencoes: sinais.filter((s) => s.nivel === 'atencao').length,
    impeditivos: sinais.filter((s) => s.nivel === 'impeditivo').length,
    graves: sinais.filter((s) => s.nivel === 'grave').length,
    prazo: {
      tipo: prazo.tipo,
      rotulo: prazo.rotulo,
      diasMin: prazo.diasMin,
      diasMax: prazo.diasMax,
      limiteMin: prazo.limiteMin,
      limiteMax: prazo.limiteMax,
      decorridos,
      restantesMin,
      restantesMax,
      vencido: restantesMax < 0,
    },
    listaConferencia,
    roteiro,
    alertas,
    blocoEscalada,
    textoPronto,
  };
}
