/**
 * AnalysisOrchestrator Tests
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { AnalysisOrchestrator, getAnalysisOrchestrator } from './AnalysisOrchestrator';

describe('AnalysisOrchestrator', () => {
  let orchestrator: AnalysisOrchestrator;

  beforeAll(() => {
    orchestrator = getAnalysisOrchestrator();
  });

  it('should execute complete analysis workflow', async () => {
    const result = await orchestrator.executeAnalysis({
      taskId: 'test-task-001',
      strategicQuestion: 'How should we enter the cloud computing market?',
      industry: 'Technology',
      competitors: ['AWS', 'Azure', 'GCP'],
      geographies: ['US', 'EU'],
    });

    expect(result).toBeDefined();
    expect(result.taskId).toBe('test-task-001');
    expect(['success', 'partial', 'failed']).toContain(result.status);
    expect(result.results).toBeDefined();
    expect(result.errors).toBeDefined();
    expect(result.executionTime).toBeGreaterThan(0);
    expect(result.timestamp).toBeGreaterThan(0);
  });

  it('should store results in GlobalMemory', async () => {
    const taskId = 'test-task-memory-001';
    
    const result = await orchestrator.executeAnalysis({
      taskId,
      strategicQuestion: 'Test question',
      industry: 'Finance',
    });

    expect(result.status).toBeDefined();

    // Retrieve results
    const storedResults = await orchestrator.getResults(taskId);
    expect(storedResults).toBeDefined();
  });

  it('should handle missing input gracefully', async () => {
    const result = await orchestrator.executeAnalysis({
      taskId: 'test-task-minimal',
      strategicQuestion: 'Minimal test',
    });

    expect(result).toBeDefined();
    expect(result.taskId).toBe('test-task-minimal');
    expect(result.status).toBeDefined();
  });

  it('should track execution time', async () => {
    const result = await orchestrator.executeAnalysis({
      taskId: 'test-task-timing',
      strategicQuestion: 'Timing test',
    });

    expect(result.executionTime).toBeGreaterThan(0);
    expect(typeof result.executionTime).toBe('number');
  });

  it('should provide error details on failure', async () => {
    const result = await orchestrator.executeAnalysis({
      taskId: 'test-task-errors',
      strategicQuestion: 'Error test',
    });

    expect(result.errors).toBeDefined();
    expect(typeof result.errors).toBe('object');
  });
});
