import { describe, it, expect } from 'vitest';
import { avaliar, validarEntrada } from '../src/lib/regras.js';
import { montarRelatorio } from '../src/lib/relatorio.js';

const base = {
  tipoConta: 'consumo', vencimento: '2026-12-31', canal: 'aplicativo',
  codigo: 'sim', debito: 'nao', situacao: 'ainda-nao',
  conta: 'conta de luz', emissor: '', comprovanteGuardado: false, lembreteCriado: true,
};

describe('golden: consumo na virada', () => {
  const r = avaliar(base, '2026-12-30');
  it('sinais exatos', () => {
    expect(r.sinais.map((s) => [s.id, s.nivel])).toEqual([
      ['regra', 'ok'], ['calendario', 'atencao'], ['prazo', 'ok'],
      ['codigo', 'ok'], ['debito', 'ok'], ['canal', 'ok'],
      ['lembrete', 'ok'], ['situacao', 'ok'],
    ]);
  });
  it('lista de conferência exata', () => {
    expect(r.listaConferencia).toEqual([
      'Código de barras ou linha digitável conferidos contra a fatura',
      'Valor e vencimento impresso conferidos: 31/12/2026',
      'Data segura anotada: 04/01/2027',
      'Lembrete criado para a data segura, não para o vencimento impresso',
      'Comprovante guardado com data, valor e código de barras',
      'Protocolo de qualquer atendimento ou contestação anotado',
    ]);
  });
  it('texto pronto exato', () => {
    expect(r.textoPronto).toBe(
      'Olá, tudo bem? Preciso confirmar a data segura de pagamento de conta de luz, com vencimento impresso em 31/12/2026. '
      + 'Pela regra divulgada pela Febraban em dezembro/2026, conta de consumo vencendo em 31/12/2026 ou 01/01/2027 pode ser paga no dia útil seguinte sem juros. Podem confirmar por escrito que o pagamento em 04/01/2027 não terá juros nem multa? '
      + 'Podem me passar o número de protocolo deste atendimento, por favor? Obrigado.');
  });
  it('roteiro exato', () => {
    expect(r.roteiro).toEqual([
      'Confira tipo da conta, vencimento impresso, valor e código de barras na fatura oficial do emissor.',
      'Programe o pagamento para 04/01/2027, a data segura calculada para o seu caso.',
      'Antes de confirmar, releia emissor, vencimento e valor na tela ou no caixa: código trocado paga a conta errada.',
      'Guarde o comprovante e confira a baixa depois da virada, olhando se nenhum juros indevido foi lançado.',
      'Se cobrarem juros contrários à regra declarada, conteste com o emissor com protocolo e, sem solução, registre no Procon e em consumidor.gov.br.',
    ]);
  });
});

describe('golden: outros vereditos', () => {
  it('tributo antecipa', () => {
    const r = avaliar({ ...base, tipoConta: 'tributo', conta: 'IPTU', emissor: 'Prefeitura Exemplo' }, '2026-12-28');
    expect(r.veredito).toBe('pague-ate-30');
    expect(r.textoPronto).toContain('do emissor Prefeitura Exemplo');
    expect(r.textoPronto).toContain('tributo não segue a folga');
  });
  it('boleto confere emissor', () => {
    const r = avaliar({ ...base, tipoConta: 'boleto', conta: '', emissor: '' }, '2026-12-28');
    expect(r.veredito).toBe('confira-emissor');
    expect(r.textoPronto).toContain('de minha conta');
    expect(r.textoPronto).toContain('qual é a data limite');
  });
  it('juros com escalada', () => {
    const r = avaliar({ ...base, situacao: 'cobrou-juros' }, '2027-01-04');
    expect(r.blocoEscalada.map((p) => p.titulo)).toEqual([
      'Junte a prova completa', 'Conteste com o emissor, com protocolo', 'Sem solução, Procon e consumidor.gov.br',
    ]);
  });
  it('erros de validação exatos', () => {
    expect(validarEntrada({})).toEqual([
      'Conte o tipo da conta: consumo, tributo, boleto comum ou outro.',
      'Informe o vencimento impresso em data válida, por exemplo 31/12/2026.',
      'Conte onde pretende pagar: aplicativo, agência, caixa eletrônico, correspondente ou ainda não sabe.',
      'Conte se você tem o código de barras ou a linha digitável.',
      'Conte se a conta está em débito automático.',
      'Conte a situação: ainda não pagou, não conseguiu, cobraram juros ou já pagou.',
      'O nome da conta deve ter até 60 caracteres.',
      'O nome do emissor deve ter até 60 caracteres.',
    ]);
  });
});

describe('golden: relatório', () => {
  it('cabeçalho e linhas do caso', () => {
    const texto = montarRelatorio(base, avaliar(base, '2026-12-30'));
    const linhas = texto.split('\n');
    expect(linhas[0]).toBe('ÚLTIMO DIA ÚTIL 30 - resumo da conferência');
    expect(linhas).toContain('Veredito: CONSUMO NA VIRADA: PODE PAGAR NO DIA ÚTIL SEGUINTE SEM JUROS');
    expect(linhas).toContain('Vencimento impresso: 31/12/2026');
    expect(texto).toContain('Febraban, dezembro/2026');
    expect(texto).toContain('nunca pede senha, CPF ou cartão');
  });
  it('relatório de resultado inválido é vazio', () => {
    expect(montarRelatorio(base, avaliar({ ...base, tipoConta: 'x' }, '2026-12-30'))).toBe('');
  });
  it('relatório com escalada e emissor nomeado', () => {
    const e = { ...base, emissor: 'Concessionária Exemplo', situacao: 'nao-conseguiu' };
    const texto = montarRelatorio(e, avaliar(e, '2026-12-30'));
    expect(texto).toContain('Emissor: Concessionária Exemplo');
    expect(texto).toContain('Se cobraram juros ou não conseguiu pagar:');
  });
});
