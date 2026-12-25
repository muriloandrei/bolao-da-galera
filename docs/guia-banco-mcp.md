# Guia: conferir os PIX com o Banco MCP

Este guia é opcional e **não vem implementado no projeto**. Ele mostra como criar um agente que, a cada X minutos, lê os PIX recebidos e cruza o nome de quem pagou com os cadastros.

O [Banco MCP](https://banco.mcp.ai) é um serviço de terceiros que lê dados bancários pelo Open Finance. As informações abaixo foram consultadas em dezembro de 2026 e podem mudar.

## Antes de conectar sua conta

- O serviço se descreve como "Leitura apenas" e não lista ferramenta de pagamento.
- Nas páginas consultadas não aparecia a empresa responsável, política de privacidade nem preço. Procure isso antes de autorizar.
- Quem tiver a sua chave lê o seu extrato. Nunca a coloque no site nem no GitHub.
- De preferência, conecte só a conta que recebe o PIX do bolão.

## 1. Conectar e testar no Claude

1. Em <https://claude.ai/plugins>, escolha **Add → Add custom connector**.
2. Em **Server URL**, cole `https://api.mcp.ai/banco?tools=true`.
3. Dê o nome **Banco MCP**, deixe o login em **OAuth** e confirme.
4. Entre na mcp.ai e autorize.
5. Peça no chat "quais bancos estão conectados no Banco MCP?", abra o link e autorize o seu banco.
6. Teste: "liste os PIX que recebi esta semana, com o nome de quem pagou".

**Se o nome de quem pagou não aparecer, pare aqui.** Alguns bancos não informam esse dado, e o cruzamento por nome não vai funcionar.

## 2. Como montar o agente

Uma opção gratuita que roda sem o seu computador ligado:

```
pg_cron (a cada X min) → Edge Function do Supabase → API do Banco MCP
                                   ↓
                    compara com "participantes" e marca pago
```

Crie uma chave em <https://mcp.ai/settings/api-keys> e guarde em **Edge Functions → Secrets** do Supabase.

Chamadas necessárias, todas `POST` em `https://api.mcp.ai/api/openfinance`, com o cabeçalho `Authorization: Bearer <chave>`:

| Caminho | Corpo | Para quê |
|---|---|---|
| `/connections/list` | `{}` | Achar o `item_id` do banco |
| `/connections/sync` | `{"items": ["<item_id>"]}` | Pedir dados novos ao banco |
| `/accounts/list` | `{"item": "<item_id>", "type": "BANK"}` | Achar o `account_id` |
| `/transactions/list` | `{"account_id": "...", "from": "AAAA-MM-DD", "detail": "raw"}` | Ler as entradas |

A resposta vem como `{ "ok": true, "result": ... }`. No modo `raw`, o nome de quem pagou costuma estar em `paymentData.payer.name`; as entradas têm `type` igual a `CREDIT`.

## 3. Regras para não marcar a pessoa errada

| Situação | O que fazer |
|---|---|
| Nome e sobrenome do cadastro aparecem no nome de quem pagou, e o valor é o da cota | Marcar como pago |
| Só o primeiro nome bate | Deixar para o organizador |
| O nome bate, mas o valor é outro | Deixar para o organizador |
| Mais de um cadastro ou pagador combina | Deixar para o organizador |
| Valor de cota sem nome correspondente (apelido ou outra pessoa pagou) | Deixar para o organizador |

- Compare sem acento, sem maiúsculas e sem "de", "da", "dos".
- Ignore lançamentos com `status` `PENDING` e estornos.
- Guarde o `id` de cada PIX usado, para ele não valer duas vezes. Reconectar o banco troca os `id`, então compare também data, valor e nome.
- Não desfaça o que o organizador mudou à mão.

## 4. Cuidados

- **Frequência:** o agente pode rodar a cada 10 minutos, mas peça dados novos ao banco no máximo uma vez por hora. Esse é o intervalo mínimo padrão da Pluggy, usada pelo Banco MCP. O Open Finance também tem limites mensais.
- **Privacidade:** guarde os nomes de quem pagou numa tabela com RLS que só o organizador leia. Não use a tabela `participantes`, que é pública. Não guarde CPF.
- **Acesso:** proteja a Edge Function com uma senha própria e deixe a chave `secret` do Supabase só dentro dela.
- **Primeiro, modo teste:** antes de deixar marcar sozinho, faça o agente só listar o que marcaria.

## 5. Pedido pronto para uma IA de programação

```
Neste projeto de bolão (Supabase + site estático), crie um agente que confere os PIX.
Siga docs/guia-banco-mcp.md: Edge Function do Supabase chamada pelo pg_cron a cada
10 minutos, lendo a API REST do Banco MCP e aplicando a tabela de regras da seção 3.
Comece em modo teste, sem marcar ninguém. Crie uma tabela privada para os PIX, visível
só para quem passa em eh_admin(), e uma seção no admin.html para eu confirmar os casos
em dúvida. A chave do banco fica só nos Secrets do Supabase. Teste as regras com dados
inventados antes de me entregar.
```

## 6. Quando o bolão acabar

1. Desligue o agendamento.
2. Desconecte o banco no Banco MCP ou cancele o consentimento no app do banco, em Open Finance.
3. Apague a chave na mcp.ai e no Supabase.
4. Apague os nomes de pagadores guardados.
