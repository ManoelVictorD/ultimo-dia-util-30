# Revisão de desenho contra requisitos de segurança, Último Dia Útil 30

PW.2 do SSDF 1.1 (A204, ESP-12), 2027-01-01, HEAD base conferido por
quem não desenhou a regra da virada, com a cadeia automatizada do CI
ao lado (lint, tsc, vitest, CodeQL, gitleaks).

Requisitos no desenho: nove respostas curtas validadas contra listas
fechadas, nomes opcionais com teto e uso só no texto pronto local,
nenhum código de barras completo guardado nem enviado, e regra de
folga aplicada só ao tipo e ao período que a fonte declara. Fora da
virada, o desenho devolve o vencimento impresso sem extrapolar folga
de dezembro para fevereiro.

Modelo de risco: data segura errada gerando juros para quem confiou.
Resposta: tipo sem cobertura da fonte cai na data conservadora com
ordem de conferir o emissor, e tributo nunca herda a folga do
consumo. Achado: nenhum; os quatro destinos da decisão ficaram
provados em teste nesta passada.
