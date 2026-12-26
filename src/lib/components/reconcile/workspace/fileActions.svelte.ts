import type { StageInput, TableId } from '$lib/engine/workflowTypes';
import { wholeTableInput } from '../board/boardActions';
import { labelForTable } from '../workflow/workflowLabels';
import type { StageState, WorkflowFile } from '../workflow/workflowModel';
import type { MatchActions } from './matchActions.svelte';
import { isTableUsedBy, removeTableFromInput, replaceTableInInput } from './stageInputEdits';
import type { WorkspaceContext } from './workspaceContext.svelte';
import { findStageById, updateStageById } from './workspaceState.svelte';

const FEWEST_FILES_TO_MATCH = 2;

export type FileActionDependencies = {
	context: WorkspaceContext;
	matchActions: MatchActions;
	clearWorkspace: () => boolean;
};

function haveSameColumnNames(firstFile: WorkflowFile, secondFile: WorkflowFile): boolean {
	const describeColumns = ({ overview }: WorkflowFile): string =>
		JSON.stringify(overview.columnNames);

	return describeColumns(firstFile) === describeColumns(secondFile);
}

export function createFileActions({
	context,
	matchActions,
	clearWorkspace
}: FileActionDependencies) {
	const { session, stageRunner, fileIntake, history, doInOrder, announce } = context;

	function labelForFile(tableId: TableId): string {
		return labelForTable(tableId, session.files, session.stages);
	}

	/** Dropping files on the start screen while other work is open begins something new. */
	function isStartingSomethingNew(): boolean {
		return session.phase === 'start' && session.files.length >= FEWEST_FILES_TO_MATCH;
	}

	async function suggestPartners(newFiles: WorkflowFile[]): Promise<boolean> {
		session.busyMessage = 'Looking for where it fits';

		for (const newFile of newFiles) {
			const suggestedPartner = await fileIntake.suggestPartnerFor(newFile);
			if (!suggestedPartner) continue;

			session.suggestedPartnerByTableId = {
				...session.suggestedPartnerByTableId,
				[newFile.tableId]: suggestedPartner
			};
		}

		const addedLabels = newFiles.map((newFile) => labelForFile(newFile.tableId));
		return announce(`Added ${addedLabels.join(', ')}`);
	}

	function addFiles(
		addedFiles: File[],
		matchWithInput: StageInput | null = null
	): Promise<boolean> {
		return doInOrder('Opening your files', async () => {
			if (isStartingSomethingNew()) clearWorkspace();
			const isNothingMatchedYet = session.stages.length === 0;
			const snapshotBefore = history.takeSnapshot();

			const { readFilesList, failureMessages } = await fileIntake.readFiles(addedFiles);
			session.friendlyErrorMessage = failureMessages.join(' ');
			if (readFilesList.length === 0) return false;

			if (isNothingMatchedYet) {
				const hasEnoughFiles = session.files.length >= FEWEST_FILES_TO_MATCH;
				return hasEnoughFiles ? matchActions.matchEverythingInOneGo() : true;
			}

			history.remember(snapshotBefore);
			if (!matchWithInput) return suggestPartners(readFilesList);

			const newInput = wholeTableInput(readFilesList[0].tableId);
			return matchActions.announceMatch(await matchActions.buildMatch(matchWithInput, newInput));
		});
	}

	function putNewFileInPlaceOf(oldFile: WorkflowFile, newFile: WorkflowFile): string[] {
		const affectedStageIds = session.stages
			.filter((stage) => isTableUsedBy(stage, oldFile.tableId))
			.map((stage) => stage.stageId);

		session.files = session.files.map((file) =>
			file.tableId === oldFile.tableId ? newFile : file
		);
		session.stages = session.stages.map((stage) => ({
			...stage,
			leftInput: replaceTableInInput(stage.leftInput, oldFile.tableId, newFile.tableId),
			rightInput: replaceTableInInput(stage.rightInput, oldFile.tableId, newFile.tableId)
		}));
		return affectedStageIds;
	}

	function replaceFile(oldTableId: TableId, newerFile: File): Promise<boolean> {
		return doInOrder('Opening the newer file', async () => {
			const oldFile = session.files.find((file) => file.tableId === oldTableId);
			if (!oldFile) return false;

			const snapshotBefore = history.takeSnapshot();
			const newFile = await fileIntake.readFile(newerFile, oldFile.fileLetter);
			history.remember(snapshotBefore);

			const canKeepLinks = haveSameColumnNames(oldFile, newFile);
			for (const stageId of putNewFileInPlaceOf(oldFile, newFile)) {
				matchActions.forgetReviewedItems(stageId);
				await (canKeepLinks
					? stageRunner.refreshOverviews(stageId)
					: stageRunner.suggestPlan(stageId));
				await stageRunner.runStageAndDependents(stageId);
			}

			const linksText = canKeepLinks
				? 'Your links were kept.'
				: 'Its columns are different, so check the links.';
			return announce(`${newFile.overview.fileName} replaced the old file. ${linksText}`);
		});
	}

	async function takeFileOutOfStage(stage: StageState, tableId: TableId): Promise<boolean> {
		// Removing an earlier match may already have removed this one with it.
		const isStillThere = findStageById(session, stage.stageId) !== undefined;
		if (!isStillThere) return false;

		const leftInput = removeTableFromInput(stage.leftInput, tableId);
		const rightInput = removeTableFromInput(stage.rightInput, tableId);
		if (!leftInput || !rightInput) return matchActions.deleteStage(stage.stageId);

		updateStageById(session, stage.stageId, { leftInput, rightInput });
		return matchActions.refitStage(stage.stageId);
	}

	function removeFile(tableId: TableId): Promise<boolean> {
		return doInOrder('Removing', async () => {
			const removedLabel = labelForFile(tableId);

			await history.rememberAsOneChange(async () => {
				const stagesUsingFile = session.stages.filter((stage) => isTableUsedBy(stage, tableId));
				for (const stage of stagesUsingFile) await takeFileOutOfStage(stage, tableId);

				session.files = session.files.filter((file) => file.tableId !== tableId);
				return true;
			});

			return announce(`Removed ${removedLabel}`);
		});
	}

	return { addFiles, replaceFile, removeFile };
}
