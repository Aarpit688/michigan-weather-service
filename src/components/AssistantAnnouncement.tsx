import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Sparkles } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { HaileyOnboarding } from "@/components/HaileyOnboarding";

const ANNOUNCEMENT_KEY = "miweather_assistant_5_2_seen";
export function AssistantAnnouncement() {
  const [open, setOpen] = useState(false);
  const [checked, setChecked] = useState(false);
  useEffect(() => {
    try { setOpen(localStorage.getItem(ANNOUNCEMENT_KEY) !== "true"); } catch { setOpen(true); }
    setChecked(true);
  }, []);
  function dismiss() {
    try { localStorage.setItem(ANNOUNCEMENT_KEY, "true"); } catch { /* Dismiss for this visit if storage is unavailable. */ }
    setOpen(false);
  }
  return <>
    <Dialog open={open} onOpenChange={(next) => { if (!next) dismiss(); }}>
      <DialogContent className="max-w-[calc(100vw-2rem)] sm:max-w-lg">
        <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-accent/30 bg-accent/10 text-accent"><Sparkles className="h-7 w-7" /></div>
        <DialogHeader><DialogTitle className="font-display text-3xl">MIWeather Assistant is here.</DialogTitle><DialogDescription className="pt-2 leading-relaxed">Hailey has a new name and a new home. Chat about Michigan weather, choose your Gemini model, and get quick explanations or practical checklists on the new AI page.</DialogDescription></DialogHeader>
        <div className="flex flex-wrap gap-3"><Link to="/ai" onClick={dismiss} className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">Meet the Assistant</Link><button type="button" onClick={dismiss} className="rounded-lg border border-border px-4 py-2 text-sm">Maybe later</button></div>
      </DialogContent>
    </Dialog>
    {checked && !open && <HaileyOnboarding />}
  </>;
}