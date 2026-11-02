import {
  AlertTriangle,
  BadgeDollarSign,
  Fingerprint,
  Gauge,
  Megaphone,
  Puzzle,
  Sparkles,
  Target,
  Users,
} from "lucide-react";

export const LEAN_CANVAS_FIELDS = [
  "problem",
  "customerSegments",
  "uniqueValueProposition",
  "solution",
  "channels",
  "revenueStreams",
  "costStructure",
  "keyMetrics",
  "unfairAdvantage",
] as const;

export type LeanCanvasField = (typeof LEAN_CANVAS_FIELDS)[number];

export const LEAN_CANVAS_SECTIONS = [
  {
    key: "problem",
    title: "Problem",
    description: "Top customer pains and unmet needs.",
    icon: AlertTriangle,
  },
  {
    key: "customerSegments",
    title: "Customer Segments",
    description: "Early adopters and buyer groups.",
    icon: Users,
  },
  {
    key: "uniqueValueProposition",
    title: "Unique Value Proposition",
    description: "The clear promise that makes the product matter.",
    icon: Sparkles,
  },
  {
    key: "solution",
    title: "Solution",
    description: "The focused product approach.",
    icon: Puzzle,
  },
  {
    key: "channels",
    title: "Channels",
    description: "Paths to reach and activate customers.",
    icon: Megaphone,
  },
  {
    key: "revenueStreams",
    title: "Revenue Streams",
    description: "How the business can earn.",
    icon: BadgeDollarSign,
  },
  {
    key: "costStructure",
    title: "Cost Structure",
    description: "Major costs and operating constraints.",
    icon: Target,
  },
  {
    key: "keyMetrics",
    title: "Key Metrics",
    description: "Signals that show traction and health.",
    icon: Gauge,
  },
  {
    key: "unfairAdvantage",
    title: "Unfair Advantage",
    description: "Defensible strengths competitors cannot copy easily.",
    icon: Fingerprint,
  },
] as const;
