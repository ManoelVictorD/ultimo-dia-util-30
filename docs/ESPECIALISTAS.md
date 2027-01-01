# Especialistas: Último Dia Útil 30

30/12/2026 é o último dia útil bancário do ano, 31/12 não tem atendimento nem compensação e conta de consumo vencendo em 31/12 ou 01/01 pode pagar no dia útil seguinte sem juros, mas tributo não segue a mesma folga. A PWA calcula a data segura por tipo de conta e vencimento, com regra citada, lista de conferência e texto pronto para confirmar com o emissor.

Fonte e data: Febraban, dezembro/2026, conforme análise de mercado de 28/12/2026; recorte registrado em 31/12/2026, válido até 31/01/2027.

| ID | Departamento | Veredito | Referência, decisão e evidência |
|---|---|---|---|
| ESP-01 | Produto/requisitos | PASSA | Dor real dez/2026 (Febraban, dezembro/2026: último dia útil bancário em 30/12, sem atendimento em 31/12, folga sem juros só para consumo na virada e tributo sem a mesma folga) para verificação guiada de regra, data segura e texto pronto, com lista de conferência e bloco de escalada |
| ESP-02 | Arquitetura de software | PASSA | Núcleo puro `src/lib` (regras/validadores/relatório) + UI DOM textContent + PWA; nenhum dado sai do aparelho, zero fetch |
| ESP-03 | UX/UI/design system | PASSA | Identidade folha de calendário verde garrafa e terracota com tokens versionados, estados completos, relatório copiável coerente com a UI |
| ESP-04 | Front-end | PASSA | JS com typecheck checkJs, sem innerHTML/fetch, console zero, coverage incluindo a UI |
| ESP-05 | Back-end/API | N/A | Sem servidor/API/banco: superfície inexistente; o aplicável (validação local, contratos internos) está em ESP-02/11/14 |
| ESP-06 | Dados/BI | PASSA | Regra com fonte nomeada/data/validade e workflow agendado de frescor diário que falha quando vence |
| ESP-07 | Mobile | PASSA | PWA instalável responsiva 390px, SW shell network-first versionado, toque de 44px ou mais |
| ESP-08 | Desktop | N/A | Sem app desktop empacotado: superfície inexistente |
| ESP-09 | IoT/embarcado | N/A | Sem firmware/hardware: superfície inexistente |
| ESP-10 | Cloud/DevOps/SRE | PASSA | Pages + CI com ZAP/CodeQL/Semgrep/Trivy/SBOM/uptime; custo zero |
| ESP-11 | Segurança ofensiva | PASSA | Contagem errada por um dia, acordo vendido como direito, promessa ignorada, recusa sem escalada, XSS em produto/salvo, importação gigante e URL forjada atacados em teste (`docs/TESTE-ADVERSARIO.md`) |
| ESP-12 | Segurança defensiva/AppSec | PASSA | CSP restritiva, frame-buster, actions pinadas por SHA + actions.lock, canário A49 plantado com trava |
| ESP-13 | Privacidade/LGPD/governança IA | PASSA | Dados só no aparelho; importação/exportação locais com teto e revalidação; nunca pede senha, CPF ou cartão |
| ESP-14 | QA/testes todas camadas | PASSA | Fuzz, mutação com break, coverage ratchet, regressão visual, axe, matriz por camada (`docs/MATRIZ-TESTES.md`) |
| ESP-15 | Performance | PASSA | Budget medido (JS+CSS gzip dentro do teto de 15 KB, CLS dentro do teto de 0,1, números no gate) e gate visual 3 viewports |
| ESP-16 | Acessibilidade | PASSA | Axe 0 critical/serious, foco visível, rótulos/legend, reduced-motion |
| ESP-17 | Código limpo/higiene | PASSA | Lint + typecheck checkJs reais, UI até 500 linhas, sem código morto do modelo (grep de resíduo limpo, só lista de proibidos) |
| ESP-18 | Documentação/DX | PASSA | README, DESIGN, arquitetura, matriz, teste adversário, auditoria de nascimento/especializada, arsenal |
| ESP-19 | Release/supply chain | PASSA | Lock com integrity, SBOM CycloneDX, actions pinadas + actions.lock, Dependabot com cooldown |
| ESP-20 | Observabilidade/incidente | PASSA | Uptime horário com issue, canário A49, plano de incidentes; sem telemetria externa |
| ESP-21 | Dados/ML/IA | N/A | Sem modelo/ML/IA própria: superfície inexistente; veredito determinístico auditável |
- ESP-08 Desktop: N/A, sem aplicativo desktop empacotado: superfície inexistente.
- ESP-09 IoT/embarcado: N/A, sem firmware nem hardware: superfície inexistente.
- ESP-10 Cloud/DevOps/SRE: sem servidor próprio nem nuvem paga; IaC,
- ESP-11 Segurança ofensiva: superfície mapeada e ameaças em
- ESP-12 AppSec: OWASP SAMM como referência de maturidade; SCA com
- ESP-14 QA: pirâmide declarada em `docs/MATRIZ-TESTES.md` (muita
- ESP-11 (superfície deste repositório): sem conta nem objeto de outro usuário, IDOR é N/A; corrida tratada na importação e no armazenamento local com revalidação; exfiltração bloqueada por CSP sem rede e provada em teste.
- ESP-13 Privacidade/LGPD/governança de IA Aplicada: privacy by design e by default: dado só no aparelho, base legal e finalidade em `PRIVACY.md`, retenção até a pessoa apagar ou exportar, zero telemetria de terceiros, sem IA própria e sem decisão automatizada sobre pessoa (o veredito orienta, quem decide é a pessoa), Shadow AI N/A sem ferramenta de IA no produto.
- ESP-15 Performance: aplicado. Orçamento medido no CI e
- ESP-16 Acessibilidade: aplicado e verificado. Skip link com âncora
- ESP-17 Código limpo: aplicado. `.editorconfig` e `.gitattributes`
- ESP-18 Documentação e DX: aplicado. README com o que é, por que,
- ESP-19 Release e supply chain: aplicado. Tag SemVer com release e
- ESP-20 Observabilidade: aplicado. Fronteira de erro acessível na
- ESP-21 Dados, ML e IA Aplicada: N/A justificado: sem modelo de ML ou IA e sem conjunto de dados publicado; regras determinísticas com fonte, data e validade vigiadas por frescor. Veredito determinístico auditável dispensa cartão de modelo, e a avaliação humana amostral vale para mudança de regra, registrada no cartão de dados quando houver conjunto.
- ESP-15 Performance: PASSA. `scripts/performance-budget.mjs` e job Gate visual (console + axe + visual + performance) verde no HEAD.
- ESP-16 Acessibilidade: PASSA. axe no job Gate visual, `scripts/axe-check.mjs` e `scripts/teclado-check.mjs`.
- ESP-17 Código limpo e higiene: PASSA. job lint + testes + build verde, lint e typecheck checkJs.
- ESP-18 Documentação e DX: PASSA. README com exemplo executável em
- ESP-19 Release e supply chain: PASSA. `.github/workflows/release.yml` com SBOM SPDX (anchore/sbom-action) e attestations write, job SBOM (CycloneDX) verde; drill de rollback N/A itemizado sem serviço operado.
- ESP-20 Observabilidade e incidente: PASSA. `.github/workflows/uptime.yml`, `docs/SLO.md`, `docs/RUNBOOK.md`, `docs/INCIDENT-RESPONSE.md` e security.txt publicado.
- ESP-21 Dados, ML e IA Aplicada: N/A justificado: sem modelo, ML ou IA própria, veredito determinístico auditável.
- ESP-20 Observabilidade e incidente, 2026-12-23: PASSA, runbook refeito sobre a regra da virada e o uso offline na mesa de contas; substitui a versão quase idêntica à de outros repositórios.
| ID | Veredito | Aplicado e verificado nesta passada |
|---|---|---|
| ESP-01 Produto | PASSA | OST viva, Kano nas cinco classes em tabela com hipótese sem amostra (12 candidatas), CD3 com custo de atraso, duração e razão em ordem de grandeza declarada, pré-mortem com 5 causas, mitigação, sinal e dono, tudo em docs/PRODUTO.md |
| ESP-02 Arquitetura | PASSA | Mapa de contextos com linguagem e relações, topologia de times por módulo com carga cognitiva e mudança paralela expandir-migrar-contrair em docs/architecture.md; saga, outbox e CQRS N/A justificados sem escrita distribuída nem assimetria |
| ESP-03 UX/UI | PASSA | Jornada com hipótese marcada, blueprint de serviço com linhas de interação e visibilidade, percurso cognitivo passo a passo, divulgação progressiva em dois níveis com inventário e protocolo de card sorting e tree testing sem amostra inventada, em docs/DESIGN.md |
| ESP-04 Front-end | PASSA | Camadas de cascata com ordem declarada uma vez e regra em camada nomeada, popover nativo de ajuda no passo 3, animação dirigida pela rolagem com @supports e movimento reduzido, View Transitions com detecção; bfcache elegível sem ouvinte de unload; Speculation Rules N/A sem navegação entre documentos, só âncoras na mesma página |
| ESP-05 Back-end/API | N/A | Sem servidor, API ou banco: superfície inexistente. Problem Details, 202 Accepted, oasdiff, ETag com If-Match e JSON Merge Patch são práticas de API HTTP e não têm onde existir aqui; o aplicável local, validação na borda e contrato interno, está em ESP-02 e ESP-06 |
| ESP-06 Dados/BI | PASSA | Contrato de dados executável por teste de frescor, camada semântica com definição única das métricas locais e modelo lógico dimensional com variação lenta tipo 2 nas regras e fato sem fato na cobertura canal por motivo por tipo, em docs/DICIONARIO-DE-DADOS.md; warehouse físico N/A sem coleta nem BI |
| ESP-07 Mobile/PWA | PASSA | Selo Badging com contagem real de salvos e detecção, persistência pedida ao salvar com aviso se negada, sincronização periódica com permissão consultada e piso de 24 horas, shortcuts e screenshots ativos; share_target N/A pelo vetor de forja e fila Background Sync N/A sem escrita para servidor, em docs/MOBILE.md e src/lib/pwa.js com teste |

## Passada ESP-08 a ESP-14 de 2027-01-01 (A204)

Base 883102a4ec8d, passada de 2027-01-01. Produto conferido: PWA que devolve a data segura de pagar conta na virada do ano, separando consumo de tributo. N/A só onde a superfície não existe, com o motivo escrito.

| Disciplina | Veredito | Evidência |
| --- | --- | --- |
| ESP-08 desktop | N/A | sem Electron nem webview; PWA de navegador |
| ESP-09 IoT | N/A | busca por firmware, ESP32 e MQTT sem resultado no fonte |
| ESP-10 cloud e SRE | N/A | cálculo local em página estática, decisão e gatilho em docs/SLO.md |
| ESP-11 ofensiva | N/A | sem conta nem senha; nome opcional é só texto do lembrete local |
| ESP-12 defensiva e AppSec | PASSA | docs/REVISAO-DESENHO-SEGURANCA.md, PW.2 sobre folga só no tipo e período da fonte |
| ESP-13 privacidade e LGPD | N/A | nome de conta e emissor só no aparelho, fronteira em PRIVACY.md |
| ESP-14 QA | PASSA | teste de ramificações dos quatro destinos da decisão da virada |

Decisão exercitada no ESP-14: prazoAplicavel em src/lib/regras.js, que decide entre folga do consumo, antecipação do tributo, conferir emissor e vencimento normal. Cobertura de ramificações mede alcance do teste, nunca prova de correção nem de requisito presente; ramificação não exercitada desta decisão: nenhuma conhecida após a passada.
