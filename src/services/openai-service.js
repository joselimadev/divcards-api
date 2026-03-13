const OPENAI_API_URL = "https://api.openai.com/v1/chat/completions";

function stripMarkdownFence(value) {
  return value
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
}

function isFlashcard(value) {
  return (
    value &&
    typeof value === "object" &&
    typeof value.word === "string" &&
    typeof value.description === "string" &&
    typeof value.useCase === "string"
  );
}

function normalizeFlashcards(payload) {
  if (Array.isArray(payload)) {
    return payload.filter(isFlashcard);
  }

  if (payload && typeof payload === "object" && Array.isArray(payload.cards)) {
    return payload.cards.filter(isFlashcard);
  }

  return [];
}

export async function generateFlashcards({ theme }) {
  const apiKey = process.env.OPENAI_API_KEY;
  const model = process.env.OPENAI_MODEL || "gpt-4o-mini";

  if (!apiKey) {
    throw new Error("OPENAI_API_KEY nao configurada.");
  }

  const prompt = [
    `Gere 5 palavras ou expressoes em ingles relacionadas ao tema "${theme}".`,
    'Retorne somente JSON valido no formato {"cards":[{"word":"...","description":"...","useCase":"..."}]}.',
    "word deve conter apenas a palavra ou expressao em ingles.",
    "description deve explicar em ingles o significado da palavra.",
    "useCase deve ser uma frase curta em ingles usando a palavra corretamente.",
    "Nao envie markdown, comentarios ou texto fora do JSON.",
  ].join(" ");

  const response = await fetch(OPENAI_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.8,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content:
            "Voce cria flashcards de vocabulario para estudo de ingles e responde apenas com JSON valido.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`Falha na OpenAI: ${response.status} ${errorBody}`);
  }

  const payload = await response.json();
  const message = payload.choices?.[0]?.message?.content;

  if (typeof message !== "string" || message.trim().length === 0) {
    throw new Error("A OpenAI nao retornou conteudo utilizavel.");
  }

  const parsed = JSON.parse(stripMarkdownFence(message));
  const cards = normalizeFlashcards(parsed).slice(0, 5);

  if (cards.length === 0) {
    throw new Error(
      "A OpenAI retornou um formato inesperado para os flashcards.",
    );
  }

  return cards;
}
