import type { ResultViewContext } from '$lib/engine/results/resultItems';
import type { DataTable } from '$lib/engine/types';
import type { StageRunResult } from '$lib/engine/workflowRunner';
import type { TableId, TableLabels, WorkflowStage } from '$lib/engine/workflowTypes';

export type CompletedStage = {
	stage: WorkflowStage;
	runResult: StageRunResult;
	labels: TableLabels;
};

/** Everything the engine remembers between requests. */
export type EngineMemory = {
	tablesById: Map<TableId, DataTable>;
	completedStagesById: Map<string, CompletedStage>;
};

export function createEngineMemory(): EngineMemory {
	return {
		tablesById: new Map(),
		completedStagesById: new Map()
	};
}

export function requireCompletedStage(memory: EngineMemory, stageId: string): CompletedStage {
	const completedStage = memory.completedStagesById.get(stageId);
	if (!completedStage) throw new Error('Please run this step first.');
	return completedStage;
}

export function buildViewContext({ stage, runResult }: CompletedStage): ResultViewContext {
	return {
		leftTable: runResult.effectiveLeftTable,
		rightTable: runResult.effectiveRightTable,
		plan: stage.plan,
		outcome: runResult.outcome
	};
}
