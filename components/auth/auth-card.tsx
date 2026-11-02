import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function AuthCard({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return <Card glass className="border-white/15 bg-white/[0.08] text-white shadow-2xl shadow-indigo-950/30 backdrop-blur-2xl"><CardHeader className="space-y-2 pb-5"><CardTitle className="text-2xl tracking-tight text-white">{title}</CardTitle><CardDescription className="text-sm leading-relaxed text-white/55">{description}</CardDescription></CardHeader><CardContent>{children}</CardContent></Card>;
}
