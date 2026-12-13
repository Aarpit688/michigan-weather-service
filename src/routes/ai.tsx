import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Sparkles, ShieldAlert, BookOpen, Waves } from "lucide-react";
import { AssistantConversation } from "@/components/AssistantConversation";
import { MobileMenu } from "@/components/MobileMenu";

export const Route = createFileRoute("/ai")({
  head: () => ({ meta: [
    { title: "MIWeather Assistant — AI Weather Chat" },
    { name: "description", content: "Chat with MIWeather Assistant, choose a Gemini model, and understand Michigan weather with quick answers and practical checklists." },
    { property: "og:title", content: "MIWeather Assistant" },
    { property: "og:description", content: "Your Michigan weather, explained. Explore weather science, safer planning, and MIWeather with AI." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: AssistantPage,
});

function AssistantPage() {
  return <div className="relative z-10 min-h-screen">
    <header className="border-b border-border"><div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5"><Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-accent"><ArrowLeft className="h-4 w-4" />Back to MIWeather</Link><MobileMenu /></div></header>
    <main className="mx-auto max-w-6xl px-4 py-8 sm:py-12">
      <div className="mb-8"><p className="mb-3 inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.2em] text-accent"><Sparkles className="h-4 w-4" />A new way to explore</p><h1 className="font-display text-4xl sm:text-6xl">MIWeather Assistant</h1><p className="mt-4 max-w-2xl text-muted-foreground">Michigan know-how. Your choice of model. A conversation that goes beyond the forecast.</p></div>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_260px]">
        <div className="flex h-[min(850px,85dvh)] min-h-[560px] flex-col overflow-hidden rounded-xl border border-accent/25 bg-card shadow-xl"><AssistantConversation /></div>
        <aside aria-label="Assistant guide" className="space-y-5">
          <div className="rounded-xl border border-border bg-card p-5"><Sparkles className="mb-3 h-5 w-5 text-accent" /><h2 className="font-display text-xl">Make it yours</h2><p className="mt-2 text-sm leading-relaxed text-muted-foreground">Pick a model returned by your Gemini connection, choose a quick answer or a checklist, and add your city for local context.</p></div>
          <div className="rounded-xl border border-border bg-card p-5"><h2 className="font-display text-xl">Need live conditions?</h2><p className="mt-2 text-sm text-muted-foreground">The assistant explains; these pages show the latest available weather.</p><nav className="mt-4 flex flex-col gap-3 text-sm"><Link to="/alerts-map" className="inline-flex items-center gap-2 text-accent"><ShieldAlert className="h-4 w-4" />Active alerts</Link><Link to="/forecasts" className="inline-flex items-center gap-2 text-accent"><BookOpen className="h-4 w-4" />Forecasts</Link><Link to="/great-lakes" className="inline-flex items-center gap-2 text-accent"><Waves className="h-4 w-4" />Great Lakes</Link></nav></div>
          <p className="px-1 text-xs leading-relaxed text-muted-foreground">Powered by the site's existing Gemini API. Model availability and quotas depend on Google's account limits. No automatic model switching after a failed answer.</p>
        </aside>
      </div>
    </main>
  </div>;
}