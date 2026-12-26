import type { TableId, WorkflowStage } from '$lib/engine/workflowTypes';
import type { StageRunSummary, TableOverview } from '$lib/ports/matchingEngine';

// The rest of the app reaches the workflow helpers through this module.

export type WorkflowFile = {
	tableId: TableId;
	fileLetter: string;
	overview: TableOverview;
};

export type StageState = WorkflowStage & {
	leftOverview: TableOverview | null;
	rightOverview: TableOverview | null;
	suggestedRuleIds: string[];
	confidenceLevel: 'high' | 'medium' | 'low';
	runSummary: StageRunSummary | null;
};
