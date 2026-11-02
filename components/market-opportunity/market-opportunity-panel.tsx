'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation } from '@tanstack/react-query';
import { AlertTriangle, ArrowRight, DollarSign, Loader2, Pencil, Rocket, Save, Target, Sparkles, TrendingUp, Users, CheckCircle2, ShieldCheck, ShieldAlert, LineChart, Globe2, Lightbulb, Clock3, Undo2, Zap } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import { formatProjectDate } from '@/lib/projects/utils';
import { updateMarketOpportunityFrameworkAction, restoreMarketOpportunityVersionAction } from '@/app/dashboard/projects/[id]/market-opportunity/actions';
import { createJob } from '@/app/dashboard/jobs/actions';
import { MO_FRAMEWORKS, MO_FRAMEWORK_LABELS, SCORE_LABELS, GTM_SECTIONS, type MOFramework } from '@/lib/market-opportunity/constants';
import type { SerializedMarketOpportunityAnalysis, SerializedMarketOpportunity, SerializedGoToMarket, SerializedInvestorReadiness } from '@/lib/market-opportunity/utils';

interface Props {
  projectId: string;
  analysis: SerializedMarketOpportunityAnalysis | null;
  versionHistory: { analysisVersion: number; createdAt: string; generatedByAI: boolean }[];
  currentVersion: number | undefined;
  isProjectDeleted?: boolean;
}

type MarketOpportunityVersion = Props['versionHistory'][number];

type MOToolbarProps = {
  isGenerating: boolean;
  onGenerate: () => void;
  hasAnalysis: boolean;
  isProjectDeleted?: boolean;
  activeTab: MOFramework;
  setActiveTab: (tab: MOFramework) => void;
  errorMessage: string | null;
};

export function MarketOpportunityPanel({ projectId, analysis, versionHistory, currentVersion, isProjectDeleted }: Props) {
  const router = useRouter();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<MOFramework>('market');

  const generateMutation = useMutation({
    mutationFn: () => createJob({ projectId, jobType: 'GenerateMarketOpportunity' }),
    onSuccess: (res) => {
      if (res.success) {
        setErrorMessage(null);
        router.refresh();
      } else {
        setErrorMessage(res.error || 'Failed to generate analysis.');
      }
    },
    onError: (e) => setErrorMessage(e.message),
  });

  return (
    <div className="space-y-6">
      <MOToolbar 
        isGenerating={generateMutation.isPending}
        onGenerate={() => generateMutation.mutate()}
        hasAnalysis={!!analysis}
        isProjectDeleted={isProjectDeleted}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        errorMessage={errorMessage}
      />

      {!analysis ? (
        <EmptyState onGenerate={() => generateMutation.mutate()} isGenerating={generateMutation.isPending} disabled={isProjectDeleted} />
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-[1fr_300px] gap-6 items-start">
          <MODashboard analysis={analysis} projectId={projectId} activeTab={activeTab} />
          <MOHistory versionHistory={versionHistory} currentVersion={analysis.analysisVersion} projectId={projectId} disabled={isProjectDeleted} />
        </div>
      )}
    </div>
  );
}

function MOToolbar({ isGenerating, onGenerate, hasAnalysis, isProjectDeleted, activeTab, setActiveTab, errorMessage }: MOToolbarProps) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Market Opportunity & Investor Readiness</h2>
          <p className="text-muted-foreground mt-1">Analyze TAM/SAM/SOM, go-to-market strategy, and investor metrics.</p>
        </div>
        <GenerateMOButton isGenerating={isGenerating} onGenerate={onGenerate} disabled={isProjectDeleted} />
      </div>
      
      {errorMessage && (
        <div className="p-4 bg-destructive/10 text-destructive text-sm rounded-md border border-destructive/20 flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
          <p>{errorMessage}</p>
        </div>
      )}

      {hasAnalysis && (
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as MOFramework)} className="w-full">
          <TabsList className="w-full sm:w-auto grid grid-cols-3">
            {MO_FRAMEWORKS.map((fw) => (
              <TabsTrigger key={fw} value={fw}>{MO_FRAMEWORK_LABELS[fw]}</TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      )}
    </div>
  );
}

function GenerateMOButton({ isGenerating, onGenerate, disabled }: { isGenerating: boolean; onGenerate: () => void; disabled?: boolean }) {
  return (
    <Button 
      onClick={onGenerate} 
      disabled={isGenerating || disabled}
      className="bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-700 hover:to-indigo-700 text-white border-0 shadow-md transition-all hover:shadow-lg"
    >
      {isGenerating ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Sparkles className="w-4 h-4 mr-2" />}
      {isGenerating ? 'Analyzing Market...' : 'Generate Analysis'}
    </Button>
  );
}

function EmptyState({ onGenerate, isGenerating, disabled }: { onGenerate: () => void; isGenerating: boolean; disabled?: boolean }) {
  return (
    <Card className="border-dashed bg-muted/30">
      <CardContent className="flex flex-col items-center justify-center py-16 text-center">
        <div className="w-16 h-16 bg-sky-100 rounded-2xl flex items-center justify-center mb-6 ring-8 ring-sky-50">
          <DollarSign className="w-8 h-8 text-sky-600" />
        </div>
        <h3 className="text-xl font-semibold mb-2">No Market Analysis Yet</h3>
        <p className="text-muted-foreground max-w-md mb-8">
          Generate a comprehensive view of your TAM/SAM/SOM, go-to-market strategies, and evaluate your startup's investor readiness.
        </p>
        <GenerateMOButton isGenerating={isGenerating} onGenerate={onGenerate} disabled={disabled} />
      </CardContent>
    </Card>
  );
}

function MODashboard({ analysis, projectId, activeTab }: { analysis: SerializedMarketOpportunityAnalysis, projectId: string, activeTab: MOFramework }) {
  return (
    <div className="space-y-6">
      {activeTab === 'market' && analysis.marketOpportunity && (
        <MarketSizeSection data={analysis.marketOpportunity} projectId={projectId} />
      )}
      {activeTab === 'gtm' && analysis.goToMarket && (
        <GTMSection data={analysis.goToMarket} projectId={projectId} />
      )}
      {activeTab === 'investor' && analysis.investorReadiness && (
        <InvestorSection data={analysis.investorReadiness} projectId={projectId} />
      )}
    </div>
  );
}

function MarketSizeSection({ data, projectId }: { data: SerializedMarketOpportunity, projectId: string }) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Addressable Market (TAM)</CardTitle>
            <Globe2 className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.tam}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-sm font-medium text-muted-foreground">Serviceable Addressable Market (SAM)</CardTitle>
            <Target className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.sam}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-sm font-medium text-muted-foreground">Serviceable Obtainable Market (SOM)</CardTitle>
            <Zap className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.som}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Market Summary</span>
            <Badge variant="outline" className="bg-sky-50 text-sky-700 border-sky-200">
              <TrendingUp className="w-3 h-3 mr-1" />
              Growth: {data.marketGrowthRate}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground leading-relaxed">{data.marketSummary}</p>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <EditableList 
          title="Market Assumptions" 
          items={data.marketAssumptions} 
          onSave={async (items) => { await updateMarketOpportunityFrameworkAction(projectId, 'market', data.id, { marketAssumptions: items }); }} 
          icon={<Lightbulb className="w-5 h-5 text-amber-500" />}
        />
        <EditableList 
          title="Expansion Opportunities" 
          items={data.expansionOpportunities} 
          onSave={async (items) => { await updateMarketOpportunityFrameworkAction(projectId, 'market', data.id, { expansionOpportunities: items }); }} 
          icon={<Rocket className="w-5 h-5 text-indigo-500" />}
        />
        <EditableList 
          title="Market Risks" 
          items={data.marketRisks} 
          onSave={async (items) => { await updateMarketOpportunityFrameworkAction(projectId, 'market', data.id, { marketRisks: items }); }} 
          icon={<ShieldAlert className="w-5 h-5 text-red-500" />}
        />
      </div>
    </div>
  );
}

function GTMSection({ data, projectId }: { data: SerializedGoToMarket, projectId: string }) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {GTM_SECTIONS.map(section => (
          <EditableText 
            key={section.key}
            title={section.label}
            content={data[section.key as keyof SerializedGoToMarket] as string}
            onSave={async (val) => { await updateMarketOpportunityFrameworkAction(projectId, 'gtm', data.id, { [section.key]: val }); }}
          />
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <EditableList 
          title="Marketing Channels" 
          items={data.marketingChannels} 
          onSave={async (items) => { await updateMarketOpportunityFrameworkAction(projectId, 'gtm', data.id, { marketingChannels: items }); }} 
          icon={<Globe2 className="w-5 h-5 text-sky-500" />}
        />
        <EditableList 
          title="Early Adopters" 
          items={data.earlyAdopters} 
          onSave={async (items) => { await updateMarketOpportunityFrameworkAction(projectId, 'gtm', data.id, { earlyAdopters: items }); }} 
          icon={<Users className="w-5 h-5 text-purple-500" />}
        />
      </div>
    </div>
  );
}

function InvestorSection({ data, projectId }: { data: SerializedInvestorReadiness, projectId: string }) {
  const getScoreColor = (score: number) => {
    if (score >= 70) return 'text-emerald-600 bg-emerald-50 border-emerald-200';
    if (score >= 50) return 'text-amber-600 bg-amber-50 border-amber-200';
    return 'text-rose-600 bg-rose-50 border-rose-200';
  };
  const getBarColor = (score: number) => {
    if (score >= 70) return 'bg-emerald-500';
    if (score >= 50) return 'bg-amber-500';
    return 'bg-rose-500';
  };

  return (
    <div className="space-y-6">
      <Card className="overflow-hidden border-0 ring-1 ring-border shadow-sm">
        <div className="bg-gradient-to-r from-slate-100 to-slate-50 p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h3 className="text-lg font-medium text-muted-foreground mb-1">Overall Investor Readiness</h3>
            <div className="flex items-center gap-4">
              <span className="text-5xl font-extrabold tracking-tight">{data.overallScore}<span className="text-2xl text-muted-foreground/50 font-medium">/100</span></span>
            </div>
          </div>
          <div className="text-right">
            <h4 className="text-sm font-medium text-muted-foreground mb-2">Recommended Funding Stage</h4>
            <Badge className="px-4 py-1.5 text-base" variant="default">{data.fundingStageRecommendation}</Badge>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {SCORE_LABELS.map(score => {
          const val = data[score.key as keyof SerializedInvestorReadiness] as number;
          return (
            <Card key={score.key}>
              <CardContent className="pt-6">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-medium text-sm">{score.label}</span>
                  <span className="font-bold">{val}/100</span>
                </div>
                <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                  <div className={cn("h-full rounded-full", getBarColor(val))} style={{ width: `${val}%` }} />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <EditableList 
          title="Key Strengths" 
          items={data.keyStrengths} 
          onSave={async (items) => { await updateMarketOpportunityFrameworkAction(projectId, 'investor', data.id, { keyStrengths: items }); }} 
          icon={<ShieldCheck className="w-5 h-5 text-emerald-500" />}
        />
        <EditableList 
          title="Major Risks" 
          items={data.majorRisks} 
          onSave={async (items) => { await updateMarketOpportunityFrameworkAction(projectId, 'investor', data.id, { majorRisks: items }); }} 
          icon={<ShieldAlert className="w-5 h-5 text-rose-500" />}
        />
        <EditableList 
          title="Recommendations" 
          items={data.recommendations} 
          onSave={async (items) => { await updateMarketOpportunityFrameworkAction(projectId, 'investor', data.id, { recommendations: items }); }} 
          icon={<CheckCircle2 className="w-5 h-5 text-blue-500" />}
        />
      </div>
    </div>
  );
}

function EditableText({ title, content, onSave }: { title: string; content: string; onSave: (val: string) => Promise<void> }) {
  const [isEditing, setIsEditing] = useState(false);
  const [value, setValue] = useState(content);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => { setValue(content); }, [content]);

  const handleSave = async () => {
    setIsSaving(true);
    await onSave(value);
    setIsSaving(false);
    setIsEditing(false);
  };

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-3 flex flex-row items-center justify-between">
        <CardTitle className="text-base">{title}</CardTitle>
        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground" onClick={() => setIsEditing(!isEditing)} disabled={isSaving}>
          <Pencil className="w-4 h-4" />
        </Button>
      </CardHeader>
      <CardContent className="flex-1">
        {isEditing ? (
          <div className="space-y-3">
            <Textarea value={value} onChange={e => setValue(e.target.value)} className="min-h-[120px]" />
            <div className="flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => { setValue(content); setIsEditing(false); }}>Cancel</Button>
              <Button size="sm" onClick={handleSave} disabled={isSaving}>{isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}Save</Button>
            </div>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground whitespace-pre-wrap">{content}</p>
        )}
      </CardContent>
    </Card>
  );
}

function EditableList({ title, items, icon, onSave }: { title: string; items: string[]; icon: React.ReactNode; onSave: (items: string[]) => Promise<void> }) {
  const [isEditing, setIsEditing] = useState(false);
  const [currentItems, setCurrentItems] = useState(items);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => { setCurrentItems(items); }, [items]);

  const handleSave = async () => {
    setIsSaving(true);
    await onSave(currentItems.filter(i => i.trim() !== ''));
    setIsSaving(false);
    setIsEditing(false);
  };

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-3 flex flex-row items-center justify-between">
        <div className="flex items-center gap-2">
          {icon}
          <CardTitle className="text-base">{title}</CardTitle>
        </div>
        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground" onClick={() => setIsEditing(!isEditing)} disabled={isSaving}>
          <Pencil className="w-4 h-4" />
        </Button>
      </CardHeader>
      <CardContent className="flex-1">
        {isEditing ? (
          <div className="space-y-3">
            {currentItems.map((item, idx) => (
              <Input key={idx} value={item} onChange={e => {
                const newItems = [...currentItems];
                newItems[idx] = e.target.value;
                setCurrentItems(newItems);
              }} />
            ))}
            <Button variant="outline" size="sm" className="w-full text-xs" onClick={() => setCurrentItems([...currentItems, ''])}>+ Add Item</Button>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" size="sm" onClick={() => { setCurrentItems(items); setIsEditing(false); }}>Cancel</Button>
              <Button size="sm" onClick={handleSave} disabled={isSaving}>{isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}Save</Button>
            </div>
          </div>
        ) : (
          <ul className="space-y-2">
            {items.map((item, idx) => (
              <li key={idx} className="text-sm text-muted-foreground flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-primary/40 shrink-0 mt-1.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

function MOHistory({ versionHistory, currentVersion, projectId, disabled }: { versionHistory: MarketOpportunityVersion[]; currentVersion: number | undefined; projectId: string; disabled?: boolean }) {
  const router = useRouter();
  const [isRestoring, setIsRestoring] = useState(false);

  const handleRestore = async (version: number) => {
    setIsRestoring(true);
    const res = await restoreMarketOpportunityVersionAction(projectId, version);
    if (res.success && res.data) {
      router.push(`?tab=market-opportunity&moVersion=${res.data.analysisVersion}`);
      router.refresh();
    }
    setIsRestoring(false);
  };

  return (
    <Card className="sticky top-6">
      <CardHeader>
        <CardTitle className="text-sm font-semibold flex items-center gap-2">
          <Clock3 className="w-4 h-4" /> Version History
        </CardTitle>
      </CardHeader>
      <CardContent className="px-2">
        <div className="space-y-1">
          {versionHistory.map((v) => (
            <div key={v.analysisVersion} className={cn("p-2 rounded-md flex flex-col gap-2 transition-colors", currentVersion === v.analysisVersion ? "bg-primary/5 border border-primary/10" : "hover:bg-muted/50")}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Badge variant={currentVersion === v.analysisVersion ? "default" : "secondary"} className="text-[10px] px-1.5 h-5">v{v.analysisVersion}</Badge>
                  {v.generatedByAI && <Sparkles className="w-3 h-3 text-amber-500" />}
                </div>
                <span className="text-xs text-muted-foreground">{formatProjectDate(v.createdAt)}</span>
              </div>
              {currentVersion !== v.analysisVersion && (
                <div className="flex gap-2">
                  <Button variant="ghost" size="sm" className="h-7 text-xs flex-1" onClick={() => router.push(`?tab=market-opportunity&moVersion=${v.analysisVersion}`)}>View</Button>
                  <Button variant="outline" size="sm" className="h-7 text-xs flex-1" disabled={isRestoring || disabled} onClick={() => handleRestore(v.analysisVersion)}>
                    <Undo2 className="w-3 h-3 mr-1" /> Restore
                  </Button>
                </div>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
