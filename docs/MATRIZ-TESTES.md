# Matriz de testes: Último Dia Útil 30

30/12/2026 é o último dia útil bancário do ano, 31/12 não tem atendimento nem compensação e conta de consumo vencendo em 31/12 ou 01/01 pode pagar no dia útil seguinte sem juros, mas tributo não segue a mesma folga. A PWA calcula a data segura por tipo de conta e vencimento, com regra citada, lista de conferência e texto pronto para confirmar com o emissor.

Fonte e data: Febraban, dezembro/2026, conforme análise de mercado de 28/12/2026; recorte registrado em 31/12/2026, válido até 31/01/2027.

| Camada | Ferramenta real / comando / N/A |
| --- | --- |
| Unidade | Vitest, `npm test` (`tests/regras.test.js`, `tests/store-validators.test.js`: canal, motivo, prazos 7/30/90, promessa, acordo, veredito, adversarial). 112 testes no nascimento |
| Coverage com threshold (A81) | `npm run test:coverage`, Vitest + provider v8; medido no nascimento: linhas 100, branches 100, funções 100, statements 100; thresholds ratchet 99/99/99/99 em `vitest.config.js` (meta: manter o medido ou acima) |
| Mutação (A83) | StrykerJS, `npm run test:mutation`, `stryker.conf.json` com `break` 92 (medido no nascimento: 95,62%, 851 mortos, 39 sobreviventes, 0 sem cobertura, 890 mutantes; golden completo de saída em `tests/golden-completo.test.js`); workflow agendado semanal + manual (`.github/workflows/mutacao.yml`) |
| Componente/estados (A95) | `tests/ui-estados.test.js` (jsdom): sucesso dentro/promessa/acordo/confira/vencido/escalada, carregando, vazio, erro, payload XSS como texto |
| Integração | `avaliar` + relatório + store juntos; export/import JSON round-trip testado |
| Contrato/API | N/A, não há API; contrato interno é o esquema JSON de exportação, validado em `importarCasos`/`normalizarEntrada` |
| Sistema | Build Vite + Pages conferido ao vivo (HTTP 200, título, bundle, CSP, security.txt) |
| E2E/UI | `scripts/console-check.mjs` no Chromium headless: exemplo de consumo na virada até o folha da virada do veredito, salvar, abrir salvo |
| Acessibilidade (A84) | axe-core no Chromium real, `npm run axe-check`, 3 viewports x inicial/resultado, falha em critical/serious, nenhuma regra desligada |
| Visual/regressão (A85/A94) | `npm run visual-check`, pixelmatch contra baselines versionadas `tests/visual/resultado-{desktop,tablet,mobile}.png` (1440x900, 768x1024, 390x844), tolerância 2% no CI justificada por antialiasing, overflow horizontal reprova |
| Performance (A86) | `npm run perf-budget`, gzip JS/CSS e HTML, tempo de carregamento e CLS medidos no Chromium; tetos JS+CSS gzip 15 KB, HTML gzip 6 KB, CLS 0,1 e carregamento 3000 ms, medidos no gate a cada push |
| Gate visual completo (A96) | `npm run gate-visual` = console + axe + visual + performance, juntos e reprovando; job próprio no CI |
| Frescor de dados (A86) | `tests/frescor.test.js` + `npm run check:frescor` em workflow diário (`frescor-dados.yml`): falha quando a validade das regras (22/03/2027) passa; fonte/data/validade declarados |
| innerHTML seguro (A87) | `scripts/sem-innerhtml.mjs` + teste estático: zero `innerHTML`/`outerHTML`/`insertAdjacentHTML` |
| UI sem monolito (A88) | Teste estático: `main.js`/`ui.js`/`styles.css`/`index.html` até 800 linhas (ideal até 500) |
| Carga/estresse/soak/spike | N/A, site estático no GitHub Pages, sem servidor próprio nem processo longo; entradas absurdas têm teto e viram erro legível (testes) |
| SAST | Semgrep (ERROR bloqueia) + CodeQL security-extended no CI, SARIF no code scanning |
| DAST | OWASP ZAP baseline semanal contra o site ao vivo, falha com alerta HIGH (`zap.yml` + `scripts/zap-check.mjs`) |
| IAST | N/A, sem servidor para instrumentar |
| SCA | `npm audit`, Trivy, Dependency Review, Socket, SBOM CycloneDX, trava A36 de versões comprometidas |
| Secret scan | Gitleaks histórico completo com trava A51, TruffleHog verified/unknown, secret scanning + push protection |
| Fuzz (A46) | `npm run fuzz`, 4000 iterações, seed fixo, invariantes do veredito e dos parsers |
| Property-based | Invariantes geradas no fuzz (folga só para consumo na virada; data segura vencida com veredito próprio; juros ou frustração sempre com bloco de escalada; contadores somam os sinais) |
| Snapshot | Baselines visuais versionadas + textos exatos de veredito/relatório nos testes |
| Compatibilidade | JavaScript puro, APIs web estáveis, Chromium headless no CI |
| Responsivo/dispositivo | 3 viewports no gate visual + matriz A149 de 8 larguras (320 a 1920px) e 2 paisagens verificada no nascimento com overflow zero e rolagem até o fim, toque de 44px ou mais, safe-area via `viewport-fit=cover`, zoom sem perda (layout fluido) |
| Offline/PWA | Service worker só com shell público; manifest instalável |
| Migração/dados | Chave de storage versionada (`ultimo-dia-util-30:casos:v1`); importação valida esquema e descarta campo estranho |
| Backup/restore | Export/import JSON testado round-trip |
| Caos/resiliência | Sem rede segue offline; storage indisponível degrada com mensagem, sem crash (testado) |
| Observabilidade | Uptime horário com issue; canário A49 plantado com trava (THREAT-MODEL 2.11); sem PII em log |
| Aceitação/UAT | Critérios do MVP: veredito regra por regra, data segura por tipo de conta, consumo com folga declarada, tributo antecipado, boleto com confirmação do emissor, lista de conferência, texto pronto, bloco de escalada, fonte+data por regra, nunca pede senha/CPF/cartão |
| Regressão | CI completo a cada push/PR; achado corrigido vira teste (A69) |
| Smoke | Uptime 200 + bundle + CSP; console-check a cada push |
| i18n | pt-BR completo (datas, linguagem simples); sem outro idioma no escopo |
| Conformidade LGPD | Minimização: nenhum dado pessoal enviado; salvo só no aparelho, apagável/exportável pela pessoa |
| Pentest dedicado | Pentest interno dedicado executado em 22/12/2026 contra o site ao vivo e a superfície local, registrado em `docs/TESTE-ADVERSARIO.md` (seção "Pentest interno dedicado"): caminhos sensíveis 404, traversal recusado, métodos de escrita 405, HSTS e CSP conferidos, frame-buster servido, zero sinks de XSS, fuzz verde. Sem pentest externo: superfície é PWA estático sem backend, login ou pagamento; DAST semanal ZAP com `fail_action: true` (`zap.yml`) e teste adversário automatizado cobrem a regressão. Dono Pôti, reexecutar a cada mudança de superfície |
| Firmware/HIL | N/A, sem firmware nem hardware |
| Testes antecipatórios (A109) | Metamórfico/diferencial no fuzz (invariantes), golden de relatório/veredito, combinatorial de sinais nos testes de regras; race/DST/proveniência/IA-eval/rollback = N/A por superfície inexistente (sem concorrência, sem datas de negócio, sem IA, sem release) |
