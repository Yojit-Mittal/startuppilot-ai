import type { User } from "@supabase/supabase-js";

/** A view model derived from Supabase Auth user metadata; no auth table is required. */
export interface AuthProfile {
  id: string;
  fullName: string;
  avatarUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

export function profileFromUser(user: User): AuthProfile {
  const metadata = user.user_metadata ?? {};
  return {
    id: user.id,
    fullName: String(metadata.full_name ?? metadata.name ?? ""),
    avatarUrl: typeof metadata.avatar_url === "string" ? metadata.avatar_url : null,
    createdAt: user.created_at,
    updatedAt: user.updated_at ?? user.created_at,
  };
}
