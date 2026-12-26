import type { DocumentPreparer } from '$lib/ports/tableFileReader';
import { wholeTableInput } from '../board/boardActions';
import { guessDateOrderFromBrowserLanguage } from '../reconcileSession';
import { nextFileLetter } from '../workflow/fileLetters';
import type { WorkflowFile } from '../workflow/workflowModel';
import {
	chooseBetterPartner,
	listPossiblePartners,
	type SuggestedPartner
} from './partnerSuggestions';
import type { StageRunner } from './stageRunner.svelte';
import type { WorkspaceState } from './workspaceState.svelte';

export type FileIntakeDependencies = {
	session: WorkspaceState;
	stageRunner: StageRunner;
	documentPreparer: DocumentPreparer;
};

export type FileReadingOutcome = {
	readFilesList: WorkflowFile[];
	failureMessages: string[];
};

function buildTableId(fileLetter: string): string {
	return `file-${fileLetter}-${Date.now().toString(36)}`;
}

function describeReadingFailure(file: File, error: unknown): string {
	return error instanceof Error ? error.message : `We couldn't read ${file.name}.`;
}

export function createFileIntake({
	session,
	stageRunner,
	documentPreparer
}: FileIntakeDependencies) {
	// Kept so a saved reconciliation can store the files it was made from.
	const readableFilesByTableId = new Map<string, File>();

	function showProgress(progressMessage: string): boolean {
		session.busyMessage = progressMessage;
		return true;
	}

	async function readFile(file: File, fileLetter: string): Promise<WorkflowFile> {
		showProgress(`Reading ${file.name}`);
		const readableFile = await documentPreparer.prepareFileForReading(file, showProgress);

		const tableId = buildTableId(fileLetter);
		const { overview } = await stageRunner.requireMatchingEngine().sendRequest<'file_added'>({
			requestType: 'add_file',
			tableId,
			file: readableFile,
			fallbackDateOrder: guessDateOrderFromBrowserLanguage(navigator.language)
		});

		readableFilesByTableId.set(tableId, readableFile);
		return { tableId, fileLetter, overview };
	}

	/** One unreadable file is reported without holding back the others. */
	async function readFiles(addedFiles: File[]): Promise<FileReadingOutcome> {
		const readFilesList: WorkflowFile[] = [];
		const failureMessages: string[] = [];

		for (const addedFile of addedFiles) {
			try {
				const newFile = await readFile(addedFile, nextFileLetter(session.files));
				session.files = [...session.files, newFile];
				readFilesList.push(newFile);
			} catch (error) {
				console.error(`[fileIntake] Could not read ${addedFile.name}`, error);
				failureMessages.push(describeReadingFailure(addedFile, error));
			}
		}

		return { readFilesList, failureMessages };
	}

	async function suggestPartnerFor(newFile: WorkflowFile): Promise<SuggestedPartner | null> {
		const newFileInput = wholeTableInput(newFile.tableId);
		let bestPartner: SuggestedPartner | null = null;

		for (const partnerInput of listPossiblePartners(newFile, session.files, session.stages)) {
			const overlapPercent = await stageRunner.measureOverlap(partnerInput, newFileInput);
			bestPartner = chooseBetterPartner(bestPartner, { partnerInput, overlapPercent });
		}

		console.log(`[fileIntake] Best overlap found: ${bestPartner?.overlapPercent ?? 0}%`);
		return bestPartner;
	}

	return {
		readableFilesByTableId,
		readFile,
		readFiles,
		suggestPartnerFor
	};
}

export type FileIntake = ReturnType<typeof createFileIntake>;
