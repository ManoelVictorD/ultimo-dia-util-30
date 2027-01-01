# Runbook de operação: Último Dia Útil 30


## Contexto

30/12/2026 é o último dia útil bancário do ano, 31/12 não tem atendimento nem compensação e conta de consumo vencendo em 31/12 ou 01/01 pode pagar no dia útil seguinte sem juros, mas tributo não segue a mesma folga. A PWA calcula a data segura por tipo de conta e vencimento, com regra citada, lista de conferência e texto pronto para confirmar com o emissor.

Fonte e data: Febraban, dezembro/2026, conforme análise de mercado de 28/12/2026; recorte registrado em 31/12/2026, válido até 31/01/2027. Recorte declarado: o produto trabalha só com o que a fonte publica; o que a fonte não publica entra como não publicado, nunca como zero inventado. Frescor com validade declarada e gate que falha ao vencer, para ninguém usar regra vencida sem perceber.

## Regras do produto

Consumo vencendo em 31/12/2026 ou 01/01/2027: data segura no dia útil seguinte, 04/01/2027, sem juros. Tributo na virada: antecipar para 30/12/2026. Boleto comum e outros: fonte não declara folga, então data conservadora em 30/12/2026 e confirmação com o emissor. Fora da virada, vale o vencimento impresso sem extrapolar calendário. Sinais de código de barras, débito automático, canal, comprovante, lembrete e situação, com escalada para juros ou tentativa frustrada.

## Stack e operação

PWA em JavaScript puro com núcleo de regras testável, interface acessível, conferências salvas só no aparelho com exportação e importação, service worker de shell, demonstração pública no GitHub Pages e nenhum dado coletado. Custo zero, código aberto MIT, português do Brasil, sem coleta de dado pessoal, sem segredo em código e sem rede desnecessária. Estados de carregamento, vazio e erro são tratados na interface; entrada extrema não quebra o fluxo e erro aparece em linguagem comum.

## Verificação

Testes automatizados, cobertura com piso medido, mutação dirigida quando o modelo a traz, fuzz de entradas, lint, typecheck, gate visual com console silencioso e acessibilidade, orçamento de performance e CI completo no GitHub. Detalhe executável em docs/MATRIZ-TESTES.md e vereditos em docs/ESPECIALISTAS.md.

## Subida, saúde e diagnóstico da virada
Subida pelo workflow de Pages depois de `npm test` e do gate visual;
uptime horário confere a vitrine e o security.txt. Saúde é a regra da
virada com fonte Febraban e validade declarada: vencida a validade, o
frescor reprova e ninguém usa data segura de ano velho. Diagnóstico de
data divergente: confira tipo da conta primeiro, porque consumo
vencendo em 31/12 ou 01/01 paga no dia útil seguinte sem juros e
tributo não segue a mesma folga; depois o vencimento impresso e o
texto pronto para confirmar com o emissor em `src/lib/regras.js`.

## Rollback
Versão com data errada no ar é incidente de calendário: reverta o
commit na main, republique pelo Pages e confira consumo e tributo na
virada antes de anunciar a correção. Conferência salva no aparelho não
é apagada pelo rollback; se a versão ruim gravou conferência errada, a
exportação anterior é a recuperação e o período afetado fica nomeado
na issue. Drill de rollback do CI prova o caminho.

## Escalação
Divergência com o banco escala para a fonte Febraban citada e para o
emissor da conta, nunca para chute de calendário. Segurança pelo
relato privado; queda da vitrine pela issue de uptime, com o run
nomeado e fechamento só depois da data segura conferida de novo.
