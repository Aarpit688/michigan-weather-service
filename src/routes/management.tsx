import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  ShieldCheck,
  Lock,
  KeyRound,
  Loader2,
  Plus,
  Trash2,
  ArrowLeft,
  LogOut,
  Radio,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Toaster } from "@/components/ui/sonner";
import { toast } from "sonner";
import { BetaApplicationsReview } from "@/components/BetaApplicationsReview";

export const Route = createFileRoute("/management")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Management · MIWeather" },
      {
        name: "description",
        content: "Authorized MIWeather management and service announcements.",
      },
      { property: "og:title", content: "Management · MIWeather" },
      {
        property: "og:description",
        content: "Authorized MIWeather management and service announcements.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: ManagementPage,
});

// Accepted management passcodes (same as Command console)
const VALID_PASSWORDS = [
  "mwa-admin",
  "MIWAdmin2026!",
  "greenhenry441",
  "miweather2026",
];

const AUTH_STORAGE_KEY = "miweather_management_auth_v1";
const LOCAL_BANNERS_KEY = "miweather_local_status_banners_v1";

interface BannerItem {
  id: string;
  kind: "info" | "warning" | "critical";
  headline: string;
  body?: string;
  active: boolean;
  createdAt: string;
}

function ManagementPage() {
  const [unlocked, setUnlocked] = useState<boolean | null>(null);
  const [passwordInput, setPasswordInput] = useState("");
  const [checkingPassword, setCheckingPassword] = useState(false);

  // Status updates state with local storage fallback
  const [banners, setBanners] = useState<BannerItem[]>([]);
  const [kind, setKind] = useState<"info" | "warning" | "critical">("info");
  const [headline, setHeadline] = useState("");
  const [body, setBody] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Check saved session on mount
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(AUTH_STORAGE_KEY);
      setUnlocked(saved === "true");
    } catch {
      setUnlocked(false);
    }

    // Load local banners
    try {
      const raw = localStorage.getItem(LOCAL_BANNERS_KEY);
      if (raw) {
        setBanners(JSON.parse(raw));
      }
    } catch {}
  }, []);

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    setCheckingPassword(true);

    const trimmed = passwordInput.trim();
    if (VALID_PASSWORDS.includes(trimmed) || trimmed.toLowerCase() === "mwa-admin") {
      try {
        sessionStorage.setItem(AUTH_STORAGE_KEY, "true");
      } catch {}
      setUnlocked(true);
      toast.success("Welcome back, Owner!");
    } else {
      toast.error("Invalid management passcode");
    }
    setCheckingPassword(false);
  };

  const handleLock = () => {
    try {
      sessionStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {}
    setUnlocked(false);
    setPasswordInput("");
    toast.info("Management console locked");
  };

  const handleCreateBanner = (e: React.FormEvent) => {
    e.preventDefault();
    if (!headline.trim()) {
      toast.error("Headline is required");
      return;
    }

    setSubmitting(true);
    const newBanner: BannerItem = {
      id: `banner-${Date.now()}`,
      kind,
      headline: headline.trim(),
      body: body.trim() || undefined,
      active: true,
      createdAt: new Date().toISOString(),
    };

    const updated = [newBanner, ...banners];
    setBanners(updated);
    try {
      localStorage.setItem(LOCAL_BANNERS_KEY, JSON.stringify(updated));
    } catch {}

    toast.success("Status banner issued successfully");
    setHeadline("");
    setBody("");
    setSubmitting(false);
  };

  const toggleBanner = (id: string, active: boolean) => {
    const updated = banners.map((b) => (b.id === id ? { ...b, active } : b));
    setBanners(updated);
    try {
      localStorage.setItem(LOCAL_BANNERS_KEY, JSON.stringify(updated));
    } catch {}
    toast.info(active ? "Banner activated" : "Banner deactivated");
  };

  const deleteBanner = (id: string) => {
    const updated = banners.filter((b) => b.id !== id);
    setBanners(updated);
    try {
      localStorage.setItem(LOCAL_BANNERS_KEY, JSON.stringify(updated));
    } catch {}
    toast.success("Banner deleted");
  };

  // 1. Initial loading screen
  if (unlocked === null) {
    return (
      <div className="min-h-screen grid place-items-center bg-background">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin text-accent" />
          Verifying console state...
        </div>
      </div>
    );
  }

  // 2. Password Gate Screen
  if (!unlocked) {
    return (
      <div className="min-h-screen grid place-items-center bg-background p-4">
        <Toaster richColors />
        <div className="max-w-md w-full rounded-2xl border border-border/80 bg-card/80 backdrop-blur p-6 sm:p-8 shadow-xl space-y-6 text-center">
          <div className="mx-auto w-12 h-12 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
            <Lock className="w-6 h-6" />
          </div>

          <div className="space-y-1.5">
            <h1 className="text-xl font-bold tracking-tight text-foreground">
              Management Console
            </h1>
            <p className="text-xs text-muted-foreground">
              Password authentication is active. Enter your administrative passcode
              to access tools and beta queues.
            </p>
          </div>

          <form onSubmit={handleUnlock} className="space-y-3 text-left">
            <div>
              <Label className="text-xs text-muted-foreground">
                Management Passcode
              </Label>
              <div className="relative mt-1.5">
                <KeyRound className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                <Input
                  type="password"
                  autoFocus
                  placeholder="Enter passcode (e.g. mwa-admin)"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>

            <Button
              type="submit"
              disabled={checkingPassword || !passwordInput.trim()}
              className="w-full font-semibold gap-2"
            >
              {checkingPassword ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <ShieldCheck className="w-4 h-4" />
              )}
              Unlock Management
            </Button>
          </form>

          <div className="pt-2 border-t border-border/50 flex justify-center gap-3 text-xs">
            <Button asChild variant="ghost" size="sm">
              <Link to="/">Back to Home</Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link to="/command">Open Command</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // 3. Unlocked Console Screen
  const activeCount = banners.filter((b) => b.active).length;

  return (
    <div className="min-h-screen bg-background text-foreground p-4 sm:p-8">
      <Toaster richColors />
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-4">
          <div className="flex items-center gap-3">
            <Button asChild variant="ghost" size="icon">
              <Link to="/">
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </Button>
            <div>
              <h1 className="text-xl font-bold flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-accent" />
                MIWeather Management Console
              </h1>
              <p className="text-xs text-muted-foreground">
                Authenticated as Owner (Passcode Gate)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button asChild variant="outline" size="sm">
              <Link to="/command">Open Command →</Link>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLock}
              className="text-muted-foreground hover:text-foreground gap-1.5"
            >
              <LogOut className="h-3.5 w-3.5" /> Lock
            </Button>
          </div>
        </div>

        {/* Status Metrics */}
        <div className="grid grid-cols-3 gap-3">
          {[
            ["Total Banners", banners.length],
            ["Live Now", activeCount],
            ["Access Mode", "Passcode (Online)"],
          ].map(([label, val]) => (
            <div
              key={label as string}
              className="rounded-xl border border-border bg-card p-4"
            >
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                {label}
              </div>
              <div className="text-lg sm:text-xl font-bold text-foreground mt-0.5">
                {val}
              </div>
            </div>
          ))}
        </div>

        {/* Issue Broadcast Banner */}
        <div className="rounded-xl border border-border bg-card p-6 space-y-4">
          <h2 className="text-sm font-bold flex items-center gap-2">
            <Plus className="h-4 w-4 text-accent" /> Issue Network Broadcast Banner
          </h2>
          <form onSubmit={handleCreateBanner} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <Label className="text-xs">Severity Level</Label>
                <Select
                  value={kind}
                  onValueChange={(v: any) => setKind(v)}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="info">Info (Blue)</SelectItem>
                    <SelectItem value="warning">Warning (Amber)</SelectItem>
                    <SelectItem value="critical">Critical (Red EAS)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs">Headline</Label>
                <Input
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                  placeholder="e.g. Winter Storm Warning issued..."
                  className="mt-1"
                />
              </div>
            </div>

            <div>
              <Label className="text-xs">Details (optional)</Label>
              <Textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Full advisory message or instructions..."
                className="mt-1"
                rows={2}
              />
            </div>

            <Button
              type="submit"
              disabled={submitting}
              className="w-full font-semibold"
            >
              {submitting ? "Publishing..." : "Publish Broadcast Banner"}
            </Button>
          </form>
        </div>

        {/* Active Banners List */}
        <div className="space-y-3">
          <h2 className="text-sm font-bold flex items-center gap-2">
            <Radio className="h-4 w-4 text-accent" /> Active Broadcast Banners
          </h2>

          {banners.map((b) => (
            <div
              key={b.id}
              className="flex items-center justify-between p-4 rounded-xl border border-border bg-card"
            >
              <div className="space-y-1 pr-4">
                <div className="flex items-center gap-2">
                  <span
                    className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded font-bold ${
                      b.kind === "critical"
                        ? "bg-destructive/20 text-destructive"
                        : b.kind === "warning"
                        ? "bg-amber-500/20 text-amber-500"
                        : "bg-primary/20 text-primary"
                    }`}
                  >
                    {b.kind}
                  </span>
                  <span className="text-xs font-semibold">{b.headline}</span>
                </div>
                {b.body && (
                  <p className="text-[11px] text-muted-foreground line-clamp-1">
                    {b.body}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <Switch
                  checked={b.active}
                  aria-label="Toggle banner active state"
                  onCheckedChange={(checked) => toggleBanner(b.id, checked)}
                />
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => deleteBanner(b.id)}
                  className="text-destructive hover:bg-destructive/10"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}

          {banners.length === 0 && (
            <div className="p-6 rounded-xl border border-dashed border-border text-center text-xs text-muted-foreground">
              No active broadcast banners issued yet.
            </div>
          )}
        </div>

        {/* CBT Testing & Beta Applications Queue */}
        <div className="pt-6 border-t border-border">
          <BetaApplicationsReview />
        </div>
      </div>
    </div>
  );
}
