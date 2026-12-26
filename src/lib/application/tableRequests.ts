import type { EngineRequestOfType, EngineResponseOfType } from '$lib/ports/matchingEngine';
import type { TableFileReader } from '$lib/ports/tableFileReader';
import type { EngineMemory } from './engineMemory';
import { buildTableOverview } from './tableOverview';

export async function addFile(
	{ tablesById }: EngineMemory,
	{ tableId, file, fallbackDateOrder }: EngineRequestOfType<'add_file'>,
	readTableFile: TableFileReader
): Promise<EngineResponseOfType<'file_added'>> {
	const fileBytes = await file.arrayBuffer();
	const loadedTable = readTableFile({ fileName: file.name, fileBytes }, fallbackDateOrder);
	tablesById.set(tableId, loadedTable);
	return { responseType: 'file_added', overview: buildTableOverview(loadedTable) };
}

export function removeTable(
	{ tablesById }: EngineMemory,
	{ tableId }: EngineRequestOfType<'remove_table'>
): EngineResponseOfType<'table_removed'> {
	tablesById.delete(tableId);
	return { responseType: 'table_removed' };
}
