# Sentinela

Painel de alertas de monitoramento com regras de escalonamento. As ferramentas de monitoramento enviam eventos por webhook, o time assume e resolve os alertas em um quadro, e quem está na regra recebe um e-mail quando ninguém assume a tempo.

![Quadro de alertas](docs/alertas.jpg)

## O que faz

- **Agrupa repetições:** o mesmo problema soma ocorrências em um alerta só, em vez de abrir vários.
- **Escolhe a regra mais específica:** combina recurso (com `*`), trecho do problema e severidade mínima.
- **Escalona por e-mail:** avisa uma única vez, quando o prazo vence e ninguém assumiu.
- **Mostra tudo em um quadro:** abertos, assumidos e resolvidos nas últimas 24 horas, com busca e filtro.
- **Roda sem configurar nada:** sem SMTP, os e-mails ficam registrados como simulados.

## Tecnologias

| Parte | Tecnologias |
| --- | --- |
| API | NestJS 11, TypeScript, SQLite (`node:sqlite`), Nodemailer, class-validator |
| Interface | Angular 21 (signals, componentes standalone, formulários reativos), RxJS |
| Testes | Vitest |

## Como rodar

Precisa do Node.js 22.13 ou mais novo.

```bash
git clone https://github.com/rodriguera4k/sentinela.git
cd sentinela

cd web
npm install
npm run build

cd ../api
npm install
cp .env.example .env
npm run build
npm start
```

Abra http://localhost:3000 e clique em **Gerar alertas de exemplo**.

Para desenvolver a interface com recarga automática, deixe a API no ar e rode `npm start` dentro de `web` (http://localhost:4200).

## Enviar um alerta

```bash
curl -X POST http://localhost:3000/api/alertas/webhook \
  -H "Content-Type: application/json" \
  -d '{"origem":"grafana","recurso":"api-pagamentos","titulo":"Taxa de erro alta","severidade":"critica"}'
```

Severidades: `baixa`, `media`, `alta` e `critica`. Para resolver, envie o mesmo evento com `"situacao":"resolvido"`. Se `WEBHOOK_CHAVE` estiver definida, inclua o cabeçalho `x-api-key`.

## API

| Método | Rota | Descrição |
| --- | --- | --- |
| GET | `/api/alertas` | Alertas ativos e resolvidos nas últimas 24 horas |
| POST | `/api/alertas/webhook` | Recebe um evento |
| POST | `/api/alertas/:id/reconhecer` | Assume o alerta |
| POST | `/api/alertas/:id/resolver` | Resolve o alerta |
| GET, POST | `/api/regras` | Lista e cria regras |
| PUT, DELETE | `/api/regras/:id` | Edita e remove uma regra |
| GET | `/api/notificacoes` | Últimas 200 notificações |

As variáveis de ambiente estão explicadas em [`api/.env.example`](api/.env.example).

## Organização

```
api/src/alertas        ciclo de vida do alerta, webhook e escalonador
api/src/regras         cadastro e escolha da regra
api/src/notificacoes   mensagem e envio por SMTP
api/src/banco          acesso ao SQLite
web/src/app            quadro, regras e notificações
```

## Testes

```bash
cd api && npm test
cd ../web && npm test -- --watch=false
```

## Limitações

O painel não tem login. Por padrão a API só responde em `127.0.0.1`; para expor na rede, coloque um proxy com autenticação na frente.

## Licença

[MIT](LICENSE)
