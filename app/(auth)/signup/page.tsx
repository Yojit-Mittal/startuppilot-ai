import { SignupForm } from "@/components/auth/signup-form";
import { getSafePostAuthPath } from "@/lib/auth/redirects";

type SignupPageProps = { searchParams?: Promise<{ next?: string }> };
export default async function SignupPage({ searchParams }: SignupPageProps) {
  const params = (await searchParams) ?? {};
  const nextPath = getSafePostAuthPath(params.next);
  return <SignupForm nextPath={nextPath} />;
}
