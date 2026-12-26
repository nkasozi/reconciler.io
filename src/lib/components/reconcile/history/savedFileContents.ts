import type { TableId } from '$lib/engine/workflowTypes';
import type { ReconciliationRepository, SavedFile } from '$lib/ports/reconciliationRepository';
import type { SavedReconciliation } from '../../../ports/reconciliationRepository';

export type SavedFileContents = {
	saveMissing: (record: SavedReconciliation) => Promise<boolean>;
	load: (savedFile: SavedFile) => Promise<File>;
	forget: (record: SavedReconciliation) => boolean;
};

/** Remembers which files are already stored, so autosave never writes the same bytes twice. */
export function createSavedFileContents(
	repository: ReconciliationRepository,
	readableFilesByTableId: Map<TableId, File>
): SavedFileContents {
	const storedContentKeys = new Set<string>();

	async function saveMissing(record: SavedReconciliation): Promise<boolean> {
		for (const { fileContentKey, tableId } of record.files) {
			const readableFile = readableFilesByTableId.get(tableId);
			if (storedContentKeys.has(fileContentKey) || !readableFile) continue;

			await repository.saveFileContent({
				fileContentKey,
				fileName: readableFile.name,
				fileBlob: readableFile
			});
			storedContentKeys.add(fileContentKey);
		}
		return true;
	}

	async function load({ fileContentKey, fileName }: SavedFile): Promise<File> {
		const storedContent = await repository.findFileContent(fileContentKey);
		if (!storedContent) {
			throw new Error(`The file “${fileName}” is no longer saved in this browser.`);
		}

		storedContentKeys.add(fileContentKey);
		return new File([storedContent.fileBlob], storedContent.fileName);
	}

	function forget(record: SavedReconciliation): boolean {
		for (const { fileContentKey } of record.files) storedContentKeys.delete(fileContentKey);
		return true;
	}

	return { saveMissing, load, forget };
}
