import { groupLookAlikeTables } from '$lib/engine/autoArrange';
import {
	buildStageOutputTableId,
	type OutputColumn,
	type StageInput,
	type TableId
} from '$lib/engine/workflowTypes';
import { findInputsThatCanAbsorb, wholeTableInput } from '../board/boardActions';
import { createStageState } from '../workflow/stageCreation';
import { findStagesDependingOn } from '../workflow/stageDependencies';
import { labelForInput, labelForTable, labelsForStage } from '../workflow/workflowLabels';
import type { StageState } from '../workflow/workflowModel';
import { addTableToInput, combineTablesIntoInput } from './stageInputEdits';
import type { WorkspaceContext } from './workspaceContext.svelte';
import { findStageById, updateStageById, type DetailTab } from './workspaceState.svelte';

export function createMatchActions({
	session,
	stageRunner,
	history,
	doInOrder,
	announce
}: WorkspaceContext) {
	function openStage(stageId: string, detailTab: DetailTab = 'results'): boolean {
		if (!findStageById(session, stageId)) return false;

		const isAlreadyOpen = session.activeStageId === stageId;
		session.activeStageId = stageId;
		session.detailTab = detailTab;
		if (isAlreadyOpen) return true;

		session.resultPage = null;
		void stageRunner.refreshActiveResults();
		return true;
	}

	async function buildMatch(leftInput: StageInput, rightInput: StageInput): Promise<StageState> {
		const newStage = createStageState(session.stages, leftInput, rightInput);
		session.stages = [...session.stages, newStage];

		await stageRunner.suggestPlan(newStage.stageId);
		await stageRunner.runStage(newStage.stageId);
		return findStageById(session, newStage.stageId) ?? newStage;
	}

	/** Opens on the links only when we could not match it confidently ourselves. */
	function openNewMatch(stage: StageState): boolean {
		const needsHelpFromPerson = !stage.runSummary || stage.confidenceLevel === 'low';
		return openStage(stage.stageId, needsHelpFromPerson ? 'links' : 'results');
	}

	function announceMatch(stage: StageState): boolean {
		openNewMatch(stage);
		const { leftLabel, rightLabel } = labelsForStage(stage, session.files, session.stages);
		return announce(`Matched ${leftLabel} with ${rightLabel}`);
	}

	function describeInput(stageInput: StageInput): string {
		return labelForInput(stageInput, session.files, session.stages);
	}

	/** Each group of look-alike files is one side, matched against the result so far. */
	async function matchEverythingInOneGo(): Promise<boolean> {
		const tables = session.files.map(({ tableId, overview }) => ({
			tableId,
			columnNames: overview.columnNames
		}));
		const [firstInput, ...laterInputs] = groupLookAlikeTables(tables).map(combineTablesIntoInput);

		let resultSoFar = firstInput;
		let latestStage: StageState | null = null;
		for (const nextInput of laterInputs) {
			session.busyMessage = `Matching ${describeInput(resultSoFar)} with ${describeInput(nextInput)}`;
			latestStage = await buildMatch(resultSoFar, nextInput);
			resultSoFar = wholeTableInput(buildStageOutputTableId(latestStage.stageId));
		}

		session.phase = 'workspace';
		return latestStage ? openNewMatch(latestStage) : false;
	}

	function matchInputs(leftInput: StageInput, rightInput: StageInput): Promise<boolean> {
		return doInOrder('Matching', async () => {
			history.remember();
			return announceMatch(await buildMatch(leftInput, rightInput));
		});
	}

	function forgetReviewedItems(stageId: string): boolean {
		session.reviewedItemKeysByStageId = {
			...session.reviewedItemKeysByStageId,
			[stageId]: []
		};
		return true;
	}

	/** Works out the links again, for when a match has been given different rows. */
	async function refitStage(stageId: string): Promise<boolean> {
		forgetReviewedItems(stageId);
		await stageRunner.suggestPlan(stageId);
		return stageRunner.runStageAndDependents(stageId);
	}

	function combineFiles(tableId: TableId, intoTableId: TableId): Promise<boolean> {
		return doInOrder('Combining', async () => {
			history.remember();

			const absorbingInputs = findInputsThatCanAbsorb(session.stages, tableId, intoTableId);
			for (const { stageId, side } of absorbingInputs) {
				const stage = findStageById(session, stageId);
				if (!stage) continue;

				updateStageById(session, stageId, { [side]: addTableToInput(stage[side], tableId) });
				await refitStage(stageId);
				openStage(stageId);
			}

			const addedLabel = labelForTable(tableId, session.files, session.stages);
			const absorbingLabel = labelForTable(intoTableId, session.files, session.stages);
			return announce(`Combined ${addedLabel} with ${absorbingLabel}`);
		});
	}

	function changeStageInputs(
		stageId: string,
		leftInput: StageInput,
		rightInput: StageInput
	): Promise<boolean> {
		return doInOrder('Matching again', async () => {
			history.remember();
			updateStageById(session, stageId, { leftInput, rightInput });
			return refitStage(stageId);
		});
	}

	function changeOutputColumns(stageId: string, outputColumns: OutputColumn[]): Promise<boolean> {
		return doInOrder('Updating', async () => {
			history.remember();
			updateStageById(session, stageId, { outputColumns });
			return stageRunner.runStageAndDependents(stageId);
		});
	}

	function openAnotherStageIfRemoved(removedStageIds: Set<string>): boolean {
		const { activeStageId } = session;
		const isActiveStageRemoved = activeStageId !== null && removedStageIds.has(activeStageId);
		if (!isActiveStageRemoved) return false;

		session.activeStageId = null;
		session.resultPage = null;
		const latestStage = session.stages.at(-1);
		return latestStage ? openStage(latestStage.stageId) : true;
	}

	function deleteStage(stageId: string): boolean {
		const stage = findStageById(session, stageId);
		if (!stage) return false;

		history.remember();
		const dependentStages = findStagesDependingOn(session.stages, stageId);
		const removedStageIds = new Set(
			[stage, ...dependentStages].map((removedStage) => removedStage.stageId)
		);
		session.stages = session.stages.filter((candidate) => !removedStageIds.has(candidate.stageId));
		openAnotherStageIfRemoved(removedStageIds);

		const removedMatchesText =
			dependentStages.length > 0 ? `${removedStageIds.size} matches` : `match ${stage.stageNumber}`;
		return announce(`Removed ${removedMatchesText}`);
	}

	return {
		openStage,
		buildMatch,
		announceMatch,
		matchEverythingInOneGo,
		matchInputs,
		forgetReviewedItems,
		refitStage,
		combineFiles,
		changeStageInputs,
		changeOutputColumns,
		deleteStage
	};
}

export type MatchActions = ReturnType<typeof createMatchActions>;
