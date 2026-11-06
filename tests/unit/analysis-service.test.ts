import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  createGeminiClient: vi.fn(),
  generateJson: vi.fn(),
  buildPrompt: vi.fn(),
  parse: vi.fn(),
  getNextVersion: vi.fn(),
  createAnalysis: vi.fn(),
}));

vi.mock('@/services/ai/gemini-client', () => ({
  GeminiClient: class {
    constructor(options: unknown) {
      mocks.createGeminiClient(options);
      return { generateJson: mocks.generateJson };
    }
  },
}));

vi.mock('@/services/ai/prompt-builder', () => ({
  PromptBuilder: { buildStartupAnalysisPrompt: mocks.buildPrompt },
}));

vi.mock('@/services/ai/response-parser', () => ({
  ResponseParser: { parse: mocks.parse },
}));

vi.mock('@/services/ai/retry-handler', () => ({
  RetryHandler: { onceOnValidationFailure: (operation: () => unknown) => operation() },
}));

vi.mock('@/repositories/analysis-repository', () => ({
  AnalysisRepository: {
    getNextVersion: mocks.getNextVersion,
    create: mocks.createAnalysis,
  },
}));

import { AnalysisService } from '@/services/ai/analysis-service';

describe('AnalysisService', () => {
  beforeEach(() => {
    Object.values(mocks).forEach((mock) => mock.mockReset());
  });

  it('uses the extended timeout only for background startup analysis', async () => {
    const project = { id: 'project-1' };
    const parsed = { summary: 'Validated analysis' };
    const saved = { id: 'analysis-1' };
    mocks.buildPrompt.mockReturnValue('analysis prompt');
    mocks.generateJson.mockResolvedValue('{"summary":"Validated analysis"}');
    mocks.parse.mockReturnValue(parsed);
    mocks.getNextVersion.mockResolvedValue(1);
    mocks.createAnalysis.mockResolvedValue(saved);

    await expect(AnalysisService.generate(project as never)).resolves.toBe(saved);

    expect(mocks.createGeminiClient).toHaveBeenCalledWith({ timeoutMs: 90_000 });
  });
});
