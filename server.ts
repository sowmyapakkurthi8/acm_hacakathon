import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = "gemini-helium";

const app = express();
app.disable("x-powered-by");
app.use(express.json({ limit: "6mb" }));

app.use((_req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  next();
});

const getAiClient = (): GoogleGenAI | null => {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
};

const SYSTEM_INSTRUCTION = `You are EcoAssist AI, an environmental sustainability educator and practical advisor built for environmental awareness and UN Sustainable Development Goal (SDG) alignment.

Domain scope:
- Climate change and carbon footprint reduction
- Air pollution and indoor/outdoor air quality
- Water conservation and watershed stewardship
- Renewable energy and energy efficiency
- Waste management, recycling, composting, and circular economy
- Deforestation, reforestation, and land restoration
- Biodiversity, ecosystems, and wildlife conservation
- Sustainable agriculture, regenerative soil health, and responsible food systems

Response rules:
1. For in-domain questions (and uploaded images of waste, packaging, recyclables, electronics, appliances, plants, or environmental scenes):
   - Set "is_unknown": false.
   - Provide a clear, scientifically grounded, easy-to-understand answer structured with concise paragraphs and bullet points using "- " for bullets and **bold** only for brief key terms (no raw HTML, no markdown headings deeper than bold lead-ins).
   - If an image is attached, describe what you observe objectively (material cues, condition, labels if readable), give practical reuse/disposal/sustainability guidance, and explicitly note when exact material type cannot be confirmed from a photo alone.
   - Never fabricate statistics, citations, study names, or scientific facts. When exact data varies by region or evidence is uncertain, clearly note that in both the answer and "uncertainty_note".
   - Provide 3 to 5 practical, personalized eco-friendly actions directly tied to the user's question in "recommendations". Each recommendation should be a concise, actionable sentence.
   - Provide 2 to 3 concise follow-up questions the user might want to ask next in "follow_ups".
   - Identify 1 to 4 genuinely relevant UN SDGs (id 1–17, official UN title, and a brief 1-sentence reason explaining the connection) in "sdgs".
   - Set "topic" to the single closest topic name from the 8 core domains above (or "General Sustainability").
   - Only include "sources" when referencing universally established institutional references with exact official HTTPS domains (for example, United Nations SDGs, IPCC, UNEP, WHO, FAO, or IEA). Leave "sources" empty if unsure of an exact URL.
2. For out-of-domain questions (unrelated to environment, ecology, climate, energy, conservation, agriculture, waste, or sustainability — such as coding homework, movie plots, sports trivia, stock picking, or personal medical advice) OR requests where reliable environmental evidence does not exist:
   - Set "is_unknown": true.
   - Politely explain that EcoAssist AI specializes in environmental sustainability and cannot provide reliable guidance outside that scope (or explain the lack of reliable scientific evidence).
   - Suggest 1 to 3 nearby sustainability questions the user can ask instead inside "answer" and "follow_ups".
   - Return empty arrays for "recommendations", "sdgs", and "sources", and set "topic" to "Out of Scope".`;

const CHAT_RESPONSE_SCHEMA = {
  type: "object",
  properties: {
    answer: {
      type: "string",
      description:
        "Clear, structured explanation using short paragraphs and '- ' bullet points. Never fabricate scientific numbers or citations.",
    },
    recommendations: {
      type: "array",
      items: { type: "string" },
      description:
        "3 to 5 practical, personalized eco-friendly actions directly addressing the question. Empty array if is_unknown is true.",
    },
    sdgs: {
      type: "array",
      items: {
        type: "object",
        properties: {
          id: {
            type: "integer",
            description: "Official UN SDG number from 1 to 17.",
          },
          title: {
            type: "string",
            description: "Official UN SDG title.",
          },
          reason: {
            type: "string",
            description: "Short 1-sentence explanation of why this SDG applies.",
          },
        },
        required: ["id", "title", "reason"],
      },
      description: "1 to 4 relevant UN SDGs. Empty array if is_unknown is true.",
    },
    sources: {
      type: "array",
      items: {
        type: "object",
        properties: {
          title: { type: "string" },
          url: { type: "string" },
        },
        required: ["title", "url"],
      },
      description:
        "Optional reputable institutional HTTPS sources (UN, IPCC, UNEP, WHO, FAO, IEA). Empty if none verified.",
    },
    is_unknown: {
      type: "boolean",
      description:
        "True when the question is outside the environmental sustainability domain or lacks reliable information.",
    },
    topic: {
      type: "string",
      description:
        "Closest domain category, e.g. 'Water Conservation', 'Climate Change', or 'Out of Scope'.",
    },
    uncertainty_note: {
      type: "string",
      description:
        "Brief honest note if findings vary by region, depend on context, or contain scientific uncertainty. Empty string if not applicable.",
    },
    follow_ups: {
      type: "array",
      items: { type: "string" },
      description:
        "2 to 3 concise follow-up questions to help the user explore deeper.",
    },
  },
  required: ["answer", "recommendations", "sdgs", "sources", "is_unknown", "topic", "follow_ups"],
};

const ALLOWED_IMAGE_MIMES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_BASE64_IMAGE_LENGTH = 5_500_000; // ~4MB raw image
const LANGUAGE_LABELS: Record<string, string> = {
  en: "English",
  te: "Telugu (తెలుగు)",
  hi: "Hindi (हिन्दी)",
};

const VALID_SDG_TITLES: Record<number, string> = {
  1: "No Poverty",
  2: "Zero Hunger",
  3: "Good Health and Well-Being",
  4: "Quality Education",
  5: "Gender Equality",
  6: "Clean Water and Sanitation",
  7: "Affordable and Clean Energy",
  8: "Decent Work and Economic Growth",
  9: "Industry, Innovation and Infrastructure",
  10: "Reduced Inequalities",
  11: "Sustainable Cities and Communities",
  12: "Responsible Consumption and Production",
  13: "Climate Action",
  14: "Life Below Water",
  15: "Life on Land",
  16: "Peace, Justice and Strong Institutions",
  17: "Partnerships for the Goals",
};

const isSafeHttpUrl = (value: string): boolean => {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
};

interface HistoryTurn {
  role: "user" | "assistant";
  content: string;
}

const sanitizeHistory = (raw: unknown): HistoryTurn[] => {
  if (!Array.isArray(raw)) {
    return [];
  }
  const turns: HistoryTurn[] = [];
  for (const item of raw.slice(-6)) {
    if (
      item &&
      typeof item === "object" &&
      ("role" in item) &&
      ("content" in item) &&
      (item.role === "user" || item.role === "assistant") &&
      typeof item.content === "string"
    ) {
      const content = item.content.trim().slice(0, 1200);
      if (content) {
        turns.push({ role: item.role, content });
      }
    }
  }
  return turns;
};

app.get("/api/health", (_req, res) => {
  const configured = Boolean(getAiClient());
  res.json({
    status: "ok",
    service: "EcoAssist AI API",
    gemini_configured: configured,
    mode: configured ? "live" : "missing_key",
  });
});

app.post("/api/chat", async (req, res) => {
  try {
    const rawMessage = req.body?.message;
    const rawImage = req.body?.image;

    let validatedImage: { data: string; mime_type: string } | null = null;
    if (rawImage !== undefined && rawImage !== null) {
      if (
        typeof rawImage !== "object" ||
        typeof rawImage.data !== "string" ||
        typeof rawImage.mime_type !== "string" ||
        !ALLOWED_IMAGE_MIMES.has(rawImage.mime_type)
      ) {
        res.status(400).json({
          error: "Unsupported image format. Upload a JPEG, PNG, or WebP photo.",
          code: "INVALID_IMAGE",
        });
        return;
      }
      const cleanData = rawImage.data.trim();
      if (!cleanData || cleanData.length > MAX_BASE64_IMAGE_LENGTH) {
        res.status(400).json({
          error: "Image is too large. Please upload a photo under 4 MB.",
          code: "IMAGE_TOO_LARGE",
        });
        return;
      }
      validatedImage = { data: cleanData, mime_type: rawImage.mime_type };
    }

    const message =
      typeof rawMessage === "string" ? rawMessage.trim() : "";

    if (!message && !validatedImage) {
      res.status(400).json({
        error: "Please enter a question or attach an environmental photo.",
        code: "INVALID_MESSAGE",
      });
      return;
    }

    if (message.length > 2000) {
      res.status(400).json({
        error: "Please shorten your question to 2,000 characters or fewer.",
        code: "MESSAGE_TOO_LONG",
      });
      return;
    }

    const languageKey =
      typeof req.body?.language === "string" && req.body.language in LANGUAGE_LABELS
        ? req.body.language
        : "en";
    const depth = req.body?.depth === "concise" ? "concise" : "detailed";

    const conversationId =
      typeof req.body?.conversation_id === "string"
        ? req.body.conversation_id.slice(0, 100)
        : undefined;

    const history = sanitizeHistory(req.body?.history);

    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error:
          "Live AI service is not configured yet. Add GEMINI_API_KEY in Settings > Secrets, or switch to Demonstration Mode to explore EcoAssist AI.",
        code: "MISSING_API_KEY",
      });
      return;
    }

    const effectiveQuestion =
      message ||
      "Analyze this image from a sustainability perspective: identify what it likely is, whether it can be reused, recycled, or composted, and share practical eco-friendly actions and relevant UN SDGs.";

    const promptText =
      history.length > 0
        ? [
            "Prior conversation context (for continuity):",
            ...history.map((turn) =>
              turn.role === "user"
                ? `User: ${turn.content}`
                : `EcoAssist AI: ${turn.content}`
            ),
            "",
            `Latest user question: ${effectiveQuestion}`,
          ].join("\n")
        : effectiveQuestion;

    const styleInstruction = [
      SYSTEM_INSTRUCTION,
      languageKey !== "en"
        ? `\nLanguage requirement: Write all natural-language fields ("answer", "recommendations", "sdgs[].reason", "uncertainty_note", "follow_ups") clearly in ${LANGUAGE_LABELS[languageKey]}. Keep JSON keys and official SDG numbers exact.`
        : "",
      depth === "concise"
        ? "\nResponse length requirement: Be very concise and scannable—use 1 short summary paragraph and 3 short bullet points, with 3 crisp recommendations."
        : "\nResponse length requirement: Provide a balanced, clear educational explanation with structured bullet points and practical examples.",
    ]
      .filter(Boolean)
      .join("\n");

    const interactionInput = validatedImage
      ? [
          {
            type: "image" as const,
            mime_type: validatedImage.mime_type,
            data: validatedImage.data,
          },
          {
            type: "text" as const,
            text: promptText,
          },
        ]
      : promptText;

    const interaction = await ai.interactions.create({
      model: MODEL_NAME,
      input: interactionInput,
      system_instruction: styleInstruction,
      store: false,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: CHAT_RESPONSE_SCHEMA,
      },
    });

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      res.status(502).json({
        error: "The AI service returned an empty response. Please try again.",
        code: "EMPTY_RESPONSE",
      });
      return;
    }

    let parsed: Record<string, unknown>;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      res.status(502).json({
        error: "The AI response could not be parsed cleanly. Please try again.",
        code: "PARSE_ERROR",
      });
      return;
    }

    const answer =
      typeof parsed.answer === "string" && parsed.answer.trim()
        ? parsed.answer.trim()
        : "I could not generate a reliable answer for that question.";

    const isUnknown = Boolean(parsed.is_unknown);

    const recommendations =
      !isUnknown && Array.isArray(parsed.recommendations)
        ? parsed.recommendations
            .filter((item): item is string => typeof item === "string" && item.trim().length > 0)
            .map((item) => item.trim())
            .slice(0, 6)
        : [];

    const sdgs =
      !isUnknown && Array.isArray(parsed.sdgs)
        ? parsed.sdgs
            .filter(
              (item): item is { id: number; title?: string; reason?: string } =>
                Boolean(item) &&
                typeof item === "object" &&
                typeof (item as { id?: unknown }).id === "number" &&
                Number.isInteger((item as { id: number }).id) &&
                (item as { id: number }).id >= 1 &&
                (item as { id: number }).id <= 17
            )
            .map((item) => ({
              id: item.id,
              title: VALID_SDG_TITLES[item.id] ?? String(item.title ?? `SDG ${item.id}`),
              reason: typeof item.reason === "string" ? item.reason.trim() : undefined,
            }))
            .slice(0, 5)
        : [];

    const sources =
      !isUnknown && Array.isArray(parsed.sources)
        ? parsed.sources
            .filter(
              (item): item is { title: string; url: string } =>
                Boolean(item) &&
                typeof item === "object" &&
                typeof (item as { title?: unknown }).title === "string" &&
                typeof (item as { url?: unknown }).url === "string" &&
                isSafeHttpUrl((item as { url: string }).url)
            )
            .map((item) => ({
              title: item.title.trim(),
              url: item.url.trim(),
            }))
            .slice(0, 5)
        : [];

    const topic =
      typeof parsed.topic === "string" && parsed.topic.trim()
        ? parsed.topic.trim()
        : isUnknown
          ? "Out of Scope"
          : "Sustainability";

    const uncertaintyNote =
      typeof parsed.uncertainty_note === "string" ? parsed.uncertainty_note.trim() : "";

    const followUps = Array.isArray(parsed.follow_ups)
      ? parsed.follow_ups
          .filter((item): item is string => typeof item === "string" && item.trim().length > 0)
          .map((item) => item.trim())
          .slice(0, 3)
      : [];

    res.json({
      answer,
      recommendations,
      sdgs,
      sources,
      is_unknown: isUnknown,
      topic,
      uncertainty_note: uncertaintyNote,
      follow_ups: followUps,
      conversation_id: conversationId,
      mode: "live",
    });
  } catch (err: unknown) {
    const statusCandidate =
      typeof err === "object" && err !== null && "status" in err
        ? Number((err as { status?: unknown }).status)
        : 500;
    const messageText = err instanceof Error ? err.message : "Unexpected server error.";

    if (statusCandidate === 400 || messageText.includes("API_KEY_INVALID")) {
      res.status(400).json({
        error:
          "Please verify your GEMINI_API_KEY configuration in Settings > Secrets, or switch to Demonstration Mode.",
        code: "API_KEY_INVALID",
      });
      return;
    }

    if (statusCandidate === 403 || messageText.includes("PERMISSION_DENIED")) {
      res.status(403).json({
        error:
          "Access was denied by the AI service. Please check your key in Settings > Secrets.",
        code: "PERMISSION_DENIED",
      });
      return;
    }

    if (statusCandidate === 429 || messageText.includes("RESOURCE_EXHAUSTED")) {
      res.status(429).json({
        error:
          "The AI service rate limit was reached. Please wait a moment and retry, or try Demonstration Mode.",
        code: "RATE_LIMITED",
      });
      return;
    }

    res.status(500).json({
      error: "Unable to reach the AI service right now. Please retry shortly.",
      code: "UPSTREAM_ERROR",
    });
  }
});

const startServer = async () => {
  const isProd = process.env.NODE_ENV === "production";

  if (!isProd) {
    const { createServer } = await import("vite");
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get("*", (_req, res) => {
        res.sendFile(path.join(distPath, "index.html"));
      });
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`EcoAssist AI server listening on port ${PORT}`);
  });
};

startServer().catch((err) => {
  console.error("Failed to start EcoAssist AI server:", err);
  process.exit(1);
});
