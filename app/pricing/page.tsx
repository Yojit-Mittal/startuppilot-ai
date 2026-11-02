import Link from 'next/link';
import { Check } from 'lucide-react';
import { Footer, Navbar } from '@/components/landing';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';

const plans = [
  {
    name: 'Explorer',
    price: '$0',
    description: 'A practical starting point for validating your next idea.',
    features: ['One active project', 'AI startup analysis', 'Lean canvas workspace'],
  },
  {
    name: 'Builder',
    price: '$29',
    description: 'For founders turning a validated idea into an execution plan.',
    features: ['Unlimited projects', 'Competitor and market research', 'Strategy, roadmap, and reporting'],
    featured: true,
  },
  {
    name: 'Team',
    price: '$79',
    description: 'A shared planning space for startup teams and advisors.',
    features: ['Everything in Builder', 'Collaborative workspaces', 'Team roles and shared intelligence'],
  },
];

export default function PricingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />
      <main className="flex-1 pt-32 pb-20">
        <section className="container mx-auto px-4 md:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-wider text-primary">Simple, founder-friendly plans</p>
            <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">StartupPilot AI Pricing</h1>
            <p className="mt-5 text-lg text-muted-foreground">
              Choose the workspace that matches your stage. Upgrade when your startup needs deeper collaboration.
            </p>
          </div>

          <div className="mx-auto mt-14 grid max-w-6xl gap-6 lg:grid-cols-3">
            {plans.map((plan) => (
              <Card key={plan.name} className={plan.featured ? 'border-primary shadow-lg shadow-primary/10' : undefined}>
                <CardHeader>
                  {plan.featured && <p className="text-sm font-semibold text-primary">Most popular</p>}
                  <CardTitle className="text-2xl">{plan.name}</CardTitle>
                  <p className="text-4xl font-bold">{plan.price}<span className="text-base font-normal text-muted-foreground">/month</span></p>
                  <p className="text-sm leading-6 text-muted-foreground">{plan.description}</p>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3 text-sm">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-3">
                        <Check aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
                <CardFooter>
                  <Button asChild className="w-full" variant={plan.featured ? 'default' : 'outline'}>
                    <Link href="/signup">Get started</Link>
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
