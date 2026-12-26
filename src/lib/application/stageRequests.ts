import { findMatchInsights } from '$lib/engine/matchInsights';
import { selectRowsForCategory } from '$lib/engine/resultViews';
import type { ResultViewContext } from '$lib/engine/results/resultItems';
import { countRowsMatchedInEveryStep } from '$lib/engine/stageTables';
import { runWorkflowStage } from '$lib/engine/workflowRunner';
import type {
	CategoryCounts,
	EngineRequestOfType,
	EngineResponseOfType
} from '$lib/ports/matchingEngine';
import { buildViewContext, type CompletedStage, type EngineMemory } from './engineMemory';
import { buildTableOverview } from './tableOverview';

export function runStage(
	{ tablesById, completedStagesById }: EngineMemory,
	{ stage, labels }: EngineRequestOfType<'run_stage'>
): EngineResponseOfType<'stage_completed'> {
	const runResult = runWorkflowStage(tablesById, stage, labels);
	const completedStage: CompletedStage = { stage, runResult, labels };
	completedStagesById.set(stage.stageId, completedStage);

	const viewContext = buildViewContext(completedStage);
	return {
		responseType: 'stage_completed',
		insights: findMatchInsights(viewContext),
		summary: runResult.outcome.summary,
		categoryCounts: countRowsPerCategory(viewContext),
		outputOverview: buildTableOverview(runResult.outputTable),
		matchedInEveryStep: countRowsMatchedInEveryStep(runResult.outputTable)
	};
}

function countRowsPerCategory(viewContext: ResultViewContext): CategoryCounts {
	return {
		needs_review: selectRowsForCategory(viewContext, 'needs_review').length,
		only_left: viewContext.outcome.onlyInLeft.length,
		only_right: viewContext.outcome.onlyInRight.length,
		matched: selectRowsForCategory(viewContext, 'matched').length
	};
}
