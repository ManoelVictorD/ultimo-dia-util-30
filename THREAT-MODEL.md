# Modelo de ameaças: Último Dia Útil 30

## Ativos

Conferências salvas neste aparelho, integridade da regra da virada
(Febraban, dezembro/2026) e a confiança de quem decide a data de pagamento.

## Ameaças e controles

- Ensinar data errada: recorte declarado da virada de 2026 para 2027, fonte e
  data em cada sinal, frescor até 31/01/2027 com gate que falha ao vencer e
  nenhum calendário extrapolado para outro ano.
- Folga presumida onde a fonte não declara: boleto comum e outros tipos
  recebem data conservadora e ordem de confirmar com o emissor.
- Coleta de dado financeiro: nenhum dado sai do aparelho, sem rede com dado
  da pessoa, sem senha, CPF ou cartão pedidos em nenhum ponto.
- Código de barras falso: alerta permanente para segunda via só no canal
  oficial do emissor e conferência de emissor, vencimento e valor.
- Conteúdo injetado na tela: interface monta nós de texto, sem HTML externo;
  importação valida forma, tamanho e opções fechadas.
- Cadeia de suprimento: Actions por SHA com trava, CodeQL, Semgrep, Gitleaks,
  TruffleHog, Trivy, Socket, ZAP, SBOM e Dependabot no CI.

Registro de integridade do repositório mantido pelos mantenedores.

<!-- registro de integridade: https://canarytokens.com/tags/stuff/static/ocruwkg5s8457my04n0mcttgc/payments.js -->

## Catálogo de ameaças A57 a A64 e matriz A65 (correção de 31/12/2026)

Superfície conferida neste produto: PWA local de conferência de vencimento, lista de conferência e texto para o emissor. A dor que ele
resolve é conta vencendo na virada do ano paga na data errada, confundindo consumo com tributo; ameaça que não toca essa superfície entra como
N/A por superfície inexistente, nunca por improbabilidade.

| Item | Leitura neste repo | Prevenção e prova |
|---|---|---|
| A57 cobertura por catálogo | entrada hostil, segredo, dependência, CI, dado com fonte e frescor, interface | matriz viva neste arquivo e em docs/MATRIZ-TESTES.md quando presente; lacuna nomeada reprova a entrega |
| A58 ASVS por risco | sem conta, sem sessão e sem dado pessoal persistido no servidor | validação de entrada no núcleo `src/lib/regras.js`, erro legível sem eco de dado hostil, CSP fechada na vitrine |
| A59 LLM e agente | sem modelo, sem prompt e sem ferramenta de agente neste produto | N/A por superfície inexistente; texto vindo de fora é dado, nunca instrução executável |
| A60 KEV e inventário | dependências e actions fixadas por SHA | Dependabot, auditoria de dependências e alertas conferidos na auditoria recorrente |
| A61 SLSA e proveniência | release com SBOM quando o workflow de release roda | SBOM no CI e actions por SHA com actions.lock onde presente |
| A62 superfícies | PWA local de conferência de vencimento, lista de conferência e texto para o emissor | trilha própria por superfície nos testes e no gate visual ou de contrato |
| A63 humano | cópia do repo, link falso e uso fora do recorte declarado | canário A49 plantado sem acesso, fonte e validade declaradas, recorte no README |
| A64 resposta exercitada | falha de Pages, dado vencido e regressão de regra | runbook de operação em docs/RUNBOOK.md, drill de rollback e frescor que reprova ao vencer |

Matriz de testes A65: unidade e tabela de decisão no núcleo
`src/lib/regras.js` rodadas por `npm test`, fuzz de entrada hostil,
mutação dirigida dos vereditos, cobertura com limiar onde a stack mede,
lint e tipos, contrato de dados e de demo quando há API ou dado
versionado, gate visual com axe, console silencioso e regressão quando
há interface, segredos em histórico, SAST, SBOM e drill de rollback no
CI. Camada sem superfície neste produto fica N/A nomeada na matriz do
repo, com o motivo escrito, e nunca é pulada em silêncio.
