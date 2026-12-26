import { scoreColumnPartners } from '$lib/engine/columnPartnerScores';
import { resolveStageInput, suggestPlanForStageInputs } from '$lib/engine/workflowRunner';
import type { EngineRequestOfType, EngineResponseOfType } from '$lib/ports/matchingEngine';
import type { EngineMemory } from './engineMemory';
import { buildTableOverview } from './tableOverview';

export function suggestStagePlan(
	{ tablesById }: EngineMemory,
	{ leftInput, rightInput }: EngineRequestOfType<'suggest_stage_plan'>
): EngineResponseOfType<'stage_plan_suggested'> {
	const { suggestedPlan, effectiveLeftTable, effectiveRightTable } = suggestPlanForStageInputs(
		tablesById,
		leftInput,
		rightInput
	);
	return {
		responseType: 'stage_plan_suggested',
		suggestedPlan,
		leftOverview: buildTableOverview(effectiveLeftTable),
		rightOverview: buildTableOverview(effectiveRightTable)
	};
}

export function scorePartnersOfColumn(
	{ tablesById }: EngineMemory,
	{ sourceInput, targetInput, source, targetSources }: EngineRequestOfType<'score_column_partners'>
): EngineResponseOfType<'column_partners_scored'> {
	const sourceTable = resolveStageInput(tablesById, sourceInput);
	const targetTable = resolveStageInput(tablesById, targetInput);
	return {
		responseType: 'column_partners_scored',
		partnerScores: scoreColumnPartners(sourceTable, targetTable, source, targetSources)
	};
}
