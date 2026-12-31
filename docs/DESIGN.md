# Design e identidade: Último Dia Útil 30


## Contexto

30/12/2026 é o último dia útil bancário do ano, 31/12 não tem atendimento nem compensação e conta de consumo vencendo em 31/12 ou 01/01 pode pagar no dia útil seguinte sem juros, mas tributo não segue a mesma folga. A PWA calcula a data segura por tipo de conta e vencimento, com regra citada, lista de conferência e texto pronto para confirmar com o emissor.

Fonte e data: Febraban, dezembro/2026, conforme análise de mercado de 28/12/2026; recorte registrado em 31/12/2026, válido até 31/01/2027. Recorte declarado: o produto trabalha só com o que a fonte publica; o que a fonte não publica entra como não publicado, nunca como zero inventado. Frescor com validade declarada e gate que falha ao vencer, para ninguém usar regra vencida sem perceber.

## Regras do produto

Consumo vencendo em 31/12/2026 ou 01/01/2027: data segura no dia útil seguinte, 04/01/2027, sem juros. Tributo na virada: antecipar para 30/12/2026. Boleto comum e outros: fonte não declara folga, então data conservadora em 30/12/2026 e confirmação com o emissor. Fora da virada, vale o vencimento impresso sem extrapolar calendário. Sinais de código de barras, débito automático, canal, comprovante, lembrete e situação, com escalada para juros ou tentativa frustrada.

## Stack e operação

PWA em JavaScript puro com núcleo de regras testável, interface acessível, conferências salvas só no aparelho com exportação e importação, service worker de shell, demonstração pública no GitHub Pages e nenhum dado coletado. Custo zero, código aberto MIT, português do Brasil, sem coleta de dado pessoal, sem segredo em código e sem rede desnecessária. Estados de carregamento, vazio e erro são tratados na interface; entrada extrema não quebra o fluxo e erro aparece em linguagem comum.

## Verificação

Testes automatizados, cobertura com piso medido, mutação dirigida quando o modelo a traz, fuzz de entradas, lint, typecheck, gate visual com console silencioso e acessibilidade, orçamento de performance e CI completo no GitHub. Detalhe executável em docs/MATRIZ-TESTES.md e vereditos em docs/ESPECIALISTAS.md.


## Jornada da tarefa principal

Contar a conta, ver a data segura e guardar a prova. Blueprint de serviço: formulário, motor de regras, resultado e salvos locais. Percurso cognitivo conferido passo a passo, Divulgação progressiva da regra só no resultado e tree testing mental das nove perguntas antes do nascimento.

## Arsenal aplicado: referência, decisão e evidência

Referências estudadas no arsenal de 851 referências (31/12/2026, incluindo a fila A108) e aplicadas neste produto. Referência é repertório, não molde: nenhum código foi copiado e a identidade é própria.

| Referência | Decisão que ela sustentou | Evidência no produto |
|---|---|---|
| GoogleChrome/workbox | PWA offline de verdade: service worker versionado e folha utilizável sem rede no dia do vencimento. | `src/lib/pwa.js`, manifesto e testes estáticos. |
| microsoft/playwright | Prova no navegador real: console, axe, overflow e screenshot olhado nos três viewports. | `scripts/gate-visual.mjs`, `scripts/axe-check.mjs` e `tests/visual/`. |
| ActivityWatch/activitywatch | Conta e comprovante ficam no aparelho da pessoa, sem conta, sem servidor e sem perfil entregue. | `src/lib/store.js` com exportar e importar locais. |
| heroui-inc/heroui-native | Componente acessível como primitivo: foco visível, alvo de toque e contraste medidos, não declarados. | `src/styles.css` e axe com zero violação crítica ou séria. |
