import { applyInsightToPlan } from '$lib/engine/matchInsights';
import type { MatchInsight } from '$lib/engine/insights/insightTypes';
import type { MatchPlan } from '$lib/engine/types';
import { describeErrorForPeople } from './friendlyErrors';
import type { WorkspaceContext } from './workspaceContext.svelte';
import { findStageById, updateStageById } from './workspaceState.svelte';

// Long enough to skip the in-between states of a quick double change,
// short enough that results still feel instant.
const LIVE_UPDATE_DELAY_IN_MILLISECONDS = 160;

export function createPlanActions({ session, stageRunner, history, announce }: WorkspaceContext) {
	const pendingUpdateByStageId = new Map<string, ReturnType<typeof setTimeout>>();

	async function updateResults(stageId: string): Promise<boolean> {
		try {
			return await stageRunner.runStageAndDependents(stageId);
		} catch (error) {
			console.error('[planActions] Could not update the results', error);
			session.friendlyErrorMessage = describeErrorForPeople(error);
			return false;
		}
	}

	function scheduleResultsUpdate(stageId: string): boolean {
		clearTimeout(pendingUpdateByStageId.get(stageId));
		const pendingUpdate = setTimeout(
			() => void updateResults(stageId),
			LIVE_UPDATE_DELAY_IN_MILLISECONDS
		);
		pendingUpdateByStageId.set(stageId, pendingUpdate);
		return true;
	}

	function changePlan(stageId: string, updatedPlan: MatchPlan): boolean {
		history.remember();
		updateStageById(session, stageId, { plan: updatedPlan });
		return scheduleResultsUpdate(stageId);
	}

	function acceptInsight(stageId: string, insight: MatchInsight): boolean {
		const stage = findStageById(session, stageId);
		if (!stage) return false;

		changePlan(stageId, applyInsightToPlan($state.snapshot(stage.plan), insight));

		const { affectedRowCount } = insight;
		const rowNoun = affectedRowCount === 1 ? 'row' : 'rows';
		return announce(`${affectedRowCount} ${rowNoun} sorted`);
	}

	function confirmRule(stageId: string, ruleId: string): boolean {
		const stage = findStageById(session, stageId);
		if (!stage) return false;

		const suggestedRuleIds = stage.suggestedRuleIds.filter(
			(suggestedRuleId) => suggestedRuleId !== ruleId
		);
		return updateStageById(session, stageId, { suggestedRuleIds });
	}

	return { changePlan, acceptInsight, confirmRule };
}
