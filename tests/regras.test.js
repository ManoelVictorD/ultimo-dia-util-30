import { describe, it, expect } from 'vitest';
import { avaliar, validarEntrada, prazoAplicavel, diasEntre, somarDias, dataValida, formatarData, ROTULOS_VEREDITO } from '../src/lib/regras.js';
import { DATAS } from '../src/lib/dados.js';

const base = {
  tipoConta: 'consumo', vencimento: '2026-12-31', canal: 'aplicativo',
  codigo: 'sim', debito: 'nao', situacao: 'ainda-nao',
  conta: 'conta de luz', emissor: '', comprovanteGuardado: false, lembreteCriado: true,
};

describe('datas e recorte declarados', () => {
  it('datas da virada travadas', () => {
    expect(DATAS).toEqual({
      ultimoDiaUtil: '2026-12-30', semAtendimento: '2026-12-31',
      primeiroDiaAno: '2027-01-01', diaUtilSeguinte: '2027-01-04',
    });
  });
  it('diasEntre conta calendário sem fuso', () => {
    expect(diasEntre('2026-12-30', '2027-01-04')).toBe(5);
    expect(diasEntre('2027-01-04', '2026-12-30')).toBe(-5);
    expect(diasEntre('2026-12-30', '')).toBeNull();
    expect(diasEntre('lixo', '2026-12-30')).toBeNull();
  });
  it('somarDias atravessa mês e ano', () => {
    expect(somarDias('2026-12-30', 5)).toBe('2027-01-04');
    expect(somarDias('2026-12-31', -1)).toBe('2026-12-30');
    expect(somarDias('2026-12-31', 0)).toBe('2026-12-31');
    expect(somarDias('2026-12-31', 1.5)).toBeNull();
    expect(somarDias('lixo', 1)).toBeNull();
  });
  it('dataValida rejeita dia inexistente e ano absurdo', () => {
    expect(dataValida('2026-12-31')).toBe(true);
    expect(dataValida('2027-02-29')).toBe(false);
    expect(dataValida('2028-02-29')).toBe(true);
    expect(dataValida('1999-12-31')).toBe(false);
    expect(dataValida('2101-01-01')).toBe(false);
    expect(dataValida('2026-13-01')).toBe(false);
    expect(dataValida('2026-00-10')).toBe(false);
    expect(dataValida('2026-12-32')).toBe(false);
    expect(dataValida('31/12/2026')).toBe(false);
    expect(dataValida(null)).toBe(false);
    expect(dataValida(20261231)).toBe(false);
  });
  it('formatarData em pt-BR e vazio para inválida', () => {
    expect(formatarData('2027-01-04')).toBe('04/01/2027');
    expect(formatarData('lixo')).toBe('');
  });
});

describe('prazoAplicavel', () => {
  it('consumo em 31/12 e 01/01: dia útil seguinte', () => {
    for (const vencimento of ['2026-12-31', '2027-01-01']) {
      const p = prazoAplicavel({ ...base, vencimento });
      expect(p.tipo).toBe('consumo-virada');
      expect(p.limiteMin).toBe('2027-01-04');
      expect(p.limiteMax).toBe('2027-01-04');
    }
    expect(prazoAplicavel(base).diasMin).toBe(4);
    expect(prazoAplicavel({ ...base, vencimento: '2027-01-01' }).diasMin).toBe(3);
  });
  it('tributo na virada: antecipar para 30/12', () => {
    const p = prazoAplicavel({ ...base, tipoConta: 'tributo' });
    expect(p.tipo).toBe('tributo-antecipar');
    expect(p.limiteMin).toBe('2026-12-30');
    expect(p.diasMin).toBe(-1);
  });
  it('boleto e outro na virada: conferir emissor, data conservadora', () => {
    for (const tipoConta of ['boleto', 'outro']) {
      const p = prazoAplicavel({ ...base, tipoConta });
      expect(p.tipo).toBe('conferir-emissor');
      expect(p.limiteMin).toBe('2026-12-30');
    }
  });
  it('fora da virada: vale o vencimento impresso', () => {
    const p = prazoAplicavel({ ...base, vencimento: '2027-01-10' });
    expect(p).toMatchObject({ tipo: 'vencimento-normal', limiteMin: '2027-01-10', diasMin: 0 });
  });
});

describe('validarEntrada', () => {
  it('entrada válida não tem erro', () => {
    expect(validarEntrada(base)).toEqual([]);
  });
  it('ausente ou não objeto', () => {
    expect(validarEntrada(null)).toHaveLength(1);
    expect(validarEntrada('x')).toHaveLength(1);
    expect(validarEntrada(undefined)).toHaveLength(1);
  });
  it('cada campo inválido gera seu erro legível', () => {
    const erros = validarEntrada({ tipoConta: 'x', vencimento: 'lixo', canal: 'x', codigo: 'x', debito: 'x', situacao: 'x', conta: 1, emissor: null });
    expect(erros).toHaveLength(8);
    expect(erros.join(' ')).toContain('tipo da conta');
    expect(erros.join(' ')).toContain('vencimento impresso');
  });
  it('conta e emissor até 60 caracteres', () => {
    expect(validarEntrada({ ...base, conta: 'x'.repeat(60), emissor: 'y'.repeat(60) })).toEqual([]);
    expect(validarEntrada({ ...base, conta: 'x'.repeat(61) })).toHaveLength(1);
    expect(validarEntrada({ ...base, emissor: 'y'.repeat(61) })).toHaveLength(1);
  });
  it('avaliar com erro devolve ok falso sem veredito', () => {
    const r = avaliar({ ...base, tipoConta: 'x' }, '2026-12-30');
    expect(r.ok).toBe(false);
    expect(r.veredito).toBeUndefined();
  });
  it('hoje inválido vira erro legível', () => {
    expect(avaliar(base, 'lixo')).toEqual({ ok: false, erros: ['Data de referência inválida. Recarregue a página e tente de novo.'] });
  });
});

describe('avaliar: consumo na virada', () => {
  it('exemplo: veredito, data segura e sinais', () => {
    const r = avaliar(base, '2026-12-30');
    expect(r.ok).toBe(true);
    expect(r.veredito).toBe('dia-util-seguinte');
    expect(r.rotulo).toBe(ROTULOS_VEREDITO['dia-util-seguinte']);
    expect(r.prazo.limiteMin).toBe('2027-01-04');
    expect(r.prazo.restantesMin).toBe(5);
    expect(r.prazo.decorridos).toBe(-1);
    expect(r.sinais.map((s) => s.id)).toEqual(['regra', 'calendario', 'prazo', 'codigo', 'debito', 'canal', 'lembrete', 'situacao']);
    expect(r.blocoEscalada).toBeNull();
  });
  it('hoje padrão é 30/12/2026', () => {
    expect(avaliar(base).prazo.restantesMin).toBe(5);
  });
  it('todo sinal carrega fonte e data', () => {
    for (const s of avaliar(base, '2026-12-30').sinais) {
      expect(s.fonte.length).toBeGreaterThan(10);
      expect(s.dataFonte).toMatch(/^2026-12-(28|31)$/);
    }
  });
  it('na data segura avisa urgência e segue dentro', () => {
    const r = avaliar(base, '2027-01-04');
    expect(r.veredito).toBe('dia-util-seguinte');
    expect(r.sinais.find((s) => s.id === 'prazo').titulo).toContain('Hoje é a data segura');
  });
  it('um dia depois a data segura passou', () => {
    const r = avaliar(base, '2027-01-05');
    expect(r.veredito).toBe('data-segura-passou');
    expect(r.prazo.vencido).toBe(true);
    expect(r.sinais.find((s) => s.id === 'prazo').nivel).toBe('grave');
  });
});

describe('avaliar: tributo, boleto e fora da virada', () => {
  it('tributo antecipa e regra é impeditiva', () => {
    const r = avaliar({ ...base, tipoConta: 'tributo', vencimento: '2027-01-01' }, '2026-12-28');
    expect(r.veredito).toBe('pague-ate-30');
    expect(r.sinais[0].nivel).toBe('impeditivo');
    expect(r.textoPronto).toContain('tributo não segue');
  });
  it('boleto confere emissor', () => {
    const r = avaliar({ ...base, tipoConta: 'boleto' }, '2026-12-28');
    expect(r.veredito).toBe('confira-emissor');
    expect(r.sinais[0].nivel).toBe('atencao');
  });
  it('outro também confere emissor', () => {
    expect(avaliar({ ...base, tipoConta: 'outro' }, '2026-12-28').veredito).toBe('confira-emissor');
  });
  it('fora da virada paga até o vencimento impresso', () => {
    const r = avaliar({ ...base, vencimento: '2027-01-10' }, '2026-12-30');
    expect(r.veredito).toBe('pague-ate-30');
    expect(r.prazo.limiteMin).toBe('2027-01-10');
    expect(r.sinais[0].id).toBe('regra');
  });
  it('já pagou manda sobre data vencida', () => {
    const r = avaliar({ ...base, situacao: 'ja-pagou' }, '2027-01-20');
    expect(r.veredito).toBe('ja-pagou');
    expect(r.sinais.find((s) => s.id === 'prazo').titulo).toContain('confira a baixa');
  });
});

describe('avaliar: código, débito, canal e situação', () => {
  it('sem código e débito incerto viram atenção', () => {
    const r = avaliar({ ...base, codigo: 'nao', debito: 'nao-sei' }, '2026-12-30');
    expect(r.sinais.find((s) => s.id === 'codigo').nivel).toBe('atencao');
    expect(r.sinais.find((s) => s.id === 'debito').nivel).toBe('atencao');
  });
  it('código incerto, débito automático e agência', () => {
    const r = avaliar({ ...base, codigo: 'nao-sei', debito: 'sim', canal: 'agencia' }, '2026-12-30');
    expect(r.sinais.find((s) => s.id === 'codigo').titulo).toContain('Localize');
    expect(r.sinais.find((s) => s.id === 'debito').titulo).toContain('saldo');
    expect(r.sinais.find((s) => s.id === 'canal').nivel).toBe('atencao');
    expect(r.listaConferencia.join(' ')).toContain('Saldo suficiente');
  });
  it('canal indefinido e comprovante guardado', () => {
    const r = avaliar({ ...base, canal: 'nao-sei', comprovanteGuardado: true, lembreteCriado: false }, '2026-12-30');
    expect(r.sinais.map((s) => s.id)).toContain('comprovante');
    expect(r.sinais.map((s) => s.id)).not.toContain('lembrete');
    expect(r.sinais.find((s) => s.id === 'canal').titulo).toContain('Escolha o canal');
  });
  it('checkbox só vale com true booleano', () => {
    const r = avaliar({ ...base, comprovanteGuardado: 'sim', lembreteCriado: 1 }, '2026-12-30');
    expect(r.sinais.map((s) => s.id)).not.toContain('comprovante');
    expect(r.sinais.map((s) => s.id)).not.toContain('lembrete');
  });
  it('juros em consumo é grave e abre escalada', () => {
    const r = avaliar({ ...base, situacao: 'cobrou-juros' }, '2027-01-04');
    expect(r.sinais.find((s) => s.id === 'situacao').nivel).toBe('grave');
    expect(r.blocoEscalada).toHaveLength(3);
  });
  it('juros fora de consumo é atenção, com escalada mesmo assim', () => {
    const r = avaliar({ ...base, tipoConta: 'boleto', situacao: 'cobrou-juros' }, '2026-12-28');
    expect(r.sinais.find((s) => s.id === 'situacao').nivel).toBe('atencao');
    expect(r.blocoEscalada).toHaveLength(3);
  });
  it('não conseguiu abre escalada', () => {
    const r = avaliar({ ...base, situacao: 'nao-conseguiu' }, '2026-12-30');
    expect(r.blocoEscalada).toHaveLength(3);
    expect(r.sinais.find((s) => s.id === 'situacao').titulo).toContain('prova');
  });
  it('contadores somam o total de sinais', () => {
    const r = avaliar({ ...base, codigo: 'nao', situacao: 'cobrou-juros', comprovanteGuardado: true }, '2026-12-30');
    expect(r.cumpridos + r.atencoes + r.impeditivos + r.graves).toBe(r.sinais.length);
  });
  it('rótulos de veredito completos', () => {
    expect(Object.keys(ROTULOS_VEREDITO).sort()).toEqual(
      ['confira-emissor', 'data-segura-passou', 'dia-util-seguinte', 'ja-pagou', 'pague-ate-30']);
  });
});
