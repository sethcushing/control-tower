import { Bot, Cloud, Database, KeyRound, Layers, MessageSquare, RefreshCcw, Server, ShieldCheck, UserCog, Users, Zap } from "lucide-react";

export const STACK = [
  { icon: Layers, label: "React UI" },
  { icon: Server, label: "FastAPI · Python" },
  { icon: Cloud, label: "AWS infrastructure" },
  { icon: Database, label: "Read-only: Oracle ERP · PD Cloud · Snowflake" },
  { icon: KeyRound, label: "Okta tile integrated" },
  { icon: UserCog, label: "User access controls" },
  { icon: MessageSquare, label: "In-app feedback module" },
  { icon: RefreshCcw, label: "Automated self-healing" },
  { icon: Bot, label: "AI: Vega integration" },
];

export const PILLARS = [
  { icon: Zap, label: "Speed" },
  { icon: ShieldCheck, label: "Security-first" },
  { icon: RefreshCcw, label: "Self-healing" },
  { icon: Layers, label: "Reusable by design" },
  { icon: Users, label: "Real users, real time" },
];

export const TAKEAWAY_TEXT =
  "These apps move at prototype speed with an enterprise mindset: security first, reusable by design, and automated, self-healing software. Nothing here competes with core IT. It validates, in real time and with real users, exactly what the future system needs, defined inside today’s process.";
