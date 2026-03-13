# DIVCARDS-API

API para gerar flashcards de ingles usando a OpenAI.

## O que ela faz

Recebe um tema, consulta a OpenAI e retorna uma lista de objetos neste formato:

```json
{
  "theme": "travel",
  "cards": [
    {
      "word": "itinerary",
      "description": "roteiro de viagem",
      "useCase": "We finalized our itinerary before boarding the plane."
    }
  ],
  "generatedAt": "2026-03-13T00:00:00.000Z"
}
```

## Instalacao

```bash
pnpm install
```

## Configuracao

Crie um arquivo `.env` com base no `.env.example`.

Variaveis:

- `OPENAI_API_KEY`: chave da OpenAI
- `OPENAI_MODEL`: modelo usado na geracao
- `PORT`: porta da API
- `CORS_ORIGIN`: origem liberada para o frontend

## Executar em desenvolvimento

```bash
pnpm dev
```

## Executar em producao

```bash
pnpm start
```

## Endpoints

### `GET /health`

Retorna o status da API.

### `GET /api/flashcards`

Parametros:

- `theme` obrigatorio. Exemplo: `business`

Exemplo:

```bash
curl "http://localhost:8787/api/flashcards?theme=technology"
```
