import { CalendarDays, CheckCircle2, Mail, ShieldCheck, UserRound } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getCurrentUser } from "@/lib/auth/session";
import { PageContainer, PageHeader } from "@/components/dashboard";

export default async function AccountPage() {
  const user = await getCurrentUser();
  if (!user) return null;
  const created = new Date(user.created_at).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
  const fullName = user.user_metadata?.full_name ?? user.user_metadata?.name ?? "Startup builder";

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Account center"
        title="Account"
        description="Review the account details and authentication status connected to your workspace."
        breadcrumbs={[{ label: "Account" }]}
      />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border-border/70 bg-card/80 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base">Account details</CardTitle>
            <p className="text-sm text-muted-foreground">Information provided by your authentication provider.</p>
          </CardHeader>
          <CardContent className="space-y-5">
            <AccountRow icon={Mail} label="Email" value={user.email ?? "Not provided"} status={user.email_confirmed_at ? "Verified" : "Unverified"} />
            <AccountRow icon={ShieldCheck} label="Account status" value="Active" status="In good standing" />
            <AccountRow icon={CalendarDays} label="Account created" value={created} />
          </CardContent>
        </Card>
        <Card className="border-border/70 bg-card/80 shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base"><UserRound className="h-4 w-4 text-primary" />Profile</CardTitle>
            <p className="text-sm text-muted-foreground">Your profile information is used for workspace collaboration and project ownership.</p>
          </CardHeader>
          <CardContent>
            <div className="rounded-xl border border-primary/20 bg-primary/[0.04] p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-lg font-semibold">{typeof fullName === "string" ? fullName : "Startup builder"}</p>
                  <p className="mt-1 text-sm text-muted-foreground">Account profile changes are managed through your authentication provider.</p>
                </div>
                <Badge variant="success">Active</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </PageContainer>
  );
}

function AccountRow({ icon: Icon, label, value, status }: { icon: typeof Mail; label: string; value: string; status?: string }) {
  return <div className="flex items-center gap-3"><div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground"><Icon className="h-4 w-4" /></div><div className="min-w-0 flex-1"><p className="text-xs text-muted-foreground">{label}</p><p className="mt-1 truncate text-sm font-medium">{value}</p></div>{status && <Badge variant="outline" className="shrink-0 gap-1 text-[10px]"><CheckCircle2 className="h-3 w-3 text-emerald-500" />{status}</Badge>}</div>;
}
