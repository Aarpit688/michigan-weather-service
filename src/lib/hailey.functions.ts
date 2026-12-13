import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { assistantInputSchema, assistantRequest, chatModels, DEFAULT_ASSISTANT_MODEL, modelCatalogSchema } from "./assistant-config";

// Schema for General Hailey Co-Pilot (Chat & Onboarding)
const inputSchema = assistantInputSchema;

export const getAssistantModels = createServerFn({ method: "GET" })
  .handler(async () => {
    const apiKey = process.env["GEMINI_API_KEY"];
    if (!apiKey) return { models: [], error: "The Gemini connection needs to be configured by the site owner." };
    try {
      const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models?pageSize=1000", {
        headers: { "x-goog-api-key": apiKey },
      });
      if (!response.ok) return { models: [], error: "Gemini model selection is temporarily unavailable. You can still try the default model." };
      const models = chatModels(modelCatalogSchema.parse(await response.json()));
      return { models, error: models.length ? null : "No text chat models were returned by Gemini." };
    } catch {
      return { models: [], error: "Could not load Gemini models. Try refreshing the model list." };
    }
  });

export const askHailey = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => inputSchema.parse(data))
  .handler(async ({ data }) => {
    const apiKey = process.env["GEMINI_API_KEY"];

    if (!apiKey) {
      return {
        answer:
          "MIWeather Assistant is unavailable until the site owner configures the Gemini connection.",
        error: true,
      };
    }

    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${data.model || DEFAULT_ASSISTANT_MODEL}:generateContent`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
          body: JSON.stringify(assistantRequest(data)),
        }
      );

      if (!response.ok) {
        if (response.status === 429) {
          return { answer: "Gemini's request limit has been reached. Please try again in a minute.", error: true };
        }
        return { answer: "The selected Gemini model could not answer. Try a model available to your account or check again later.", error: true };
      }

      const result = z.object({ candidates: z.array(z.object({ content: z.object({ parts: z.array(z.object({ text: z.string().optional() })) }).optional() })).optional() }).parse(await response.json());
      const answer = result.candidates?.[0]?.content?.parts.map((p) => p.text || "").join("").trim();
      return answer ? { answer, error: false } : { answer: "Gemini did not return an answer. Try a different question.", error: true };
    } catch {
      return { answer: "MIWeather Assistant could not connect. Your question is kept here so you can try again.", error: true };
    }
  });

// Schema for Staff Spotter Report Triage
const triageSchema = z.object({
  reportId: z.string(),
  kind: z.string(),
  measurement: z.string().optional().nullable(),
  locationLabel: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
  confirmedCount: z.number().default(0),
  doubtCount: z.number().default(0),
});

export const triageReportWithHailey = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => triageSchema.parse(data))
  .handler(async ({ data }) => {
    const apiKey = process.env["GEMINI_API_KEY"];

    if (!apiKey) {
      return {
        credibility: "Moderate",
        action: "verify_only",
        alertHeadline: null,
        explanation: "GEMINI_API_KEY is not configured in secrets. Manual staff review required.",
      };
    }

    const prompt = `You are MIWeather Assistant, Staff Operations Co-Pilot for Michigan Weather Authority.
Evaluate this incoming citizen/spotter storm report for Michigan:
- Report ID: ${data.reportId}
- Report Type: ${data.kind}
- Measurement / Size: ${data.measurement || "None specified"}
- Reported Location: ${data.locationLabel || "Michigan"}
- Community Feedback: ${data.confirmedCount} confirmations vs ${data.doubtCount} doubts
- Spotter Notes: ${data.notes || "None"}

Respond strictly with valid JSON with the following keys:
"credibility" ("High" | "Moderate" | "Suspicious"),
"action" ("verify_and_alert" | "verify_only" | "request_corroboration" | "dismiss"),
"alertHeadline" (a short 5-10 word headline if action is verify_and_alert, otherwise null),
"explanation" (2 concise sentences explaining why based on Michigan storm meteorology).`;

    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              responseMimeType: "application/json",
              temperature: 0.2,
            },
          }),
        }
      );

      if (!response.ok) {
        return {
          credibility: "Moderate",
          action: "verify_only",
          alertHeadline: null,
          explanation: "MIWeather Assistant could not connect to Gemini. Proceed with manual radar verification.",
        };
      }

      const resData = await response.json();
      const rawText = resData.candidates?.[0]?.content?.parts?.[0]?.text;
      return JSON.parse(rawText || "{}");
    } catch {
      return {
        credibility: "Moderate",
        action: "verify_only",
        alertHeadline: null,
        explanation: "MIWeather Assistant automated triage fallback: verify report against local radar reflectivity.",
      };
    }
  });
