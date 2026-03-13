import "dotenv/config";
import cors from "cors";
import express from "express";
import { generateFlashcards } from "./services/openai-service.js";

const app = express();
const port = Number.parseInt(process.env.PORT || "8787", 10);
const corsOrigin = process.env.CORS_ORIGIN || "*";

app.use(cors({ origin: corsOrigin === "*" ? true : corsOrigin }));
app.use(express.json());

app.get("/health", (_request, response) => {
  response.json({ status: "ok" });
});

app.get("/api/flashcards", async (request, response) => {
  const rawTheme =
    typeof request.query.theme === "string" ? request.query.theme : "";
  const theme = rawTheme.trim();

  if (!theme) {
    response.status(400).json({
      error:
        "Informe um tema em `theme`, por exemplo: `/api/flashcards?theme=travel`.",
    });
    return;
  }

  try {
    const cards = await generateFlashcards({ theme });

    response.json({
      theme,
      cards,
      generatedAt: new Date().toISOString(),
    });
  } catch (error) {
    response.status(500).json({
      error:
        error instanceof Error
          ? error.message
          : "Falha inesperada ao gerar flashcards.",
    });
  }
});

app.listen(port, () => {
  console.log(`divcards-api rodando em http://localhost:${port}`);
});
