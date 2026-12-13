import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Copy, Send, Sparkles, Trash2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { askHailey, getAssistantModels } from "@/lib/hailey.functions";
import { DEFAULT_ASSISTANT_MODEL } from "@/lib/assistant-config";

type Message = { role: "user" | "model"; text: string; error?: boolean };
const PROMPTS = [
  { title: "Commute smarter", text: "What should I check before a winter commute in Michigan?" },
  { title: "Understand alerts", text: "Explain the difference between a watch, a warning, and an advisory." },
  { title: "Great Lakes guide", text: "How do wind and waves affect Great Lakes boating safety?" },
  { title: "Lake-effect explained", text: "Explain how lake-effect snow forms and why bands shift." },
];

export function AssistantConversation({ compact = false }: { compact?: boolean }) {
  const ask = useServerFn(askHailey);
  const loadModels = useServerFn(getAssistantModels);
  const models = useQuery({ queryKey: ["assistant-models"], queryFn: () => loadModels(), staleTime: 300_000, retry: false });
  const [model, setModel] = useState(DEFAULT_ASSISTANT_MODEL);
  const [style, setStyle] = useState<"brief" | "explain" | "checklist">("brief");
  const [location, setLocation] = useState("");
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [copied, setCopied] = useState<number | null>(null);
  const end = useRef<HTMLDivElement>(null);
  const send = useMutation({
    mutationFn: (question: string) => ask({ data: {
      question, model, style, city: location,
      history: messages.filter((m) => !m.error).slice(-12).map(({ role, text }) => ({ role, text })),
    } }),
    onSuccess: (result) => {
      setMessages((prev) => [...prev, { role: "model", text: result.answer, error: result.error }]);
    },
    onError: () => {
      setMessages((prev) => [...prev, { role: "model", text: "The assistant could not connect. Your question is still below; try again when you're ready.", error: true }]);
    },
  });
  useEffect(() => { end.current?.scrollIntoView({ block: "nearest", behavior: "instant" }); }, [messages, send.isPending]);
  useEffect(() => {
    const available = models.data?.models;
    if (available?.length && !available.some((m) => m.id === DEFAULT_ASSISTANT_MODEL)) setModel(available[0]?.id || DEFAULT_ASSISTANT_MODEL);
  }, [models.data]);

  function submit(text: string) {
    const question = text.trim();
    if (!question || send.isPending || question.length > 1000) return;
    setMessages((prev) => [...prev, { role: "user", text: question }]);
    setInput("");
    send.mutate(question);
  }
  const availableModels = models.data?.models || [];
  const lastError = messages[messages.length - 1]?.error;

  return (
    <section aria-label="Assistant conversation" className="flex min-h-0 flex-1 flex-col">
      <div className={`grid gap-3 border-b border-border p-4 ${compact ? "grid-cols-2" : "sm:grid-cols-3"}`}>
        <label className="min-w-0 text-xs text-muted-foreground">Gemini model
          <select aria-label="Gemini model" disabled={send.isPending} value={model} onChange={(e) => setModel(e.target.value)} className="mt-1 block w-full rounded-md border border-input bg-background p-2 text-foreground">
            {!availableModels.some((m) => m.id === model) && <option value={model}>Default · {model}</option>}
            {availableModels.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
          </select>
        </label>
        <label className="text-xs text-muted-foreground">Answer style
          <select aria-label="Answer style" disabled={send.isPending} value={style} onChange={(e) => { if (e.target.value === "brief" || e.target.value === "explain" || e.target.value === "checklist") setStyle(e.target.value); }} className="mt-1 block w-full rounded-md border border-input bg-background p-2 text-foreground">
            <option value="brief">Quick answer</option><option value="explain">Explain it</option><option value="checklist">Action checklist</option>
          </select>
        </label>
        {!compact && <label className="text-xs text-muted-foreground">Michigan location (optional)
          <input aria-label="Michigan location" maxLength={120} disabled={send.isPending} value={location} onChange={(e) => setLocation(e.target.value)} placeholder="City or county" className="mt-1 block w-full rounded-md border border-input bg-background p-2 text-foreground" />
        </label>}
      </div>
      {(models.data?.error || models.isError) && <div className="flex items-center justify-between gap-2 px-4 py-2 text-xs text-muted-foreground"><span>{models.data?.error || "Model list could not load."}</span><button type="button" aria-label="Refresh models" onClick={() => models.refetch()}><RefreshCw className="h-4 w-4" /></button></div>}
      <div role="log" aria-label="Chat messages" aria-live="polite" className={`min-h-0 flex-1 space-y-5 overflow-y-auto p-4 ${compact ? "text-sm" : "sm:p-6"}`}>
        {messages.length === 0 && <div className={`mx-auto w-full ${compact ? "" : "max-w-2xl py-8"}`}>
          <Sparkles className="mb-4 h-8 w-8 text-accent" />
          <h2 className="font-display text-2xl">Your Michigan weather, explained.</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">Ask about weather science, safer planning, or finding your way around MIWeather. Follow-up questions stay in context during this conversation.</p>
          <div className={`mt-5 grid gap-2 ${compact ? "" : "sm:grid-cols-2"}`}>
            {PROMPTS.map((p) => <button type="button" key={p.title} disabled={send.isPending} onClick={() => submit(p.text)} className="rounded-lg border border-border bg-secondary/40 p-3 text-left text-sm transition-colors hover:border-accent hover:bg-accent/10"><span className="font-semibold">{p.title}</span><span className="mt-1 block text-xs text-muted-foreground">{p.text}</span></button>)}
          </div>
        </div>}
        {messages.map((m, i) => <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
          <div className={`max-w-[92%] rounded-xl p-4 ${m.role === "user" ? "bg-primary text-primary-foreground" : "border border-border bg-secondary/40"}`}>
            <p className="mb-2 text-[10px] font-semibold uppercase tracking-widest opacity-70">{m.role === "user" ? "You" : "MIWeather Assistant"}</p>
            <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">{m.text}</p>
            {m.role === "model" && !m.error && <button type="button" className="mt-3 inline-flex items-center gap-1 text-xs text-muted-foreground" aria-label={`Copy answer ${i + 1}`} onClick={async () => { try { await navigator.clipboard.writeText(m.text); setCopied(i); } catch { setCopied(null); } }}><Copy className="h-3 w-3" />{copied === i ? "Copied" : "Copy answer"}</button>}
          </div>
        </div>)}
        {send.isPending && <p role="status" className="flex items-center gap-2 text-sm text-accent"><Sparkles className="h-4 w-4" />MIWeather Assistant is thinking…</p>}
        <div ref={end} />
      </div>
      <div className="border-t border-border p-4">
        {messages.length > 0 && <div className="mb-3 flex items-center justify-between gap-2 text-xs text-muted-foreground"><span>Conversation stays here until you leave or clear it.</span><button type="button" disabled={send.isPending} aria-label="Clear conversation" className="inline-flex shrink-0 items-center gap-1 disabled:opacity-50" onClick={() => { setMessages([]); send.reset(); setCopied(null); }}><Trash2 className="h-3 w-3" />Clear</button></div>}
        {lastError && <button type="button" className="mb-3 text-sm text-accent underline" onClick={() => { const previous = [...messages].reverse().find((m) => m.role === "user"); if (previous) setInput(previous.text); }}>Restore last question</button>}
        <form onSubmit={(e) => { e.preventDefault(); submit(input); }} className="flex items-end gap-2">
          <textarea aria-label="Message MIWeather Assistant" placeholder="Ask MIWeather Assistant…" rows={compact ? 2 : 3} maxLength={1000} value={input} onChange={(e) => setInput(e.target.value)} className="min-w-0 flex-1 resize-none rounded-lg border border-input bg-background p-3 text-sm focus-visible:outline-2 focus-visible:outline-ring" />
          <Button type="submit" disabled={send.isPending || !input.trim()} aria-label="Send message"><Send className="h-4 w-4" /><span className="sr-only">Send</span></Button>
        </form>
        <p className="mt-2 text-[10px] leading-relaxed text-muted-foreground">AI can make mistakes. No automatic live weather access. Check official alerts and forecasts. Messages go to Google Gemini; don't include private information.</p>
      </div>
    </section>
  );
}