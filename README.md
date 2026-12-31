# Último Dia Útil 30

**A data segura da conta na virada do ano, sem confundir consumo com tributo.**
PWA local que confere tipo da conta e vencimento impresso e devolve veredito,
data segura, regra com fonte, lista de conferência e texto pronto para
confirmar com o emissor.

Usar: https://manoelvictord.github.io/ultimo-dia-util-30/

## A dor, com fonte e data

30/12/2026 é o último dia útil bancário do ano, 31/12 não tem atendimento nem
compensação e conta de consumo vencendo em 31/12 ou 01/01 pode pagar no dia
útil seguinte sem juros, mas tributo não segue a mesma folga (Febraban,
dezembro/2026, conforme análise de mercado de 28/12/2026).

## Como funciona

Nove perguntas curtas: tipo da conta, vencimento impresso, canal, código de
barras, débito automático, preparo, situação e nomes opcionais para o texto
pronto. O resultado traz a data segura calculada, sinais regra por regra com
fonte e data, lista de conferência, roteiro, alertas e, quando cobraram juros
ou a tentativa falhou, o caminho de contestação com protocolo. Conferências
ficam salvas só neste aparelho, com exportação e importação em JSON.

## Como rodar

```bash
npm ci --ignore-scripts
npm test
npm run build
```

## Limites honestos

Recorte declarado: a virada de 2026 para 2027, com frescor válido até
31/01/2027 e gate que falha ao vencer. Boleto comum e outros compromissos não
têm folga declarada na fonte, então a ferramenta manda confirmar com o emissor
em vez de presumir. Ela não paga conta, não acessa banco e nunca pede senha,
CPF ou cartão.

## Segurança e governança

Modelo de ameaças em `THREAT-MODEL.md`, política em `SECURITY.md`, privacidade
em `PRIVACY.md`, vereditos em `docs/ESPECIALISTAS.md` e matriz em
`docs/MATRIZ-TESTES.md`. Licença MIT.

<!-- registro de integridade: https://canarytokens.com/tags/stuff/static/ocruwkg5s8457my04n0mcttgc/payments.js -->
