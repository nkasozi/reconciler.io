import type { SuggestedPlan } from '$lib/engine/planSuggester';
import type { StageInput, WorkflowStage } from '$lib/engine/workflowTypes';
import type { EngineResponseOfType, MatchingEngineGateway } from '$lib/ports/matchingEngine';
import { findStagesDependingOn } from '../workflow/stageDependencies';
import { labelsForStage } from '../workflow/workflowLabels';
import type { StageState } from '../workflow/workflowModel';
import { createLatestRequestTracker } from './latestRequestTracker';
import { createResultPages } from './resultPages.svelte';
import { findStageById, updateStageById, type WorkspaceState } from './workspaceState.svelte';

function listRulesWorthConfirming({ plan, confidenceLevel }: SuggestedPlan): string[] {
	if (confidenceLevel === 'high') return [];
	return [...plan.keyRules, ...plan.compareRules].map((rule) => rule.ruleId);
}

function haveSameColumns(firstStage: StageState, secondStage: StageState): boolean {
	const describeColumns = ({ leftOverview, rightOverview }: StageState): string =>
		JSON.stringify([leftOverview?.columnNames, rightOverview?.columnNames]);

	return describeColumns(firstStage) === describeColumns(secondStage);
}

function removeFirstOccurrence(items: string[], removedItem: string): string[] {
	const removedPosition = items.indexOf(removedItem);
	return items.filter((_, position) => position !== removedPosition);
}

export function createStageRunner(
	session: WorkspaceState,
	getMatchingEngine: () => MatchingEngineGateway | null
) {
	const requestTracker = createLatestRequestTracker();
	const { showCategory, refreshActiveResults } = createResultPages(session, requireMatchingEngine);

	function requireMatchingEngine(): MatchingEngineGateway {
		const matchingEngine = getMatchingEngine();
		if (matchingEngine) return matchingEngine;

		throw new Error('The matching engine is still starting. Please try again in a moment.');
	}

	function requestPlan(
		leftInput: StageInput,
		rightInput: StageInput
	): Promise<EngineResponseOfType<'stage_plan_suggested'>> {
		return requireMatchingEngine().sendRequest<'stage_plan_suggested'>({
			requestType: 'suggest_stage_plan',
			leftInput: $state.snapshot(leftInput),
			rightInput: $state.snapshot(rightInput)
		});
	}

	async function suggestPlan(stageId: string): Promise<boolean> {
		const stage = findStageById(session, stageId);
		if (!stage) return false;

		const isStillLatest = requestTracker.begin(stageId);
		const { suggestedPlan, leftOverview, rightOverview } = await requestPlan(
			stage.leftInput,
			stage.rightInput
		);
		if (!isStillLatest()) return false;

		return updateStageById(session, stageId, {
			plan: suggestedPlan.plan,
			confidenceLevel: suggestedPlan.confidenceLevel,
			suggestedRuleIds: listRulesWorthConfirming(suggestedPlan),
			leftOverview,
			rightOverview,
			outputColumns: null
		});
	}

	async function refreshOverviews(stageId: string): Promise<boolean> {
		const stage = findStageById(session, stageId);
		if (!stage) return false;

		const { leftOverview, rightOverview } = await requestPlan(stage.leftInput, stage.rightInput);
		return updateStageById(session, stageId, { leftOverview, rightOverview });
	}

	async function runStage(stageId: string): Promise<boolean> {
		const stage = findStageById(session, stageId);
		if (!stage) return false;
		if (stage.plan.keyRules.length === 0) {
			console.log(`[stageRunner] Match ${stage.stageNumber} has no link to pair rows by yet`);
			return false;
		}

		const isStillLatest = requestTracker.begin(stageId);
		session.runningStageIds = [...session.runningStageIds, stageId];
		try {
			const { responseType: _responseType, ...runSummary } =
				await requireMatchingEngine().sendRequest<'stage_completed'>({
					requestType: 'run_stage',
					stage: $state.snapshot(stage) as WorkflowStage,
					labels: labelsForStage(stage, session.files, session.stages)
				});
			if (!isStillLatest()) return false;

			updateStageById(session, stageId, { runSummary });
			session.resultsVersion += 1;
			if (session.activeStageId === stageId) await refreshActiveResults();
			return true;
		} finally {
			session.runningStageIds = removeFirstOccurrence(session.runningStageIds, stageId);
		}
	}

	/** A later match keeps the person's links as long as its columns are still the same. */
	async function refitDependentStage(dependentStageId: string): Promise<boolean> {
		const stageBefore = findStageById(session, dependentStageId);
		if (!stageBefore) return false;

		await suggestPlan(dependentStageId);
		const stageAfter = findStageById(session, dependentStageId);
		const canKeepLinks =
			stageAfter !== undefined &&
			haveSameColumns(stageBefore, stageAfter) &&
			stageBefore.plan.keyRules.length > 0;
		if (canKeepLinks) {
			updateStageById(session, dependentStageId, {
				plan: stageBefore.plan,
				suggestedRuleIds: stageBefore.suggestedRuleIds,
				confidenceLevel: stageBefore.confidenceLevel,
				outputColumns: stageBefore.outputColumns
			});
		}

		return runStage(dependentStageId);
	}

	async function runStageAndDependents(stageId: string): Promise<boolean> {
		const didRun = await runStage(stageId);
		if (!didRun) return false;

		for (const dependentStage of findStagesDependingOn(session.stages, stageId)) {
			await refitDependentStage(dependentStage.stageId);
		}
		return true;
	}

	async function runAllStagesInOrder(): Promise<boolean> {
		const stagesInOrder = [...session.stages].sort(
			(first, second) => first.stageNumber - second.stageNumber
		);
		for (const stage of stagesInOrder) await runStage(stage.stageId);
		return stagesInOrder.length > 0;
	}

	async function measureOverlap(leftInput: StageInput, rightInput: StageInput): Promise<number> {
		try {
			const { suggestedPlan } = await requestPlan(leftInput, rightInput);
			return suggestedPlan.keyOverlapPercent;
		} catch (error) {
			// Only used to offer a suggestion, so one unreadable pair must not stop the rest.
			console.warn('[stageRunner] Could not compare these two tables', error);
			return 0;
		}
	}

	return {
		requireMatchingEngine,
		suggestPlan,
		refreshOverviews,
		runStage,
		runStageAndDependents,
		runAllStagesInOrder,
		showCategory,
		refreshActiveResults,
		measureOverlap
	};
}

export type StageRunner = ReturnType<typeof createStageRunner>;
