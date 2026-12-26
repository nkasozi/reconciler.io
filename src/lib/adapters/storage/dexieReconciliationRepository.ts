import Dexie, { type EntityTable } from 'dexie';
import type {
	ReconciliationRepository,
	SavedReconciliation,
	StoredFileContent
} from '$lib/ports/reconciliationRepository';

const DATABASE_NAME = 'reconciler-library';

type ReconcilerDatabase = Dexie & {
	reconciliations: EntityTable<SavedReconciliation, 'reconciliationId'>;
	fileContents: EntityTable<StoredFileContent, 'fileContentKey'>;
};

export function createDexieReconciliationRepository(
	databaseName: string = DATABASE_NAME
): ReconciliationRepository {
	// Opened on first use, because the repository is also created where IndexedDB does not exist,
	// such as while the page is rendered on the server.
	let database: ReconcilerDatabase | null = null;
	const requireDatabase = (): ReconcilerDatabase =>
		(database ??= openReconcilerDatabase(databaseName));

	return {
		isAvailable: () => typeof indexedDB !== 'undefined',

		saveReconciliation: async (record) => {
			await requireDatabase().reconciliations.put(record);
			console.log(`[dexieReconciliationRepository] Saved “${record.title}”`);
			return true;
		},

		findReconciliation: async (reconciliationId) =>
			(await requireDatabase().reconciliations.get(reconciliationId)) ?? null,

		listReconciliationsNewestFirst: () =>
			requireDatabase().reconciliations.orderBy('updatedAt').reverse().toArray(),

		deleteReconciliationWithFiles: (reconciliationId) =>
			deleteReconciliationWithFiles(requireDatabase(), reconciliationId),

		saveFileContent: async (fileContent) => {
			await requireDatabase().fileContents.put(fileContent);
			return true;
		},

		findFileContent: async (fileContentKey) =>
			(await requireDatabase().fileContents.get(fileContentKey)) ?? null
	};
}

function openReconcilerDatabase(databaseName: string): ReconcilerDatabase {
	const database = new Dexie(databaseName) as ReconcilerDatabase;
	database.version(1).stores({
		reconciliations: 'reconciliationId, updatedAt',
		fileContents: 'fileContentKey'
	});
	return database;
}

// One transaction, so a failure part way never leaves a reconciliation without its files.
async function deleteReconciliationWithFiles(
	database: ReconcilerDatabase,
	reconciliationId: string
): Promise<boolean> {
	const { reconciliations, fileContents } = database;

	return database.transaction('rw', reconciliations, fileContents, async () => {
		const record = await reconciliations.get(reconciliationId);
		if (!record) {
			console.warn(`[dexieReconciliationRepository] Nothing to delete for ${reconciliationId}`);
			return false;
		}

		await fileContents.where('fileContentKey').startsWith(`${reconciliationId}/`).delete();
		await reconciliations.delete(reconciliationId);
		console.log(
			`[dexieReconciliationRepository] Deleted “${record.title}” and its ${record.files.length} files`
		);
		return true;
	});
}
