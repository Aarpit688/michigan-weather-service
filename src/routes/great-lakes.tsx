import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import {
  Waves,
  Wind,
  Thermometer,
  ShieldAlert,
  Navigation,
  Compass,
  Anchor,
  Ship,
  Search,
  Info,
  Eye,
  Skull,
  MapPin,
  Gauge,
  Layers,
  LifeBuoy,
  Activity,
  Check,
  Calendar,
  Sparkles,
} from "lucide-react";

export const Route = createFileRoute("/great-lakes")({
  head: () => ({
    meta: [
      { title: "Great Lakes Marine & Ship Tracker · MIWeather" },
      {
        name: "description",
        content:
          "Live marine conditions, freighter fleet tracking, bathymetric water depth points, and Great Lakes shipwreck archives.",
      },
      { property: "og:title", content: "Great Lakes Marine & Ship Tracker · MIWeather" },
      {
        property: "og:description",
        content: "Track Great Lakes freighters, wave heights, water depth, and famous shipwrecks.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: GreatLakesMarineHub,
});

/* =====================================================================
   DATA DEFINITIONS
   ===================================================================== */

type TabMode = "weather" | "fleet" | "bathymetry" | "shipwrecks";

interface LakeZone {
  id: string;
  name: string;
  wave: string;
  wavePeriod: string;
  temp: string;
  wind: string;
  gusts: string;
  pressure: string;
  status: "Small Craft Advisory" | "Gale Warning" | "Favorable" | "Exercise Caution" | "Calm";
  statusTone: "red" | "amber" | "green" | "blue";
  buoyId: string;
  summary: string;
}

const LAKES: LakeZone[] = [
  {
    id: "superior",
    name: "Lake Superior",
    wave: "5–8 ft",
    wavePeriod: "7s",
    temp: "39°F",
    wind: "NW 24 kt",
    gusts: "32 kt",
    pressure: "29.82 inHg",
    status: "Gale Warning",
    statusTone: "red",
    buoyId: "45001 (Mid-Superior)",
    summary: "High swell with freezing spray potential off Whitefish Point and Keweenaw Peninsula.",
  },
  {
    id: "michigan",
    name: "Lake Michigan",
    wave: "3–5 ft",
    wavePeriod: "5s",
    temp: "44°F",
    wind: "W 16 kt",
    gusts: "22 kt",
    pressure: "29.94 inHg",
    status: "Small Craft Advisory",
    statusTone: "amber",
    buoyId: "45007 (South Michigan)",
    summary: "Steep chop along West Michigan beaches from Muskegon down to St. Joseph.",
  },
  {
    id: "huron",
    name: "Lake Huron",
    wave: "2–4 ft",
    wavePeriod: "4s",
    temp: "42°F",
    wind: "NW 14 kt",
    gusts: "18 kt",
    pressure: "29.98 inHg",
    status: "Exercise Caution",
    statusTone: "amber",
    buoyId: "45008 (South Huron)",
    summary: "Moderate rolling seas north of Saginaw Bay into the main shipping lanes.",
  },
  {
    id: "mackinac",
    name: "Straits of Mackinac",
    wave: "2–3 ft",
    wavePeriod: "4s",
    temp: "41°F",
    wind: "W 18 kt",
    gusts: "26 kt",
    pressure: "29.90 inHg",
    status: "Small Craft Advisory",
    statusTone: "amber",
    buoyId: "45175 (Mackinac Straits)",
    summary: "Strong funneling wind through the bridge narrows; cross-currents active.",
  },
  {
    id: "stclair",
    name: "Lake St. Clair",
    wave: "1–2 ft",
    wavePeriod: "3s",
    temp: "46°F",
    wind: "SW 10 kt",
    gusts: "14 kt",
    pressure: "30.04 inHg",
    status: "Calm",
    statusTone: "green",
    buoyId: "LSCM4 (St. Clair Light)",
    summary: "Calm to light chop across the dredged shipping cut.",
  },
  {
    id: "erie",
    name: "Lake Erie",
    wave: "2–4 ft",
    wavePeriod: "4s",
    temp: "48°F",
    wind: "SW 15 kt",
    gusts: "20 kt",
    pressure: "30.08 inHg",
    status: "Favorable",
    statusTone: "green",
    buoyId: "45005 (West Erie)",
    summary: "Fast-building shallow chop in western basin; normal seiche levels.",
  },
];

interface Vessel {
  id: string;
  name: string;
  class: "1,000-Footer" | "Classic Freighter" | "Coast Guard / Icebreaker" | "Specialty / Cement";
  length: string;
  beam: string;
  draft: string;
  deadweight: string;
  built: string;
  operator: string;
  currentWaterway: string;
  heading: string;
  speed: string;
  cargo: string;
  origin: string;
  destination: string;
  lore: string;
  badge: string;
}

const VESSELS: Vessel[] = [
  {
    id: "tregurtha",
    name: "M/V Paul R. Tregurtha",
    class: "1,000-Footer",
    length: "1,013 ft 6 in (308.9 m)",
    beam: "105 ft (32.0 m)",
    draft: "34 ft (10.4 m)",
    deadweight: "68,000 gross tons",
    built: "1981 (American Ship Building)",
    operator: "Interlake Steamship Company",
    currentWaterway: "Lake Superior (Whitefish Bay approach)",
    heading: "138° SE",
    speed: "13.4 kt",
    cargo: "Taconite Iron Ore Pellets",
    origin: "Duluth / Superior Harbor",
    destination: "Indiana Harbor Works (Burns Harbor)",
    lore: "Officially known as the 'Queen of the Lakes' as the longest active freighter on the Great Lakes. Can self-unload up to 10,000 tons of bulk ore per hour.",
    badge: "Queen of the Lakes",
  },
  {
    id: "anderson",
    name: "S/S Arthur M. Anderson",
    class: "Classic Freighter",
    length: "767 ft (233.8 m)",
    beam: "70 ft (21.3 m)",
    draft: "27 ft (8.2 m)",
    deadweight: "25,300 tons",
    built: "1952 (American Ship Building Co.)",
    operator: "Key Lakes / Great Lakes Fleet",
    currentWaterway: "Lake Huron (southbound past Presque Isle)",
    heading: "172° S",
    speed: "11.8 kt",
    cargo: "Limestone aggregate",
    origin: "Calcite Harbor (Rogers City)",
    destination: "Conneaut, Ohio",
    lore: "Famous as the trailing vessel behind the SS Edmund Fitzgerald during the deadly November 10, 1975 storm. The Anderson survived 70-knot gales and immediately turned back into the storm to search for survivors.",
    badge: "Historic Legend",
  },
  {
    id: "cort",
    name: "M/V Stewart J. Cort",
    class: "1,000-Footer",
    length: "1,000 ft (304.8 m)",
    beam: "105 ft (32.0 m)",
    draft: "32 ft (9.8 m)",
    deadweight: "58,000 tons",
    built: "1972 (Erie Marine / Ingalls)",
    operator: "Interlake Steamship Company",
    currentWaterway: "Lake Michigan (mid-lake southbound)",
    heading: "185° S",
    speed: "14.1 kt",
    cargo: "Taconite Pellets",
    origin: "Superior, WI",
    destination: "Burns Harbor, IN",
    lore: "The very first 1,000-footer ever built for the Great Lakes. Distinctive pilot house forward and blunt, squared-off bow designed specifically to maximize lock chamber volume.",
    badge: "First 1,000-Footer",
  },
  {
    id: "century",
    name: "M/V American Century",
    class: "1,000-Footer",
    length: "1,000 ft (304.8 m)",
    beam: "105 ft (32.0 m)",
    draft: "32 ft (9.8 m)",
    deadweight: "63,300 tons",
    built: "1981 (Bay Shipbuilding, Sturgeon Bay)",
    operator: "American Steamship Company",
    currentWaterway: "St. Marys River (downbound at Munuscong)",
    heading: "140° SE",
    speed: "9.2 kt",
    cargo: "Low-Sulfur Western Coal",
    origin: "Superior Mid-West Energy Terminal",
    destination: "St. Clair Power Plant",
    lore: "Formerly named Columbia Star. Features seven massive cargo holds and a 250-foot discharge boom. A regular giant in the lower St. Marys River channels.",
    badge: "Coal Supercarrier",
  },
  {
    id: "mackinaw",
    name: "USCGC Mackinaw (WLBB-30)",
    class: "Coast Guard / Icebreaker",
    length: "240 ft (73.2 m)",
    beam: "58 ft 6 in (17.8 m)",
    draft: "16 ft (4.9 m)",
    deadweight: "3,500 displacement tons",
    built: "2005 (Marinette Marine)",
    operator: "United States Coast Guard",
    currentWaterway: "Straits of Mackinac (patrol & ice recon)",
    heading: "270° W",
    speed: "11.2 kt",
    cargo: "Law Enforcement / Heavy Icebreaking",
    origin: "Homeport: Cheboygan, MI",
    destination: "Sault Ste. Marie / Operation Taconite",
    lore: "Equipped with Azipod steerable electric propulsion units and an automated hull bubbler system. Breaks through 32 inches of solid sheet ice continuously at 3 knots.",
    badge: "Heavy Icebreaker",
  },
  {
    id: "alpena",
    name: "S/S Alpena",
    class: "Specialty / Cement",
    length: "519 ft (158.2 m)",
    beam: "55 ft (16.8 m)",
    draft: "23 ft (7.0 m)",
    deadweight: "8,400 tons",
    built: "1942 (Great Lakes Engineering Works)",
    operator: "Andrie Inc. / LafargeHolcim",
    currentWaterway: "Lake Huron (Alpena approach)",
    heading: "295° NW",
    speed: "10.5 kt",
    cargo: "Bulk Portland Cement",
    origin: "Detroit, MI",
    destination: "Alpena Cement Docks",
    lore: "The oldest operational steam-powered freighter on the Great Lakes, sailing continuously for over 80 years. Its pneumatic cargo lines pump powdered cement like water.",
    badge: "Oldest Active Steamer",
  },
  {
    id: "sykes",
    name: "S/S Wilfred Sykes",
    class: "Classic Freighter",
    length: "678 ft (206.7 m)",
    beam: "70 ft (21.3 m)",
    draft: "26 ft (7.9 m)",
    deadweight: "21,500 tons",
    built: "1949 (American Ship Building)",
    operator: "Central Marine Logistics",
    currentWaterway: "Lake Michigan (northbound off Ludington)",
    heading: "005° N",
    speed: "12.6 kt",
    cargo: "Iron ore ballast / returning",
    origin: "Indiana Harbor",
    destination: "Marquette, MI (Presque Isle Dock)",
    lore: "When launched in 1949, she was celebrated as the ultimate post-war streamliner and the first Great Lakes vessel built with cruiser stern and modern crew accommodations.",
    badge: "Post-War Streamliner",
  },
  {
    id: "presqueisle",
    name: "M/V Presque Isle (Tug / Barge)",
    class: "1,000-Footer",
    length: "1,000 ft (304.8 m)",
    beam: "105 ft (32.0 m)",
    draft: "31 ft (9.4 m)",
    deadweight: "57,500 tons",
    built: "1973 (Erie Marine & Halter Marine)",
    operator: "Great Lakes Fleet",
    currentWaterway: "Lake Superior (off Grand Marais, MI)",
    heading: "115° ESE",
    speed: "12.8 kt",
    cargo: "Taconite Pellets",
    origin: "Two Harbors, MN",
    destination: "Conneaut, OH",
    lore: "The only 1,000-foot integrated tug-barge unit on the Great Lakes. The massive 153-foot pusher tug locks permanently into a notched stern on the 974-foot cargo barge.",
    badge: "1,000-Foot Tug-Barge",
  },
];

interface DepthPoint {
  id: string;
  name: string;
  waterBody: string;
  depthFt: number;
  depthM: number;
  coordinates: string;
  bottomStructure: string;
  avgSurfaceTemp: string;
  seicheRisk: "High" | "Moderate" | "Low";
  hazard: string;
  notes: string;
}

const DEPTH_POINTS: DepthPoint[] = [
  {
    id: "superior-deep",
    name: "Lake Superior Abyssal Plain (Deepest Point)",
    waterBody: "Lake Superior (open lake)",
    depthFt: 1333,
    depthM: 406,
    coordinates: "46°54'N, 86°48'W (~40 mi NW of Munising)",
    bottomStructure: "Bedrock basalt covered with fine glacial clays",
    avgSurfaceTemp: "38°F (stays 39°F year-round at bottom)",
    seicheRisk: "Low",
    hazard: "Extreme gale fetch, sudden rogue swells, near-freezing immersion shock.",
    notes: "The lowest natural depression in Michigan. The bottom of this hole is 733 feet below sea level.",
  },
  {
    id: "michigan-chippewa",
    name: "Chippewa Basin (Deepest Point in Lake Michigan)",
    waterBody: "Lake Michigan",
    depthFt: 925,
    depthM: 282,
    coordinates: "44°12'N, 86°58'W (between Manistee & Sturgeon Bay)",
    bottomStructure: "Deep lacustrine clay and glacial silt",
    avgSurfaceTemp: "41°F",
    seicheRisk: "Moderate",
    hazard: "North-south wind fetch exceeding 300 miles generating steep rolling seas.",
    notes: "Submerged prehistoric river valleys and ancient drowned forests lie preserved in cold, deep water nearby.",
  },
  {
    id: "whitefish-bay",
    name: "Whitefish Bay Channel Approach",
    waterBody: "Lake Superior / St. Marys River entrance",
    depthFt: 280,
    depthM: 85,
    coordinates: "46°48'N, 84°58'W",
    bottomStructure: "Hard sand bars and rocky gravel shelves",
    avgSurfaceTemp: "40°F",
    seicheRisk: "High",
    hazard: "Heavy freighter traffic bottleneck, sudden dense fog, funneling gale winds.",
    notes: "Known as the Graveyard of the Great Lakes. Ships seeking shelter from open Superior gales must navigate this narrow corridor into the locks.",
  },
  {
    id: "straits-mackinac",
    name: "Mackinac Bridge Narrows Gorge",
    waterBody: "Straits of Mackinac",
    depthFt: 295,
    depthM: 90,
    coordinates: "45°49'N, 84°43'W (directly beneath center span)",
    bottomStructure: "Pitted limestone breccia and dolomite boulders",
    avgSurfaceTemp: "42°F",
    seicheRisk: "High",
    hazard: "Reversing current jets reaching 6 knots between Lake Michigan and Lake Huron.",
    notes: "Hydraulically, Lake Michigan and Lake Huron are one single lake connected at this underwater gorge.",
  },
  {
    id: "huron-alpena",
    name: "Alpena Sinkholes & Deep Trough",
    waterBody: "Lake Huron (Thunder Bay Sanctuary)",
    depthFt: 750,
    depthM: 229,
    coordinates: "45°08'N, 83°05'W",
    bottomStructure: "Submerged karst sinkholes venting ancient sulfurous groundwater",
    avgSurfaceTemp: "42°F",
    seicheRisk: "Moderate",
    hazard: "Cold water upwelling, erratic magnetic compass anomalies, dense fog.",
    notes: "Part of the Thunder Bay National Marine Sanctuary protecting over 200 historically significant shipwrecks.",
  },
  {
    id: "soo-rockcut",
    name: "Soo Locks & St. Marys Rock Cut",
    waterBody: "St. Marys River",
    depthFt: 28,
    depthM: 8.5,
    coordinates: "46°30'N, 84°21'W",
    bottomStructure: "Dynamited sandstone trench and steel sheet pilings",
    avgSurfaceTemp: "42°F",
    seicheRisk: "Low",
    hazard: "Strict 27.5-foot maximum ship draft limit; zero room for navigational error.",
    notes: "Poe Lock drops 1,000-foot freighters 21 feet between Superior and Huron. Busiest bulk canal on earth by cargo tonnage.",
  },
  {
    id: "stclair-flats",
    name: "Lake St. Clair Shipping Cut",
    waterBody: "Lake St. Clair",
    depthFt: 27,
    depthM: 8.2,
    coordinates: "42°28'N, 82°41'W",
    bottomStructure: "Dredged alluvial silt; natural surrounding lake averages only 10–12 ft",
    avgSurfaceTemp: "46°F",
    seicheRisk: "High",
    hazard: "Grounding hazard if vessels drift even slightly outside the buoyed channel.",
    notes: "Massive freighters pass within a few hundred feet of pleasure boats and fishing skiffs.",
  },
  {
    id: "erie-pelee",
    name: "Lake Erie Western Basin (Pelee Passage)",
    waterBody: "Lake Erie",
    depthFt: 38,
    depthM: 11.5,
    coordinates: "41°51'N, 82°37'W",
    bottomStructure: "Soft mud, clay, and limestone reefs",
    avgSurfaceTemp: "48°F",
    seicheRisk: "Extreme",
    hazard: "Short, violent, square-shaped waves caused by shallow water; rapid seiche sloshing.",
    notes: "Strong southwest winds can drop the water level at Toledo by 8 feet while raising it by 8 feet at Buffalo within hours.",
  },
];

interface Shipwreck {
  id: string;
  name: string;
  lake: string;
  yearSunk: number;
  depthFt: number;
  casualties: number;
  cargo: string;
  hullLength: string;
  location: string;
  summary: string;
  status: "Accessible by Technical Divers" | "Deep War Memorial" | "Shallow Snorkel / Kayak";
}

const SHIPWRECKS: Shipwreck[] = [
  {
    id: "edmund-fitzgerald",
    name: "S/S Edmund Fitzgerald",
    lake: "Lake Superior",
    yearSunk: 1975,
    depthFt: 530,
    casualties: 29,
    cargo: "26,116 long tons of taconite ore",
    hullLength: "729 ft (222.2 m)",
    location: "17 miles NNW of Whitefish Point, MI (Canadian waters)",
    summary:
      "The most famous shipwreck in Great Lakes history. Overwhelmed by hurricane-force gusts and massive 35-foot waves on November 10, 1975. Broke in two and plunged to the bottom with all 29 crewmen. Her bell was recovered in 1995 and rests at the Great Lakes Shipwreck Museum.",
    status: "Deep War Memorial",
  },
  {
    id: "carl-d-bradley",
    name: "S/S Carl D. Bradley",
    lake: "Lake Michigan",
    yearSunk: 1958,
    depthFt: 360,
    casualties: 33,
    cargo: "Ballast (returning after discharging stone)",
    hullLength: "639 ft (194.8 m)",
    location: "12 miles SW of Gull Island, northern Lake Michigan",
    summary:
      "A massive limestone self-unloader from Rogers City. On November 18, 1958, structural failure in a violent 65-knot gale caused her hull to snap in two. Two survivors were rescued after 15 freezing hours on a life raft.",
    status: "Deep War Memorial",
  },
  {
    id: "daniel-j-morrell",
    name: "S/S Daniel J. Morrell",
    lake: "Lake Huron",
    yearSunk: 1966,
    depthFt: 220,
    casualties: 28,
    cargo: "Ballast",
    hullLength: "603 ft (183.8 m)",
    location: "Outer Saginaw Bay, Lake Huron",
    summary:
      "Snapped in two during a November 29, 1966 gale with 60-knot winds. Incredibly, the stern section kept its propeller churning and drove forward into the darkness for over five miles after separating from the bow. Sole survivor Dennis Hale survived on an open raft.",
    status: "Accessible by Technical Divers",
  },
  {
    id: "rouse-simmons",
    name: "Rouse Simmons ('The Christmas Tree Ship')",
    lake: "Lake Michigan",
    yearSunk: 1912,
    depthFt: 165,
    casualties: 16,
    cargo: "5,500 fresh evergreen Christmas trees",
    hullLength: "127 ft (3-masted schooner)",
    location: "Rawley Point / Two Rivers, WI",
    summary:
      "Beloved schooner captained by Herman Schuenemann delivering fresh pine trees from Michigan's U.P. to Chicago families. Encased in ice during a fierce November blizzard and foundered. Tree trunks still lie preserved in her wooden cargo hold.",
    status: "Accessible by Technical Divers",
  },
  {
    id: "cedarville",
    name: "S/S Cedarville",
    lake: "Lake Huron / Straits",
    yearSunk: 1965,
    depthFt: 105,
    casualties: 10,
    cargo: "Limestone",
    hullLength: "603 ft (183.8 m)",
    location: "Straits of Mackinac, east of the bridge",
    summary:
      "Ram-collided in dense pea-soup fog by the Norwegian freighter Topdalsfjord on May 7, 1965. Her captain attempted to beach her in shallow waters near Mackinaw City, but she rolled over and sank just miles short of shore.",
    status: "Accessible by Technical Divers",
  },
  {
    id: "pewabic",
    name: "S/S Pewabic",
    lake: "Lake Huron",
    yearSunk: 1865,
    depthFt: 168,
    casualties: 125,
    cargo: "350 tons of pure native Lake Superior copper ingots",
    hullLength: "200 ft wooden passenger steamer",
    location: "Thunder Bay Sanctuary (Alpena, MI)",
    summary:
      "Steaming south loaded with wealthy summer passengers and pure Keweenaw copper, she grazed her sister ship Meteor while passing newspapers between decks. Over 100 lives were lost in one of Lake Huron's greatest disasters.",
    status: "Accessible by Technical Divers",
  },
];

/* =====================================================================
   MAIN COMPONENT
   ===================================================================== */

function GreatLakesMarineHub() {
  const [activeTab, setActiveTab] = useState<TabMode>("weather");
  const [selectedLakeId, setSelectedLakeId] = useState<string>("superior");
  const [selectedVesselId, setSelectedVesselId] = useState<string>("tregurtha");
  const [vesselFilter, setVesselFilter] = useState<string>("all");
  const [vesselSearch, setVesselSearch] = useState<string>("");
  const [selectedDepthId, setSelectedDepthId] = useState<string>("superior-deep");
  const [wreckSearch, setWreckSearch] = useState<string>("");

  const selectedLake = useMemo(
    () => LAKES.find((l) => l.id === selectedLakeId) || LAKES[0],
    [selectedLakeId]
  );

  const selectedVessel = useMemo(
    () => VESSELS.find((v) => v.id === selectedVesselId) || VESSELS[0],
    [selectedVesselId]
  );

  const selectedDepth = useMemo(
    () => DEPTH_POINTS.find((d) => d.id === selectedDepthId) || DEPTH_POINTS[0],
    [selectedDepthId]
  );

  const filteredVessels = useMemo(() => {
    return VESSELS.filter((v) => {
      const matchFilter = vesselFilter === "all" || v.class === vesselFilter;
      const matchQuery =
        v.name.toLowerCase().includes(vesselSearch.toLowerCase()) ||
        v.cargo.toLowerCase().includes(vesselSearch.toLowerCase()) ||
        v.currentWaterway.toLowerCase().includes(vesselSearch.toLowerCase());
      return matchFilter && matchQuery;
    });
  }, [vesselFilter, vesselSearch]);

  const filteredWrecks = useMemo(() => {
    return SHIPWRECKS.filter((w) => {
      return (
        w.name.toLowerCase().includes(wreckSearch.toLowerCase()) ||
        w.lake.toLowerCase().includes(wreckSearch.toLowerCase()) ||
        w.cargo.toLowerCase().includes(wreckSearch.toLowerCase())
      );
    });
  }, [wreckSearch]);

  return (
    <div className="min-h-screen bg-background text-foreground p-4 sm:p-8 space-y-6 max-w-6xl mx-auto">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-5">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-primary/10 text-accent border border-primary/20 shrink-0">
            <Waves className="h-7 w-7" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Great Lakes Marine Hub</h1>
              <span className="text-[10px] font-mono uppercase font-bold px-2 py-0.5 rounded bg-accent/20 text-accent">
                AIS & Buoys
              </span>
            </div>
            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
              Live wave modeling, Great Lakes freighter fleet radar, bathymetric depth points, and shipwreck history.
            </p>
          </div>
        </div>

        {/* View Switcher Pills */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-muted/60 border border-border overflow-x-auto text-xs font-semibold shrink-0">
          <button
            onClick={() => setActiveTab("weather")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
              activeTab === "weather"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Wind className="h-3.5 w-3.5 text-accent" /> Marine Weather
          </button>
          <button
            onClick={() => setActiveTab("fleet")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
              activeTab === "fleet"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Ship className="h-3.5 w-3.5 text-accent" /> Fleet Radar ({VESSELS.length})
          </button>
          <button
            onClick={() => setActiveTab("bathymetry")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
              activeTab === "bathymetry"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Gauge className="h-3.5 w-3.5 text-accent" /> Depth Points
          </button>
          <button
            onClick={() => setActiveTab("shipwrecks")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
              activeTab === "shipwrecks"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Skull className="h-3.5 w-3.5 text-accent" /> Shipwrecks
          </button>
        </div>
      </div>

      {/* ===============================================================
          TAB 1: LIVE MARINE WEATHER & BUOYS
          =============================================================== */}
      {activeTab === "weather" && (
        <div className="space-y-6">
          {/* Lake zone tabs */}
          <div className="flex gap-2 overflow-x-auto pb-1">
            {LAKES.map((l) => (
              <button
                key={l.id}
                onClick={() => setSelectedLakeId(l.id)}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all shrink-0 border ${
                  selectedLake.id === l.id
                    ? "bg-primary text-primary-foreground border-primary shadow"
                    : "bg-card border-border text-muted-foreground hover:bg-muted"
                }`}
              >
                {l.name}
              </button>
            ))}
          </div>

          {/* Active Lake Condition Card */}
          <div className="rounded-2xl border border-border bg-card p-6 space-y-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-bold">{selectedLake.name} Nearshore & Open Waters</h2>
                  <span className="text-[11px] font-mono text-muted-foreground">Buoy {selectedLake.buoyId}</span>
                </div>
                <p className="text-xs text-muted-foreground mt-1">{selectedLake.summary}</p>
              </div>

              <div
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold shrink-0 ${
                  selectedLake.statusTone === "red"
                    ? "bg-destructive/20 text-destructive border border-destructive/30"
                    : selectedLake.statusTone === "amber"
                    ? "bg-amber-500/20 text-amber-500 border border-amber-500/30"
                    : "bg-emerald-500/20 text-emerald-500 border border-emerald-500/30"
                }`}
              >
                <ShieldAlert className="h-3.5 w-3.5" />
                {selectedLake.status}
              </div>
            </div>

            {/* Live Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="p-4 rounded-xl bg-muted/40 border border-border space-y-1">
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <Waves className="h-4 w-4 text-accent" /> Significant Wave
                </span>
                <p className="text-2xl font-extrabold">{selectedLake.wave}</p>
                <p className="text-[11px] text-muted-foreground font-mono">Period: {selectedLake.wavePeriod}</p>
              </div>

              <div className="p-4 rounded-xl bg-muted/40 border border-border space-y-1">
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <Wind className="h-4 w-4 text-accent" /> Sustained Winds
                </span>
                <p className="text-2xl font-extrabold">{selectedLake.wind}</p>
                <p className="text-[11px] text-muted-foreground font-mono">Gusts: {selectedLake.gusts}</p>
              </div>

              <div className="p-4 rounded-xl bg-muted/40 border border-border space-y-1">
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <Thermometer className="h-4 w-4 text-accent" /> Water Surface
                </span>
                <p className="text-2xl font-extrabold">{selectedLake.temp}</p>
                <p className="text-[11px] text-muted-foreground">Hypothermia danger</p>
              </div>

              <div className="p-4 rounded-xl bg-muted/40 border border-border space-y-1">
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <Gauge className="h-4 w-4 text-accent" /> Air Pressure
                </span>
                <p className="text-2xl font-extrabold">{selectedLake.pressure}</p>
                <p className="text-[11px] text-muted-foreground">Barometer steady</p>
              </div>
            </div>

            {/* Quick Safety Warning */}
            <div className="p-3.5 rounded-xl bg-muted/30 border border-border flex items-start gap-3 text-xs">
              <Info className="h-4 w-4 text-accent shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-foreground">Mariners & Small Craft Advisory Note: </span>
                <span className="text-muted-foreground">
                  Great Lakes waves have significantly shorter wavelengths than ocean swells, producing steep,
                  short-period breakers that can swamp small craft. Always check local NWS Marine Broadcasts before
                  leaving harbor.
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===============================================================
          TAB 2: ACTIVE GREAT LAKES FLEET RADAR
          =============================================================== */}
      {activeTab === "fleet" && (
        <div className="space-y-6">
          {/* Controls Bar */}
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search freighter name, cargo, or waterway..."
                value={vesselSearch}
                onChange={(e) => setVesselSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-lg border border-border bg-card text-xs focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>

            <div className="flex gap-1.5 overflow-x-auto pb-1 text-xs">
              {(["all", "1,000-Footer", "Classic Freighter", "Coast Guard / Icebreaker", "Specialty / Cement"] as const).map(
                (f) => (
                  <button
                    key={f}
                    onClick={() => setVesselFilter(f)}
                    className={`px-3 py-1.5 rounded-lg font-medium transition-all shrink-0 border ${
                      vesselFilter === f
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-card border-border text-muted-foreground hover:bg-muted"
                    }`}
                  >
                    {f === "all" ? "All Vessels" : f}
                  </button>
                )
              )}
            </div>
          </div>

          {/* Grid of Vessels + Detail View */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* List column */}
            <div className="lg:col-span-5 space-y-3">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Showing {filteredVessels.length} Active Vessels
              </p>
              <div className="space-y-2.5 max-h-[620px] overflow-y-auto pr-1">
                {filteredVessels.map((v) => (
                  <div
                    key={v.id}
                    onClick={() => setSelectedVesselId(v.id)}
                    className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                      selectedVessel.id === v.id
                        ? "bg-primary/10 border-primary text-foreground shadow-sm"
                        : "bg-card border-border hover:bg-muted/50 text-muted-foreground"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-sm font-bold text-foreground flex items-center gap-1.5">
                        <Ship className="h-4 w-4 text-accent shrink-0" />
                        {v.name}
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-muted text-foreground border border-border">
                        {v.class}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-1">
                      {v.currentWaterway} • <span className="font-semibold text-foreground">{v.speed}</span>
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Selected vessel profile column */}
            <div className="lg:col-span-7 rounded-2xl border border-border bg-card p-6 space-y-6 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-2xl font-bold text-foreground">{selectedVessel.name}</h2>
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-accent/20 text-accent">
                      {selectedVessel.badge}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Operated by {selectedVessel.operator} • Built {selectedVessel.built}
                  </p>
                </div>
              </div>

              {/* Current Voyage Bar */}
              <div className="p-4 rounded-xl bg-muted/40 border border-border space-y-3">
                <div className="flex items-center justify-between text-xs font-semibold border-b border-border/60 pb-2">
                  <span className="flex items-center gap-1.5 text-foreground">
                    <Navigation className="h-4 w-4 text-accent" /> Active Transit Telemetry
                  </span>
                  <span className="font-mono text-accent">{selectedVessel.speed} • Heading {selectedVessel.heading}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-muted-foreground">Current Position:</span>
                    <p className="font-semibold text-foreground">{selectedVessel.currentWaterway}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Cargo Loaded:</span>
                    <p className="font-semibold text-foreground">{selectedVessel.cargo}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Departure Port:</span>
                    <p className="font-semibold text-foreground">{selectedVessel.origin}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Destination:</span>
                    <p className="font-semibold text-foreground">{selectedVessel.destination}</p>
                  </div>
                </div>
              </div>

              {/* Ship Specifications */}
              <div className="space-y-2">
                <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                  Vessel Dimensions & Capacity
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div className="p-3 rounded-lg bg-muted/30 border border-border text-xs">
                    <span className="text-muted-foreground">Length (LOA)</span>
                    <p className="font-bold text-foreground mt-0.5">{selectedVessel.length}</p>
                  </div>
                  <div className="p-3 rounded-lg bg-muted/30 border border-border text-xs">
                    <span className="text-muted-foreground">Beam (Width)</span>
                    <p className="font-bold text-foreground mt-0.5">{selectedVessel.beam}</p>
                  </div>
                  <div className="p-3 rounded-lg bg-muted/30 border border-border text-xs">
                    <span className="text-muted-foreground">Maximum Draft</span>
                    <p className="font-bold text-foreground mt-0.5">{selectedVessel.draft}</p>
                  </div>
                  <div className="p-3 rounded-lg bg-muted/30 border border-border text-xs">
                    <span className="text-muted-foreground">Deadweight (DWT)</span>
                    <p className="font-bold text-foreground mt-0.5">{selectedVessel.deadweight}</p>
                  </div>
                </div>
              </div>

              {/* Lore & Historical Facts */}
              <div className="p-4 rounded-xl bg-primary/5 border border-primary/20 space-y-1.5 text-xs">
                <span className="font-bold text-foreground flex items-center gap-1.5">
                  <Sparkles className="h-4 w-4 text-accent" /> Great Lakes Maritime Lore & History
                </span>
                <p className="text-muted-foreground leading-relaxed">{selectedVessel.lore}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===============================================================
          TAB 3: BATHYMETRY & WATER DEPTH POINTS
          =============================================================== */}
      {activeTab === "bathymetry" && (
        <div className="space-y-6">
          <div className="p-4 rounded-xl bg-card border border-border space-y-2">
            <h2 className="text-lg font-bold flex items-center gap-2">
              <Gauge className="h-5 w-5 text-accent" /> Interactive Great Lakes Bathymetric Depth Points
            </h2>
            <p className="text-xs text-muted-foreground">
              Select key underwater canyons, lake deepest points, narrows, and lock approaches across Michigan's
              surrounding waters to inspect depth, geology, and navigation hazards.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Points Selector */}
            <div className="lg:col-span-5 space-y-2.5 max-h-[620px] overflow-y-auto pr-1">
              {DEPTH_POINTS.map((d) => (
                <div
                  key={d.id}
                  onClick={() => setSelectedDepthId(d.id)}
                  className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                    selectedDepth.id === d.id
                      ? "bg-primary/10 border-primary text-foreground shadow-sm"
                      : "bg-card border-border hover:bg-muted/50 text-muted-foreground"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-foreground flex items-center gap-1.5">
                      <MapPin className="h-4 w-4 text-accent shrink-0" />
                      {d.name}
                    </span>
                    <span className="text-xs font-mono font-bold text-accent shrink-0">
                      {d.depthFt.toLocaleString()} ft
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">{d.waterBody}</p>
                </div>
              ))}
            </div>

            {/* Selected Depth Point Detail Card */}
            <div className="lg:col-span-7 rounded-2xl border border-border bg-card p-6 space-y-6 shadow-sm">
              <div className="border-b border-border pb-4">
                <span className="text-xs font-mono text-accent font-semibold">{selectedDepth.waterBody}</span>
                <h2 className="text-2xl font-bold mt-1">{selectedDepth.name}</h2>
                <p className="text-xs font-mono text-muted-foreground mt-1 flex items-center gap-1">
                  <Compass className="h-3.5 w-3.5" /> Coordinates: {selectedDepth.coordinates}
                </p>
              </div>

              {/* Big Stat Display */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className="p-4 rounded-xl bg-muted/40 border border-border">
                  <span className="text-xs text-muted-foreground">Water Depth</span>
                  <p className="text-2xl sm:text-3xl font-extrabold text-foreground mt-1">
                    {selectedDepth.depthFt.toLocaleString()}{" "}
                    <span className="text-xs font-normal text-muted-foreground">ft</span>
                  </p>
                  <p className="text-[11px] text-muted-foreground font-mono">({selectedDepth.depthM} meters)</p>
                </div>

                <div className="p-4 rounded-xl bg-muted/40 border border-border">
                  <span className="text-xs text-muted-foreground">Water Temp</span>
                  <p className="text-2xl sm:text-3xl font-extrabold text-foreground mt-1">
                    {selectedDepth.avgSurfaceTemp.split(" ")[0]}
                  </p>
                  <p className="text-[11px] text-muted-foreground font-mono">Near bottom layer</p>
                </div>

                <div className="p-4 rounded-xl bg-muted/40 border border-border">
                  <span className="text-xs text-muted-foreground">Seiche / Slosh Risk</span>
                  <p
                    className={`text-xl font-extrabold mt-1 ${
                      selectedDepth.seicheRisk === "High" || selectedDepth.seicheRisk === "Extreme"
                        ? "text-destructive"
                        : "text-foreground"
                    }`}
                  >
                    {selectedDepth.seicheRisk}
                  </p>
                  <p className="text-[11px] text-muted-foreground">Wind tide severity</p>
                </div>
              </div>

              {/* Underwater Geology & Bottom Structure */}
              <div className="space-y-1.5 text-xs">
                <span className="font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                  <Layers className="h-4 w-4 text-accent" /> Lakebed Composition
                </span>
                <p className="p-3 rounded-lg bg-muted/30 border border-border text-foreground">
                  {selectedDepth.bottomStructure}
                </p>
              </div>

              {/* Hazard & Historical Notes */}
              <div className="space-y-3 text-xs">
                <div className="p-3.5 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive space-y-1">
                  <span className="font-bold flex items-center gap-1.5">
                    <ShieldAlert className="h-4 w-4" /> Navigational Hazard Alert
                  </span>
                  <p className="text-xs leading-relaxed opacity-90">{selectedDepth.hazard}</p>
                </div>

                <div className="p-3.5 rounded-xl bg-primary/5 border border-primary/20 space-y-1">
                  <span className="font-bold text-foreground flex items-center gap-1.5">
                    <Info className="h-4 w-4 text-accent" /> Hydrographic Notes
                  </span>
                  <p className="text-muted-foreground leading-relaxed">{selectedDepth.notes}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===============================================================
          TAB 4: GREAT LAKES SHIPWRECKS ARCHIVE
          =============================================================== */}
      {activeTab === "shipwrecks" && (
        <div className="space-y-6">
          {/* Header & Search */}
          <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
            <div>
              <h2 className="text-xl font-bold flex items-center gap-2">
                <Skull className="h-5 w-5 text-accent" /> Great Lakes Shipwrecks Archive
              </h2>
              <p className="text-xs text-muted-foreground">
                Over 6,000 ships have foundered on the Great Lakes. Explore famous wrecks, depth locations, and lore.
              </p>
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search shipwreck name or lake..."
                value={wreckSearch}
                onChange={(e) => setWreckSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-lg border border-border bg-card text-xs focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
          </div>

          {/* Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredWrecks.map((w) => (
              <div
                key={w.id}
                className="rounded-2xl border border-border bg-card p-5 space-y-4 shadow-sm flex flex-col justify-between"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-mono uppercase font-bold text-accent px-2 py-0.5 rounded bg-accent/10">
                        {w.lake}
                      </span>
                      <h3 className="text-lg font-bold text-foreground mt-1.5">{w.name}</h3>
                    </div>
                    <span className="text-xs font-mono font-bold px-2 py-1 rounded bg-muted text-muted-foreground border border-border shrink-0">
                      Sunk {w.yearSunk}
                    </span>
                  </div>

                  <p className="text-xs text-muted-foreground leading-relaxed">{w.summary}</p>
                </div>

                {/* Stat pills */}
                <div className="space-y-2 pt-3 border-t border-border text-xs">
                  <div className="grid grid-cols-2 gap-2 text-muted-foreground">
                    <div>
                      Depth: <span className="font-bold text-foreground">{w.depthFt} ft</span>
                    </div>
                    <div>
                      Losses: <span className="font-bold text-foreground">{w.casualties} lost</span>
                    </div>
                    <div>
                      Hull: <span className="font-bold text-foreground">{w.hullLength}</span>
                    </div>
                    <div>
                      Cargo: <span className="font-bold text-foreground truncate block">{w.cargo}</span>
                    </div>
                  </div>
                  <p className="text-[11px] font-mono text-muted-foreground flex items-center gap-1 pt-1">
                    <MapPin className="h-3 w-3 text-accent shrink-0" /> {w.location}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
