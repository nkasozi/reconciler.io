import { rewriteDatesForDateOrder } from '../dateAlignment';
import type { DataTable } from '../types';

export type LabelledTable = { table: DataTable; sourceLabel: string };

const SOURCE_COLUMN_NAME = 'Source';

/** Puts several files under one header, noting on every row which file it came from. */
export function stackTables(labelledTables: LabelledTable[]): DataTable {
	const firstTable = labelledTables[0].table;
	if (labelledTables.length === 1) return firstTable;

	const stackedColumnNames = listDistinctColumnNames(labelledTables);
	const alignedTables = labelledTables.map(({ table, sourceLabel }) => ({
		table: rewriteDatesForDateOrder(table, firstTable.dateOrder),
		sourceLabel
	}));
	const rows = alignedTables.flatMap((labelledTable) =>
		arrangeRows(labelledTable, stackedColumnNames)
	);

	console.log(`[tableStacking] Stacked ${labelledTables.length} sources into ${rows.length} rows`);
	return {
		...firstTable,
		fileName: labelledTables.map(({ sourceLabel }) => sourceLabel).join(' + '),
		columnNames: [...stackedColumnNames, SOURCE_COLUMN_NAME],
		rows,
		detectedSystemName: findSharedSystemName(labelledTables),
		rowStatuses: combineRowStatuses(labelledTables, rows.length)
	};
}

function normalizeColumnName(columnName: string): string {
	return columnName.trim().toLowerCase();
}

/** Names that differ only in capitals are one column, written the way the first file has it. */
function listDistinctColumnNames(labelledTables: LabelledTable[]): string[] {
	const originalNameByNormalizedName = new Map<string, string>();

	for (const columnName of labelledTables.flatMap(({ table }) => table.columnNames)) {
		const normalizedName = normalizeColumnName(columnName);
		if (!originalNameByNormalizedName.has(normalizedName)) {
			originalNameByNormalizedName.set(normalizedName, columnName);
		}
	}

	return [...originalNameByNormalizedName.values()];
}

function arrangeRows(
	{ table, sourceLabel }: LabelledTable,
	stackedColumnNames: string[]
): string[][] {
	const columnIndexByName = new Map(
		table.columnNames.map((columnName, columnIndex) => [
			normalizeColumnName(columnName),
			columnIndex
		])
	);
	// Looked up once per file rather than once per cell.
	const columnIndexes = stackedColumnNames.map((columnName) =>
		columnIndexByName.get(normalizeColumnName(columnName))
	);

	return table.rows.map((row) => [
		...columnIndexes.map((columnIndex) =>
			columnIndex === undefined ? '' : (row[columnIndex] ?? '')
		),
		sourceLabel
	]);
}

function findSharedSystemName(labelledTables: LabelledTable[]): string | null {
	const { detectedSystemName } = labelledTables[0].table;
	const isSharedByAll = labelledTables.every(
		({ table }) => table.detectedSystemName === detectedSystemName
	);
	return isSharedByAll ? detectedSystemName : null;
}

/** Statuses line up with rows by position, so they only survive when every source has them. */
function combineRowStatuses(
	labelledTables: LabelledTable[],
	stackedRowCount: number
): DataTable['rowStatuses'] {
	const rowStatuses = labelledTables.flatMap(({ table }) => table.rowStatuses ?? []);
	return rowStatuses.length === stackedRowCount ? rowStatuses : undefined;
}
