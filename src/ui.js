// ui.js - construção do DOM do resultado e dos salvos.
// Só createElement + textContent: nenhum innerHTML, nenhum dado do
// usuário vira marcação. Payload em nome de conta é texto.

import { formatarData } from './lib/regras.js';

const CLASSE_VEREDITO = {
  'pague-ate-30': 'folha-antecipar',
  'dia-util-seguinte': 'folha-folga',
  'confira-emissor': 'folha-confira',
  'data-segura-passou': 'folha-vencida',
  'ja-pagou': 'folha-paga',
};

const ROTULO_NIVEL = {
  grave: 'Escale',
  impeditivo: 'Não cobre',
  atencao: 'Confira',
  ok: 'A seu favor',
};

function el(doc, tag, classe, texto) {
  const node = doc.createElement(tag);
  if (classe) node.className = classe;
  if (texto != null) node.textContent = texto;
  return node;
}

function fonteTexto(item) {
  return `${item.fonte} · conferido em ${formatarData(item.dataFonte)}`;
}

function detalheVeredito(entrada, resultado) {
  if (resultado.veredito === 'dia-util-seguinte') {
    return `Conta de consumo vencendo em ${formatarData(entrada.vencimento)} pode ser paga em ${formatarData(resultado.prazo.limiteMin)}, o dia útil seguinte, sem juros. Pagar antes continua mais tranquilo.`;
  }
  if (resultado.veredito === 'confira-emissor') {
    return 'A folga declarada cobre conta de consumo, não este tipo. Confirme com o emissor por escrito ou use a data conservadora de 30/12/2026.';
  }
  if (resultado.veredito === 'data-segura-passou') {
    return `A data segura era ${formatarData(resultado.prazo.limiteMax)}. Pague agora pelo canal disponível, guarde protocolo e comprovante e conteste juros contrários à regra do seu tipo de conta.`;
  }
  if (resultado.veredito === 'ja-pagou') {
    return 'Pagamento feito. Guarde o comprovante, confira a baixa depois da virada e olhe se nenhum juros indevido foi lançado.';
  }
  return `A data segura é ${formatarData(resultado.prazo.limiteMin)}: 30/12/2026 é o último dia útil bancário e 31/12/2026 não tem atendimento nem compensação.`;
}

export function montarResultado(doc, entrada, resultado, callbacks = {}) {
  const raiz = el(doc, 'div', 'resultado');
  raiz.dataset.estado = 'sucesso';

  const folha = el(doc, 'div', `veredito-cartao folha-virada ${CLASSE_VEREDITO[resultado.veredito]}`);
  folha.append(el(doc, 'p', 'folha-kicker', 'Conferência local · nenhum dado saiu do aparelho'));
  folha.append(el(doc, 'h3', 'veredito-titulo', resultado.rotulo));
  folha.append(el(doc, 'p', 'veredito-detalhe', detalheVeredito(entrada, resultado)));

  const trilhoDatas = el(doc, 'div', 'trilho-datas');
  trilhoDatas.setAttribute('role', 'img');
  trilhoDatas.setAttribute('aria-label',
    `Vencimento impresso em ${formatarData(entrada.vencimento)}, data segura em ${formatarData(resultado.prazo.limiteMin)}, ${resultado.prazo.restantesMin} dia(s) até a data segura`);
  const marcos = el(doc, 'div', 'marcos-datas');
  marcos.setAttribute('aria-hidden', 'true');
  marcos.append(
    el(doc, 'span', null, `vence ${formatarData(entrada.vencimento)}`),
    el(doc, 'strong', null, `data segura ${formatarData(resultado.prazo.limiteMin)}`),
  );
  trilhoDatas.append(marcos);
  trilhoDatas.append(el(doc, 'p', 'regra-data', resultado.prazo.rotulo));
  folha.append(trilhoDatas);
  raiz.append(folha);

  raiz.append(el(doc, 'h3', 'subtitulo', 'Regra por regra'));
  const lista = el(doc, 'ul', 'sinais');
  for (const s of resultado.sinais) {
    const item = el(doc, 'li', `sinal sinal-${s.nivel}`);
    const cabeca = el(doc, 'p', 'sinal-cabeca');
    cabeca.append(el(doc, 'span', `selo selo-${s.nivel}`, ROTULO_NIVEL[s.nivel]), el(doc, 'strong', null, s.titulo));
    item.append(cabeca, el(doc, 'p', null, s.detalhe), el(doc, 'p', 'fonte-regra', fonteTexto(s)));
    lista.append(item);
  }
  raiz.append(lista);

  raiz.append(el(doc, 'h3', 'subtitulo', 'Lista de conferência antes de pagar'));
  const conferencia = el(doc, 'ul', 'conferencia');
  for (const itemTexto of resultado.listaConferencia) conferencia.append(el(doc, 'li', null, itemTexto));
  raiz.append(conferencia);

  const caixaTexto = el(doc, 'div', 'texto-pronto');
  caixaTexto.append(el(doc, 'h3', 'subtitulo', 'Texto pronto para confirmar com o emissor'));
  caixaTexto.append(el(doc, 'p', 'texto-pronto-corpo', resultado.textoPronto));
  const btnTexto = el(doc, 'button', 'botao-secundario', 'Copiar texto pronto');
  btnTexto.type = 'button';
  btnTexto.addEventListener('click', () => callbacks.onCopiarTexto?.());
  caixaTexto.append(btnTexto);
  raiz.append(caixaTexto);

  if (resultado.blocoEscalada) {
    const caixa = el(doc, 'div', 'bloco-escalada');
    caixa.append(el(doc, 'h3', 'subtitulo', 'Cobraram juros ou não conseguiu: como contestar'));
    const passos = el(doc, 'ol', 'passos');
    for (const p of resultado.blocoEscalada) {
      const item = el(doc, 'li', 'passo');
      item.append(el(doc, 'strong', null, p.titulo), el(doc, 'p', null, p.detalhe), el(doc, 'p', 'fonte-regra', fonteTexto(p)));
      passos.append(item);
    }
    caixa.append(passos);
    raiz.append(caixa);
  }

  raiz.append(el(doc, 'h3', 'subtitulo', 'Roteiro, passo a passo'));
  const roteiro = el(doc, 'ol', 'roteiro');
  for (const passo of resultado.roteiro) roteiro.append(el(doc, 'li', null, passo));
  raiz.append(roteiro);

  const alertas = el(doc, 'div', 'alertas');
  alertas.append(el(doc, 'h3', 'subtitulo', 'Antes de pagar'));
  const listaAlertas = el(doc, 'ul', null);
  for (const alerta of resultado.alertas) listaAlertas.append(el(doc, 'li', null, alerta));
  alertas.append(listaAlertas);
  raiz.append(alertas);

  const acoes = el(doc, 'div', 'acoes-resultado');
  const btnSalvar = el(doc, 'button', 'botao-secundario', 'Salvar esta conferência');
  btnSalvar.type = 'button';
  btnSalvar.addEventListener('click', () => callbacks.onSalvar?.());
  const btnCopiar = el(doc, 'button', 'botao-secundario', 'Copiar resumo');
  btnCopiar.type = 'button';
  btnCopiar.addEventListener('click', () => callbacks.onCopiar?.());
  const btnImprimir = el(doc, 'button', 'botao-secundario', 'Imprimir / PDF');
  btnImprimir.type = 'button';
  btnImprimir.addEventListener('click', () => callbacks.onImprimir?.());
  acoes.append(btnSalvar, btnCopiar, btnImprimir);
  raiz.append(acoes);
  return raiz;
}

export function montarCarregando(doc, mensagem = 'Carregando…') {
  const caixa = el(doc, 'div', 'estado-carregando');
  caixa.dataset.estado = 'carregando';
  caixa.setAttribute('aria-busy', 'true');
  caixa.setAttribute('role', 'status');
  const barra = el(doc, 'div', 'skeleton skeleton-folha');
  barra.setAttribute('aria-hidden', 'true');
  caixa.append(barra, el(doc, 'p', null, mensagem));
  return caixa;
}

export function montarVazio(doc) {
  const caixa = el(doc, 'div', 'estado-vazio');
  caixa.dataset.estado = 'vazio';
  caixa.append(
    el(doc, 'p', null, 'Nenhuma conferência ainda. Conte o tipo da conta e o vencimento impresso, e o resultado aparece aqui: a data segura, a regra com fonte e o texto pronto para confirmar com o emissor.'),
  );
  return caixa;
}

export function montarErro(doc, mensagens) {
  const caixa = el(doc, 'div', 'estado-erro');
  caixa.dataset.estado = 'erro';
  caixa.setAttribute('role', 'alert');
  caixa.append(el(doc, 'p', null, 'Confira o preenchimento:'));
  const lista = el(doc, 'ul', null);
  for (const m of mensagens) lista.append(el(doc, 'li', null, m));
  caixa.append(lista);
  return caixa;
}

export function montarSalvos(doc, casos, callbacks = {}) {
  if (!casos.length) {
    const vazio = el(doc, 'p', 'estado-vazio', 'Nada salvo ainda. Faça uma conferência e toque em "Salvar esta conferência".');
    vazio.dataset.estado = 'vazio';
    return vazio;
  }
  const lista = el(doc, 'ul', 'salvos');
  for (const caso of casos) {
    const item = el(doc, 'li', 'salvo');
    const texto = el(doc, 'span', 'salvo-texto', caso.rotulo);
    const btnAbrir = el(doc, 'button', 'botao-secundario', 'Abrir');
    btnAbrir.type = 'button';
    btnAbrir.addEventListener('click', () => callbacks.onAbrir?.(caso));
    const btnApagar = el(doc, 'button', 'botao-secundario', 'Apagar');
    btnApagar.type = 'button';
    btnApagar.addEventListener('click', () => callbacks.onApagar?.(caso));
    item.append(texto, btnAbrir, btnApagar);
    lista.append(item);
  }
  return lista;
}
