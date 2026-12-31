# Auditoria especializada: Último Dia Útil 30

30/12/2026 é o último dia útil bancário do ano, 31/12 não tem atendimento nem compensação e conta de consumo vencendo em 31/12 ou 01/01 pode pagar no dia útil seguinte sem juros, mas tributo não segue a mesma folga. A PWA calcula a data segura por tipo de conta e vencimento, com regra citada, lista de conferência e texto pronto para confirmar com o emissor.

Fonte e data: Febraban, dezembro/2026, conforme análise de mercado de 28/12/2026; recorte registrado em 31/12/2026, válido até 31/01/2027.

| Auditor | Veredito | Evidência |
|---|---|---|
| AUD-01 Design/personalidade | PASSA | Folha de calendário de mesa como estrutura (verde garrafa `#123524`, terracota `#a63d1f`, papel pautado `#f4f1e6`, dias 30/31/04, trilha de nove passos, folha da virada com marcos de data) contra o modelo do mesmo tipo: diferenciação estrutural, anti-padrão IA ausente na varredura do detector, paleta Armadaine proibida em teste, sem logo de banco ou governo imitado, resíduo do modelo só na lista de proibidos do teste estático. Detector de semelhança A140-A145: 0,56 contra o modelo e 0,30 contra irmão recente (reprova a partir de 0,70), faixa de alerta com diferenciação provada na folha de contato (folha de calendário, trilha e folha da virada contra etiqueta, ficha e ticket) e segunda verificação olhando os screenshots; descritor em `docs/DESCRITOR-INTERFACE.md` |
| AUD-02 Layout visual | PASSA | Screenshots desktop 1440x900, tablet 768x1024 e mobile 390x844 (resultado do exemplo, baselines do CI olhadas antes de adotar); matriz A149 de 8 larguras (320, 390, 430, 768, 1024, 1280, 1440, 1920px) e 2 paisagens coberta pelo gate e pela folha de contato, overflow zero, rolagem até o fim e alvo de toque de 44px ou mais; rubrica: zero sobreposição, zero corte, zero overflow horizontal |
| AUD-03 UX/navegação | PASSA | Percurso responder a trilha, folha da virada do veredito com marcos de data, regra por regra, lista de conferência, texto pronto, roteiro e escalada, salvar/abrir exercitado no console-check; estados carregando (skeleton aria-busy), vazio com próxima ação e erro com recuperação testados; teclado-check ok (33 focáveis em ordem natural, skip link e foco presentes) |
| AUD-04 Acessibilidade/performance | PASSA | Axe-core 0 violações critical/serious nos 3 viewports (inicial + resultado); performance dentro dos tetos do gate (JS+CSS gzip até 15 KB, HTML gzip até 6 KB, CLS até 0,1, carregamento até 3000 ms) |
| AUD-05 Front-end | PASSA | Console zero no fluxo completo, zero innerHTML e zero fetch (travas em teste), 112 testes verdes, coverage 100/100/100/100, UI abaixo de 520 linhas, payload XSS como texto |
| AUD-06 Back-end | N/A | Superfície inexistente: sem servidor, API, banco, login ou pagamento (PWA estático 100% local); validação no núcleo puro com testes adversariais e fuzz |
| AUD-07 Full-stack | N/A | Superfície inexistente: sem integração cliente-servidor; contrato interno de exportação JSON validado na importação com round-trip testado |
| AUD-08 Arsenal/referências | PASSA | Referência, decisão e evidência em `docs/ARSENAL-2026-12-22.md` (folha de calendário, referências criativas nomeadas com adotado/adaptado/rejeitado, tokens, axe/Playwright/Stryker, fontes Febraban e emissor) |
| AUD-09 Cético independente | PASSA | Refutação registrada em `docs/AUDITORIA-NASCIMENTO.md`: bordas de prazo 7/30/90, acordo, promessa e recusa reexecutadas, XSS vira texto, importação gigante recusada, URL forjada ignorada, canário A49 plantado e conferido por leitura (URL nunca acessada) |
| Largura | Antes | Depois |
|---|---|---|
| 320 | 0,001 | 0 |
| 390 | 0,001 | 0 |
| 430 | 0,010 | 0 |
| 768 | 0,140 | 0 |
| 1024 | 0,124 | 0 |
| 1280 | 0,218 | 0 |
| 1440 | 0,172 | 0 |
| 1920 | 0,097 | 0 |
| Celular paisagem 844x390 | 0,001 | 0 |
| Tablet paisagem 1024x768 | 0,130 | 0 |
