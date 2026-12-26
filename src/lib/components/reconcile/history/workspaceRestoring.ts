import type { SavedFile } from '$lib/ports/reconciliationRepository';
import type { MatchingEngineGateway } from '$lib/ports/matchingEngine';
import { guessDateOrderFromBrowserLanguage } from '../reconcileSession';
import { sortByStageNumber } from '../workflow/stageDependencies';
import type { WorkspaceSession } from '../workspace/workspaceSession.svelte';
import type { SavedFileContents } from './savedFileContents';
import { restoreStageState } from './savedReconciliation';
import type { SavedReconciliation } from '../../../ports/reconciliationRepository';

export type RestoringDependencies = {
	workspace: WorkspaceSession;
	matchingEngine: MatchingEngineGateway;
	fileContents: SavedFileContents;
};

async function restoreFile(
	savedFile: SavedFile,
	{ workspace, matchingEngine, fileContents }: RestoringDependencies
): Promise<boolean> {
	const { tableId, fileLetter } = savedFile;
	const restoredFile = await fileContents.load(savedFile);
	const { overview } = await matchingEngine.sendRequest<'file_added'>({
		requestType: 'add_file',
		tableId,
		file: restoredFile,
		fallbackDateOrder: guessDateOrderFromBrowserLanguage(navigator.language)
	});

	workspace.readableFilesByTableId.set(tableId, restoredFile);
	workspace.session.files = [...workspace.session.files, { tableId, fileLetter, overview }];
	return true;
}

/** One match that cannot be re-run stays open for repair, without holding back the others. */
async function rerunSavedStages(
	record: SavedReconciliation,
	{ session, stageRunner }: WorkspaceSession
): Promise<boolean> {
	const savedStages = sortByStageNumber(record.stages);
	session.stages = savedStages.map(restoreStageState);

	for (const { stageId, stageNumber } of savedStages) {
		try {
			await stageRunner.refreshOverviews(stageId);
			await stageRunner.runStage(stageId);
		} catch (error) {
			console.warn(
				`[workspaceRestoring] Match ${stageNumber} could not be re-run while opening`,
				error
			);
		}
	}
	return true;
}

/** Results are not saved, so every match runs again on the stored files. */
export async function restoreWorkspace(
	record: SavedReconciliation,
	dependencies: RestoringDependencies
): Promise<boolean> {
	for (const savedFile of record.files) await restoreFile(savedFile, dependencies);
	await rerunSavedStages(record, dependencies.workspace);

	dependencies.workspace.session.reviewedItemKeysByStageId = record.reviewedItemKeysByStageId;
	return true;
}
