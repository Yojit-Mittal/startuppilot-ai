import { ArrowUpRight, BookOpen, CircleHelp, FileText, Keyboard, LifeBuoy, MessageCircle, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageContainer, PageHeader } from "@/components/dashboard";

const resources = [
  { title: "Documentation", description: "Learn the fundamentals of organizing startup work in StartupPilot.", icon: BookOpen },
  { title: "Frequently asked questions", description: "Quick answers to common workspace and account questions.", icon: CircleHelp },
  { title: "Contact support", description: "Reach the team when you need a human to help you move forward.", icon: MessageCircle },
  { title: "Keyboard shortcuts", description: "A reference for navigating the dashboard efficiently.", icon: Keyboard },
  { title: "Release notes", description: "See what is new across the StartupPilot experience.", icon: FileText },
];

export default function HelpPage() {
  return <PageContainer><PageHeader eyebrow="Support center" title="How can we help?" description="Explore the resources below. They are presented as UI previews while the support experience is being prepared." breadcrumbs={[{ label: "Help & support" }]} action={<Button disabled variant="outline" size="sm" className="gap-2"><LifeBuoy className="h-3.5 w-3.5" />Contact support</Button>} /><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{resources.map((resource) => <Card key={resource.title} className="group border-border/70 bg-card/80 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"><CardHeader><div className="flex items-center justify-between"><div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary"><resource.icon className="h-5 w-5" /></div><ArrowUpRight className="h-4 w-4 text-muted-foreground/50 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" /></div><CardTitle className="pt-2 text-sm">{resource.title}</CardTitle></CardHeader><CardContent><p className="text-xs leading-5 text-muted-foreground">{resource.description}</p><Button disabled variant="link" size="sm" className="mt-3 h-auto px-0 text-xs">Explore resource</Button></CardContent></Card>)}</div><Card className="mt-6 overflow-hidden border-primary/20 bg-gradient-to-br from-primary/[0.1] via-card to-cyan-500/[0.06] shadow-sm"><CardContent className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between"><div className="flex items-start gap-3"><div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"><Sparkles className="h-5 w-5" /></div><div><h2 className="text-sm font-semibold">Need a starting point?</h2><p className="mt-1 text-xs leading-5 text-muted-foreground">The getting-started guide will walk you through the workspace when it becomes available.</p></div></div><Button disabled size="sm">Open guide</Button></CardContent></Card></PageContainer>;
}
