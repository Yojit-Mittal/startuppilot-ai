'use server';

import { revalidatePath } from 'next/cache';
import { requireAuth } from '@/lib/auth/session';
import { ProjectRepository } from '@/repositories/project-repository';
import { MarketOpportunityService, MarketOpportunityVersionManager } from '@/services/marketOpportunity';
import { MarketOpportunityRepository } from '@/repositories/market-opportunity-repository';
import { serializeMarketOpportunityAnalysis } from '@/lib/market-opportunity/utils';
import { toFriendlyAiError } from '@/services/ai/errors';
import type { Prisma, ProjectPermission } from '@prisma/client';
import type { MOFramework } from '@/lib/market-opportunity/constants';
import { refreshHealthAfterMutation } from '@/services/health';

async function verifyProjectAccess(projectId: string, permission: ProjectPermission = 'READ') {
  const user = await requireAuth();
  const project = await ProjectRepository.findByIdForUser(user.id, projectId, permission);
  if (!project) throw new Error('Project not found or unauthorized');
  return project;
}

export async function generateMarketOpportunityAction(projectId: string) {
  try {
    const project = await verifyProjectAccess(projectId, 'WRITE');
    const analysis = await MarketOpportunityService.generateAnalysis(project);
    await refreshHealthAfterMutation(projectId);
    revalidatePath(`/dashboard/projects/${projectId}`);
    return { success: true as const, data: serializeMarketOpportunityAnalysis(analysis) };
  } catch (error) {
    return { success: false as const, error: toFriendlyAiError(error) };
  }
}

function sanitizeMOPatch(data: Record<string, unknown>) {
  const blocked = new Set(['id', 'analysisId', 'createdAt', 'updatedAt']);
  return Object.fromEntries(Object.entries(data).filter(([key]) => !blocked.has(key)));
}

export async function getMarketOpportunityAnalysis(projectId: string, version?: number) {
  try {
    await verifyProjectAccess(projectId);
    const analysis = version 
      ? await MarketOpportunityRepository.getAnalysisByVersion(projectId, version)
      : await MarketOpportunityRepository.getLatestAnalysis(projectId);
    
    return analysis ? serializeMarketOpportunityAnalysis(analysis) : null;
  } catch {
    return null;
  }
}

export async function getMarketOpportunityVersionHistory(projectId: string) {
  try {
    await verifyProjectAccess(projectId);
    const history = await MarketOpportunityRepository.getVersionHistory(projectId);
    return history.map(h => ({
      analysisVersion: h.analysisVersion,
      createdAt: h.createdAt.toISOString(),
      generatedByAI: h.generatedByAI,
    }));
  } catch {
    return [];
  }
}

export async function updateMarketOpportunityFrameworkAction(
  projectId: string,
  framework: MOFramework,
  entityId: string,
  data: Record<string, unknown>
) {
  try {
    await verifyProjectAccess(projectId, 'WRITE');
    const safeData = sanitizeMOPatch(data);
    switch (framework) {
      case 'market':
        await MarketOpportunityRepository.updateMarketOpportunity(projectId, entityId, safeData as Prisma.MarketOpportunityUpdateInput);
        break;
      case 'gtm':
        await MarketOpportunityRepository.updateGoToMarket(projectId, entityId, safeData as Prisma.GoToMarketStrategyUpdateInput);
        break;
      case 'investor':
        await MarketOpportunityRepository.updateInvestorReadiness(projectId, entityId, safeData as Prisma.InvestorReadinessUpdateInput);
        break;
    }
    await refreshHealthAfterMutation(projectId);
    revalidatePath(`/dashboard/projects/${projectId}`);
    return { success: true as const };
  } catch (error) {
    return { success: false as const, error: error instanceof Error ? error.message : 'Failed to update' };
  }
}

export async function restoreMarketOpportunityVersionAction(projectId: string, version: number) {
  try {
    await verifyProjectAccess(projectId, 'WRITE');
    const result = await MarketOpportunityVersionManager.restoreVersion(projectId, version);
    await refreshHealthAfterMutation(projectId);
    revalidatePath(`/dashboard/projects/${projectId}`);
    return { success: true as const, data: serializeMarketOpportunityAnalysis(result) };
  } catch (error) {
    return { success: false as const, error: error instanceof Error ? error.message : 'Failed to restore version' };
  }
}

export async function deleteMarketOpportunityVersionAction(projectId: string, version: number) {
  try {
    await verifyProjectAccess(projectId, 'WRITE');
    await MarketOpportunityRepository.deleteAnalysisVersion(projectId, version);
    await refreshHealthAfterMutation(projectId);
    revalidatePath(`/dashboard/projects/${projectId}`);
    return { success: true as const };
  } catch (error) {
    return { success: false as const, error: error instanceof Error ? error.message : 'Failed to delete version' };
  }
}
