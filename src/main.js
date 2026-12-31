// main.js - fiação da interface do Último Dia Útil 30.
// Tudo local: nenhuma requisição de rede com dado do usuário, nenhum
// analytics, nenhuma telemetria. A página não paga conta, não acessa
// banco e nunca pede senha, CPF ou cartão. O service worker só cacheia o shell.

import { avaliar } from './lib/regras.js';
import { lerParametros, textoSeguro } from './lib/validators.js';
import { lerCasos, salvarCaso, apagarCaso, exportarCasos, importarCasos } from './lib/store.js';
import { montarRelatorio } from './lib/relatorio.js';
import { montarResultado, montarVazio, montarErro, montarSalvos, montarCarregando } from './ui.js';
import { atualizarSelo, pedirPersistencia, registrarSyncPeriodico } from './lib/pwa.js';

const $ = (id) => /** @type {HTMLInputElement} */ (document.getElementById(id));
const params = lerParametros(window.location.search);

function toast(mensagem) {
  const caixa = $('toast');
  caixa.textContent = mensagem;
  caixa.classList.add('visivel');
  window.setTimeout(() => caixa.classList.remove('visivel'), 3200);
}

function radioValor(nome) {
  const marcado = document.querySelector(`input[name="${nome}"]:checked`);
  return marcado ? /** @type {HTMLInputElement} */ (marcado).value : '';
}

function marcarRadio(nome, valor) {
  for (const opcao of document.querySelectorAll(`input[name="${nome}"]`)) {
    /** @type {HTMLInputElement} */ (opcao).checked = /** @type {HTMLInputElement} */ (opcao).value === valor;
  }
}

function lerFormulario() {
  return {
    tipoConta: radioValor('tipoConta'),
    vencimento: $('vencimento').value,
    canal: radioValor('canal'),
    codigo: radioValor('codigo'),
    debito: radioValor('debito'),
    situacao: radioValor('situacao'),
    conta: textoSeguro($('conta').value, 60),
    emissor: textoSeguro($('emissor').value, 60),
    comprovanteGuardado: $('comprovante-guardado').checked,
    lembreteCriado: $('lembrete-criado').checked,
  };
}

function preencherFormulario(entrada) {
  marcarRadio('tipoConta', entrada.tipoConta);
  $('vencimento').value = entrada.vencimento;
  marcarRadio('canal', entrada.canal);
  marcarRadio('codigo', entrada.codigo);
  marcarRadio('debito', entrada.debito);
  marcarRadio('situacao', entrada.situacao);
  $('conta').value = entrada.conta;
  $('emissor').value = entrada.emissor;
  $('comprovante-guardado').checked = entrada.comprovanteGuardado;
  $('lembrete-criado').checked = entrada.lembreteCriado;
}

function consultar(entrada) {
  // View Transitions no mesmo documento como melhoria progressiva:
  // sem suporte ou com movimento reduzido, a troca é instantânea.
  const doc = /** @type {any} */ (document);
  const reduzido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (typeof doc.startViewTransition === 'function' && !reduzido) {
    const transicao = doc.startViewTransition(() => aplicarConsulta(entrada));
    // Transição abortada não é erro da pessoa nem do app: sem isto a
    // promessa rejeitada suja o console (baseline A39).
    transicao.ready.catch(() => {});
    transicao.updateCallbackDone.catch(() => {});
    transicao.finished.catch(() => {});
    return;
  }
  aplicarConsulta(entrada);
}

function aplicarConsulta(entrada) {
  const destino = $('resultado');
  const hojeISO = new Date().toISOString().slice(0, 10);
  const resultado = avaliar(entrada, hojeISO);
  destino.replaceChildren();
  if (!resultado.ok) {
    destino.append(montarErro(document, resultado.erros));
    return;
  }
  destino.append(montarResultado(document, entrada, resultado, {
    onSalvar: () => {
      const rotulo = `Conta: ${entrada.conta || 'sem nome'} - ${resultado.rotulo}`;
      const r = salvarCaso(window.localStorage, {
        id: `caso-${Date.now()}`,
        rotulo,
        salvoEm: new Date().toISOString(),
        entrada,
      });
      if (r.ok) {
        renderizarSalvos();
        toast('Conferência salva neste aparelho.');
        // Persistência pedida no gesto de salvar: se o navegador
        // negar, avisa que exportar é o que guarda o histórico.
        pedirPersistencia(navigator.storage).then((estado) => {
          if (estado === 'negada') {
            toast('Salvo. Este navegador pode apagar dados locais sob pressão de espaço: exporte para guardar.');
          }
        });
      } else {
        mostrarErroSalvos(r.erro);
      }
    },
    onCopiar: async () => {
      try {
        await navigator.clipboard.writeText(montarRelatorio(entrada, resultado));
        toast('Resumo copiado.');
      } catch {
        toast('Não consegui copiar automaticamente. Use Imprimir / PDF.');
      }
    },
    onCopiarTexto: async () => {
      try {
        await navigator.clipboard.writeText(resultado.textoPronto);
        toast('Texto pronto copiado.');
      } catch {
        toast('Não consegui copiar automaticamente. Selecione o texto e copie.');
      }
    },
    onImprimir: () => window.print(),
  }));
}

function mostrarErroSalvos(mensagem) {
  const caixa = $('erro-salvos');
  caixa.textContent = mensagem;
  caixa.hidden = !mensagem;
}

function renderizarSalvos() {
  const destino = $('lista-salvos');
  const casos = lerCasos(window.localStorage);
  // Selo do ícone instalado com a contagem real de salvos; zero limpa.
  atualizarSelo(/** @type {any} */ (navigator), casos.length);
  destino.replaceChildren(montarSalvos(document, casos, {
    onAbrir: (caso) => {
      preencherFormulario(caso.entrada);
      consultar(caso.entrada);
      document.getElementById('conferir').scrollIntoView({ behavior: 'smooth' });
    },
    onApagar: (caso) => {
      const r = apagarCaso(window.localStorage, caso.id);
      if (r.ok) {
        renderizarSalvos();
        toast('Conferência apagada deste aparelho.');
      } else {
        mostrarErroSalvos(r.erro);
      }
    },
  }));
}

function iniciar() {
  $('resultado').replaceChildren(montarVazio(document));
  $('resultado').setAttribute('aria-busy', 'false');
  renderizarSalvos();

  $('form-conferencia').addEventListener('submit', (evento) => {
    evento.preventDefault();
    consultar(lerFormulario());
  });

  $('botao-exemplo').addEventListener('click', () => {
    // Exemplo típico da virada: conta de luz vencendo em 31/12/2026,
    // com código na mão, sem débito automático, ainda não paga.
    const exemplo = {
      tipoConta: 'consumo',
      vencimento: '2026-12-31',
      canal: 'aplicativo',
      codigo: 'sim',
      debito: 'nao',
      situacao: 'ainda-nao',
      conta: 'conta de luz',
      emissor: '',
      comprovanteGuardado: false,
      lembreteCriado: true,
    };
    preencherFormulario(exemplo);
    consultar(exemplo);
  });

  $('exportar').addEventListener('click', () => {
    const blob = new Blob([exportarCasos(lerCasos(window.localStorage))], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'ultimo-dia-util-30-salvos.json';
    link.click();
    URL.revokeObjectURL(url);
  });

  $('importar').addEventListener('change', async (evento) => {
    const arquivo = /** @type {HTMLInputElement} */ (evento.target).files?.[0];
    if (!arquivo) return;
    const lista = $('lista-salvos');
    if (arquivo.size > 200000) {
      mostrarErroSalvos('Arquivo grande demais para importar (limite de 200 mil caracteres).');
      /** @type {HTMLInputElement} */ (evento.target).value = '';
      return;
    }
    lista.setAttribute('aria-busy', 'true');
    lista.replaceChildren(montarCarregando(document, 'Carregando conferências importadas…'));
    const texto = await arquivo.text();
    const r = importarCasos(texto);
    lista.setAttribute('aria-busy', 'false');
    if (!r.ok) {
      mostrarErroSalvos(r.erro);
      renderizarSalvos();
      return;
    }
    mostrarErroSalvos('');
    for (const caso of r.casos) salvarCaso(window.localStorage, caso);
    renderizarSalvos();
    toast('Conferências importadas para este aparelho.');
    /** @type {HTMLInputElement} */ (evento.target).value = '';
  });

  if (params.exemplo) $('botao-exemplo').click();

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').then((registro) => {
      registrarSyncPeriodico(registro, navigator.permissions);
    }).catch(() => {
      // Offline é melhoria, não requisito: sem SW o app segue íntegro.
    });
  }
}

iniciar();
