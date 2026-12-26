import type { MatchPlan } from '$lib/engine/types';
import type { StageInput } from '$lib/engine/workflowTypes';
import type { StageState } from './workflowModel';

const DEFAULT_DATE_WINDOW_IN_DAYS = 3;

export function buildEmptyPlan(): MatchPlan {
	return {
		keyRules: [],
		compareRules: [],
		fallbackMatching: {
			isEnabled: false,
			amountRuleId: null,
			dateRuleId: null,
			dateWindowDays: DEFAULT_DATE_WINDOW_IN_DAYS
		}
	};
}

function findNextStageNumber(stages: StageState[]): number {
	return Math.max(0, ...stages.map((stage) => stage.stageNumber)) + 1;
}

export function createStageState(
	stages: StageState[],
	leftInput: StageInput,
	rightInput: StageInput
): StageState {
	const stageNumber = findNextStageNumber(stages);

	return {
		stageId: `stage-${stageNumber}-${Date.now().toString(36)}`,
		stageNumber,
		leftInput,
		rightInput,
		plan: buildEmptyPlan(),
		outputColumns: null,
		leftOverview: null,
		rightOverview: null,
		suggestedRuleIds: [],
		confidenceLevel: 'high',
		runSummary: null
	};
}
