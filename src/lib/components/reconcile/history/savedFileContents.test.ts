import { describe, expect, it, vi } from 'vitest';
import type { ReconciliationRepository } from '$lib/ports/reconciliationRepository';
import { createSavedFileContents, type SavedFileContents } from './savedFileContents';
import type { SavedReconciliation } from '../../../ports/reconciliationRepository';

const ledgerFile = {
	tableId: 'file-A',
	fileLetter: 'A',
	fileName: 'Ledger.csv',
	displayName: 'Ledger',
	rowCount: 4,
	fileContentKey: 'r1/file-A'
};
const record = { files: [ledgerFile] } as unknown as SavedReconciliation;

function setUp(storedText: string | null): {
	contents: SavedFileContents;
	saveFileContent: ReturnType<typeof vi.fn>;
} {
	const saveFileContent = vi.fn().mockResolvedValue(true);
	const storedContent = storedText && {
		fileContentKey: ledgerFile.fileContentKey,
		fileName: 'Ledger.csv',
		fileBlob: new Blob([storedText])
	};
	const repository = {
		saveFileContent,
		findFileContent: async () => storedContent
	} as unknown as ReconciliationRepository;
	const readableFiles = new Map([['file-A', new File(['Ref'], 'Ledger.csv')]]);

	return { contents: createSavedFileContents(repository, readableFiles), saveFileContent };
}

describe('storing the files of a reconciliation', () => {
	it('stores each file once, until it is forgotten', async () => {
		const { contents, saveFileContent } = setUp(null);

		await contents.saveMissing(record);
		await contents.saveMissing(record);
		expect(saveFileContent).toHaveBeenCalledTimes(1);

		contents.forget(record);
		await contents.saveMissing(record);
		expect(saveFileContent).toHaveBeenCalledTimes(2);
	});

	it('does not store a file again after loading it', async () => {
		const { contents, saveFileContent } = setUp('Ref,Amount');

		const loadedFile = await contents.load(ledgerFile);
		await contents.saveMissing(record);

		expect(await loadedFile.text()).toBe('Ref,Amount');
		expect(saveFileContent).not.toHaveBeenCalled();
	});

	it('says which file is missing', async () => {
		const { contents } = setUp(null);

		await expect(contents.load(ledgerFile)).rejects.toThrow(
			'The file “Ledger.csv” is no longer saved in this browser.'
		);
	});
});
