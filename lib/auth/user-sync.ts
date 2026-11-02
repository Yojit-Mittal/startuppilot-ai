import type { User } from "@supabase/supabase-js";
import { ProjectRepository } from "@/repositories/project-repository";

export async function syncAuthUser(user: User | null | undefined) {
  if (!user) return null;

  const metadata = user.user_metadata ?? {};

  return ProjectRepository.ensureUser({
    id: user.id,
    email: user.email,
    name:
      typeof metadata.full_name === "string"
        ? metadata.full_name
        : typeof metadata.name === "string"
          ? metadata.name
          : null,
    image: typeof metadata.avatar_url === "string" ? metadata.avatar_url : null,
  });
}
