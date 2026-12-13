import { describe, expect, it } from "vitest";
import { assistantInputSchema, assistantRequest, chatModels, modelCatalogSchema } from "./assistant-config";

describe("MIWeather Assistant", () => {
  it("keeps follow-up history before the current question", () => {
    const request = assistantRequest(assistantInputSchema.parse({ question: "And for boating?", history: [{ role: "user", text: "Explain a gale warning" }, { role: "model", text: "A gale warning describes strong winds." }] }));
    expect(request.contents.map((m) => m.parts[0]?.text)).toEqual(["Explain a gale warning", "A gale warning describes strong winds.", "And for boating?"]);
    expect(request.generationConfig.maxOutputTokens).toBe(350);
  });
  it("offers only text-capable Gemini models returned by the provider", () => {
    expect(chatModels(modelCatalogSchema.parse({ models: [
      { name: "models/gemini-test-flash", supportedGenerationMethods: ["generateContent"] },
      { name: "models/gemini-test-tts", supportedGenerationMethods: ["generateContent"] },
      { name: "models/gemini-embedding-test", supportedGenerationMethods: ["embedContent"] },
      { name: "models/other", supportedGenerationMethods: ["generateContent"] },
    ] })).map((m) => m.id)).toEqual(["gemini-test-flash"]);
  });
  it("rejects paths masquerading as model IDs", () => {
    expect(assistantInputSchema.safeParse({ question: "Hi", model: "../other?key=x" }).success).toBe(false);
  });
  it("limits conversation history", () => {
    expect(assistantInputSchema.safeParse({ history: Array.from({ length: 13 }, () => ({ role: "user", text: "Hello" })) }).success).toBe(false);
  });
  it("uses the chosen explanation style without claiming live access", () => {
    const request = assistantRequest(assistantInputSchema.parse({ question: "What is lake effect?", style: "checklist" }));
    expect(request.systemInstruction.parts[0]?.text).toContain("actionable checklist");
    expect(request.systemInstruction.parts[0]?.text).toContain("Never invent current observations");
  });
});