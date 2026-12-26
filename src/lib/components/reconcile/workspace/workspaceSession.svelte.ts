import type { TableId } from '$lib/engine/workflowTypes';
import { labelsForStage } from '../workflow/workflowLabels';
import { createFileActions } from './fileActions.svelte';
import { createMatchActions } from './matchActions.svelte';
import { createPlanActions } from './planActions.svelte';
import {
	createWorkspaceContext,
	type WorkspaceSessionDependencies
} from './workspaceContext.svelte';
import { findStageById } from './workspaceState.svelte';

function toggleItem(items: string[], toggledItem: string): string[] {
	const isIncluded = items.includes(toggledItem);
	return isIncluded ? items.filter((item) => item !== toggledItem) : [...items, toggledItem];
}

export function createWorkspaceSession(dependencies: WorkspaceSessionDependencies) {
	const context = createWorkspaceContext(dependencies);
	const { session, stageRunner, fileIntake, history, doInOrder, announce } = context;
	const matchActions = createMatchActions(context);
	const planActions = createPlanActions(context);
	const fileActions = createFileActions({ context, matchActions, clearWorkspace });

	function travelInHistory(direction: 'back' | 'forward'): Promise<boolean> {
		const noticeText = direction === 'back' ? 'Undone' : 'Redone';

		return doInOrder(noticeText, async () => {
			const restoredSnapshot = history.travel(direction);
			if (!restoredSnapshot) return false;

			Object.assign(session, restoredSnapshot, { resultPage: null });
			if (session.stages.length === 0) session.activeStageId = null;

			// The engine keeps each match's result table, so it has to catch up too.
			await stageRunner.runAllStagesInOrder();
			return announce(noticeText, { canUndo: false });
		});
	}

	async function exportAllMatches(): Promise<ArrayBuffer> {
		const stageExports = session.stages
			.filter((stage) => stage.runSummary)
			.map((stage) => ({
				stageId: stage.stageId,
				labels: labelsForStage(stage, session.files, session.stages)
			}));

		const { workbookBytes } = await stageRunner
			.requireMatchingEngine()
			.sendRequest<'excel_ready'>({ requestType: 'export_excel', stageExports });
		return workbookBytes;
	}

	function toggleReviewed(stageId: string, itemKey: string): boolean {
		const reviewedItemKeys = session.reviewedItemKeysByStageId[stageId] ?? [];
		session.reviewedItemKeysByStageId = {
			...session.reviewedItemKeysByStageId,
			[stageId]: toggleItem(reviewedItemKeys, itemKey)
		};
		return true;
	}

	function freeTableInEngine(tableId: TableId): boolean {
		const matchingEngine = dependencies.getMatchingEngine();
		void matchingEngine?.sendRequest<'table_removed'>({ requestType: 'remove_table', tableId });
		return matchingEngine !== null;
	}

	function clearWorkspace(): boolean {
		for (const file of session.files) freeTableInEngine(file.tableId);
		fileIntake.readableFilesByTableId.clear();
		history.forgetEverything();

		Object.assign(session, {
			files: [],
			stages: [],
			activeStageId: null,
			detailTab: 'results',
			resultPage: null,
			friendlyErrorMessage: '',
			notice: null,
			reviewedItemKeysByStageId: {},
			suggestedPartnerByTableId: {},
			reconciliationId: null
		});
		return true;
	}

	return {
		session,
		stageRunner,
		readableFilesByTableId: fileIntake.readableFilesByTableId,

		get canUndo(): boolean {
			return history.canUndo;
		},
		get canRedo(): boolean {
			return history.canRedo;
		},
		undo: () => travelInHistory('back'),
		redo: () => travelInHistory('forward'),

		addFiles: fileActions.addFiles,
		replaceFile: fileActions.replaceFile,
		removeFile: fileActions.removeFile,

		openStage: matchActions.openStage,
		matchInputs: matchActions.matchInputs,
		combineFiles: matchActions.combineFiles,
		changeStageInputs: matchActions.changeStageInputs,
		changeOutputColumns: matchActions.changeOutputColumns,
		deleteStage: matchActions.deleteStage,

		changePlan: planActions.changePlan,
		acceptInsight: planActions.acceptInsight,
		confirmRule: planActions.confirmRule,

		findStage: (stageId: string | null) => findStageById(session, stageId),
		exportAllMatches,
		toggleReviewed,
		clearWorkspace
	};
}

export type WorkspaceSession = ReturnType<typeof createWorkspaceSession>;
