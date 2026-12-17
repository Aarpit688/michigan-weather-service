import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Activity,
  ExternalLink,
  ArrowLeft,
  ShieldCheck,
  Server,
  Globe,
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/status")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "System Status — MIWeather" },
      {
        name: "description",
        content:
          "MIWeather system status has moved offsite. Visit our official Hyperping status page for live uptime and incident telemetry.",
      },
      { property: "og:title", content: "MIWeather System Status" },
      {
        property: "og:description",
        content:
          "Official independent uptime monitoring and service health for MIWeather on Hyperping.",
      },
    ],
  }),
  component: StatusPage,
});

const HYPERPING_URL = "https://miweather.hyperping.app/";

function StatusPage() {
  return (
    <main className="min-h-screen bg-background text-foreground pb-20">
      <div className="max-w-4xl mx-auto px-4 py-8 md:py-12 space-y-8">
        {/* Navigation */}
        <div className="flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors font-medium"
          >
            <ArrowLeft className="w-4 h-4" /> Back to MIWeather
          </Link>
          <span className="text-xs font-mono uppercase px-2.5 py-1 rounded-full bg-primary/10 text-primary border border-primary/20 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
            Off-Site Status
          </span>
        </div>

        {/* Hero Card */}
        <div className="p-8 md:p-10 rounded-2xl bg-card/60 backdrop-blur border border-border/60 shadow-xl space-y-6 text-center md:text-left">
          <div className="inline-flex p-3 rounded-2xl bg-primary/10 text-primary border border-primary/20">
            <Activity className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">
              Status has moved offsite
            </h1>
            <p className="text-base md:text-lg text-muted-foreground max-w-2xl">
              To provide reliable and completely independent monitoring, live
              status is no longer computed directly within the MIWeather web app.
              All uptime, response times, and incident telemetry are now powered
              by <strong>Hyperping</strong>.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-200 text-sm flex items-start gap-3 text-left">
            <AlertCircle className="w-5 h-5 shrink-0 text-amber-400 mt-0.5" />
            <div>
              <p className="font-semibold text-amber-300">
                Why off-site monitoring?
              </p>
              <p className="text-xs md:text-sm text-amber-200/80 mt-0.5">
                If the main application, database, or host encounters downtime,
                an on-site status page can also fail. Hosting status on
                Hyperping guarantees you always have an outside, unbiased source of
                truth.
              </p>
            </div>
          </div>

          {/* Action button */}
          <div className="pt-2 flex flex-col sm:flex-row items-center gap-3 justify-center md:justify-start">
            <Button
              asChild
              size="lg"
              className="w-full sm:w-auto font-semibold gap-2 shadow-md"
            >
              <a
                href={HYPERPING_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                Visit miweather.hyperping.app
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </Button>
            <Button
              asChild
              variant="outline"
              size="lg"
              className="w-full sm:w-auto gap-2"
            >
              <Link to="/docs">
                View Documentation
              </Link>
            </Button>
          </div>
        </div>

        {/* Feature Highlights Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-5 rounded-xl bg-card/40 border border-border/40 space-y-2">
            <div className="flex items-center gap-2 text-primary font-semibold text-sm">
              <ShieldCheck className="w-4 h-4" />
              Independent Probes
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Continuous external uptime checks running from global probe nodes
              every few minutes.
            </p>
          </div>

          <div className="p-5 rounded-xl bg-card/40 border border-border/40 space-y-2">
            <div className="flex items-center gap-2 text-primary font-semibold text-sm">
              <Server className="w-4 h-4" />
              Incident History
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Transparent incident tracking, scheduled maintenance windows, and
              historical uptime percentages.
            </p>
          </div>

          <div className="p-5 rounded-xl bg-card/40 border border-border/40 space-y-2">
            <div className="flex items-center gap-2 text-primary font-semibold text-sm">
              <Globe className="w-4 h-4" />
              Direct Outpost
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Bookmarks directly at{" "}
              <span className="font-mono text-foreground text-[11px]">
                miweather.hyperping.app
              </span>{" "}
              for instant access during emergencies.
            </p>
          </div>
        </div>

        {/* External Link Card */}
        <div className="p-5 rounded-xl bg-muted/20 border border-border/40 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>
              Always online: save <strong>https://miweather.hyperping.app/</strong> to check MIWeather status anytime.
            </span>
          </div>
          <a
            href={HYPERPING_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-primary hover:underline font-medium shrink-0"
          >
            Open in new tab <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </main>
  );
}
