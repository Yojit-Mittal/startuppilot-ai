export const PERSONA_FIELDS = [
  "personaName",
  "ageRange",
  "gender",
  "occupation",
  "location",
  "education",
  "incomeRange",
  "companySize",
  "industry",
  "bio",
  "goals",
  "painPoints",
  "motivations",
  "behaviours",
  "preferredChannels",
  "buyingTriggers",
  "objections",
  "preferredContent",
  "technologyUsage",
  "personalityTraits",
  "quote",
  "avatarSeed",
] as const;

export type PersonaField = (typeof PERSONA_FIELDS)[number];

export const PERSONA_SORT_OPTIONS = ["newest", "oldest", "alphabetical"] as const;
export type PersonaSortOption = (typeof PERSONA_SORT_OPTIONS)[number];

/** Avatar palette — each seed deterministically maps to one of these hues */
export const AVATAR_COLORS = [
  { bg: "bg-violet-500/15", text: "text-violet-600", border: "border-violet-500/20" },
  { bg: "bg-sky-500/15",    text: "text-sky-600",    border: "border-sky-500/20" },
  { bg: "bg-emerald-500/15",text: "text-emerald-600",border: "border-emerald-500/20" },
  { bg: "bg-rose-500/15",   text: "text-rose-600",   border: "border-rose-500/20" },
  { bg: "bg-amber-500/15",  text: "text-amber-600",  border: "border-amber-500/20" },
  { bg: "bg-cyan-500/15",   text: "text-cyan-600",   border: "border-cyan-500/20" },
  { bg: "bg-fuchsia-500/15",text: "text-fuchsia-600",border: "border-fuchsia-500/20" },
  { bg: "bg-lime-500/15",   text: "text-lime-600",   border: "border-lime-500/20" },
] as const;

export function avatarColorFromSeed(seed: string) {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
}

export function personaInitials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}
