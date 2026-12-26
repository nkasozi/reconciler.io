import type { MatchingEngineGateway } from '$lib/ports/matchingEngine';
import type { ReconciliationRepository } from '$lib/ports/reconciliationRepository';
import type { WorkspaceSession } from '../workspace/workspaceSession.svelte';
import { createSavedFileContents } from './savedFileContents';
import { buildSavedReconciliation, createReconciliationId } from './savedReconciliation';
import type { SavedReconciliation } from '../../../ports/reconciliationRepository';
import { restoreWorkspace } from './workspaceRestoring';

export type ReconciliationLibraryDependencies = {
	workspace: WorkspaceSession;
	repository: ReconciliationRepository;
	getMatchingEngine: () => MatchingEngineGateway | null;
};

// Long enough to gather a burst of edits into one save.
const AUTOSAVE_DELAY_IN_MILLISECONDS = 700;
const FEWEST_FILES_WORTH_SAVING = 2;

/** Ignores the timestamps, which change on every save even when the work has not. */
function buildContentSignature(record: SavedReconciliation): string {
	const { createdAt: _createdAt, updatedAt: _updatedAt, ...comparableFields } = record;
	return JSON.stringify(comparableFields);
}

export function createReconciliationLibrary({
	workspace,
	repository,
	getMatchingEngine
}: ReconciliationLibraryDependencies) {
	const { session } = workspace;
	const fileContents = createSavedFileContents(repository, workspace.readableFilesByTableId);
	let savedReconciliations = $state<SavedReconciliation[]>([]);
	let isRestoring = $state(false);
	let lastSavedSignature = '';

	function findSavedRecord(reconciliationId: string): SavedReconciliation | null {
		return (
			savedReconciliations.find((record) => record.reconciliationId === reconciliationId) ?? null
		);
	}

	async function refreshSavedList(): Promise<boolean> {
		if (!repository.isAvailable()) return false;

		savedReconciliations = await repository.listReconciliationsNewestFirst();
		return true;
	}

	function canSaveNow(): boolean {
		const isSettled = !isRestoring && session.busyMessage === '';
		const hasEnoughFiles = session.files.length >= FEWEST_FILES_WORTH_SAVING;
		return repository.isAvailable() && isSettled && hasEnoughFiles;
	}

	function buildCurrentRecord(): SavedReconciliation {
		const reconciliationId = session.reconciliationId ?? createReconciliationId();
		const workflowSnapshot = $state.snapshot({
			files: session.files,
			stages: session.stages,
			reviewedItemKeysByStageId: session.reviewedItemKeysByStageId
		});

		return buildSavedReconciliation(
			findSavedRecord(reconciliationId),
			reconciliationId,
			workflowSnapshot,
			Date.now()
		);
	}

	async function saveCurrentReconciliation(): Promise<boolean> {
		if (!canSaveNow()) return false;

		const record = buildCurrentRecord();
		const contentSignature = buildContentSignature(record);
		if (contentSignature === lastSavedSignature) return false;

		try {
			await fileContents.saveMissing(record);
			await repository.saveReconciliation(record);
			lastSavedSignature = contentSignature;
			session.reconciliationId = record.reconciliationId;

			console.log(
				`[reconciliationLibrary] Saved “${record.title}” (${record.files.length} files, ${record.stages.length} steps)`
			);
			return await refreshSavedList();
		} catch (error) {
			console.error('[reconciliationLibrary] Could not save this reconciliation', error);
			return false;
		}
	}

	function watchAndAutosave(): boolean {
		$effect(() => {
			// Taking a snapshot reads every nested field, so a change to any of them saves again.
			void $state.snapshot({
				files: session.files,
				stages: session.stages,
				reviewed: session.reviewedItemKeysByStageId,
				busyMessage: session.busyMessage
			});

			const autosaveTimer = setTimeout(
				() => void saveCurrentReconciliation(),
				AUTOSAVE_DELAY_IN_MILLISECONDS
			);
			return () => clearTimeout(autosaveTimer);
		});

		void refreshSavedList();
		return true;
	}

	async function openSavedReconciliation(reconciliationId: string): Promise<boolean> {
		const matchingEngine = getMatchingEngine();
		const record = repository.isAvailable()
			? await repository.findReconciliation(reconciliationId)
			: null;
		if (!matchingEngine || !record) {
			throw new Error('This reconciliation is no longer saved in this browser.');
		}

		console.log(`[reconciliationLibrary] Opening “${record.title}”`);
		isRestoring = true;
		try {
			session.phase = 'opening';
			workspace.clearWorkspace();
			session.reconciliationId = reconciliationId;
			session.busyMessage = `Opening ${record.title}`;

			await restoreWorkspace(record, { workspace, matchingEngine, fileContents });
			// What was just opened is already saved, so autosave has nothing to do yet.
			lastSavedSignature = buildContentSignature(record);
			return true;
		} finally {
			session.busyMessage = '';
			isRestoring = false;
		}
	}

	async function renameSavedReconciliation(
		reconciliationId: string,
		newTitle: string
	): Promise<boolean> {
		const record = findSavedRecord(reconciliationId);
		const trimmedTitle = newTitle.trim();
		if (!record || trimmedTitle === '') return false;

		await repository.saveReconciliation({
			...$state.snapshot(record),
			title: trimmedTitle,
			isTitleChosenByPerson: true
		});
		return refreshSavedList();
	}

	async function deleteSavedReconciliation(reconciliationId: string): Promise<boolean> {
		const record = findSavedRecord(reconciliationId);
		if (!record) return false;

		await repository.deleteReconciliationWithFiles(reconciliationId);
		fileContents.forget(record);
		console.log(`[reconciliationLibrary] Deleted “${record.title}”`);
		return refreshSavedList();
	}

	return {
		get savedReconciliations(): SavedReconciliation[] {
			return savedReconciliations;
		},
		get isRestoring(): boolean {
			return isRestoring;
		},
		watchAndAutosave,
		openSavedReconciliation,
		renameSavedReconciliation,
		deleteSavedReconciliation
	};
}

export type ReconciliationLibrary = ReturnType<typeof createReconciliationLibrary>;
