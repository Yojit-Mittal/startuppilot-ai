import { LoginForm } from "@/components/auth/login-form";
import { getSafePostAuthPath } from "@/lib/auth/redirects";

type LoginPageProps = { searchParams?: Promise<{ next?: string; error?: string; verified?: string }> };

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = (await searchParams) ?? {};
  const nextPath = getSafePostAuthPath(params.next);
  return <LoginForm nextPath={nextPath} initialError={params.error} initialMessage={params.verified === "1" ? "Email verified. You can sign in now." : undefined} />;
}
