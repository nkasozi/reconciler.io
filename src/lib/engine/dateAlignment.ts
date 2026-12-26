import { profileColumns } from './columnRoles';
import { parseFlexibleDate, type DateOrder } from './dateParser';
import type { DataTable } from './types';

const ROWS_TO_PROFILE = 300;

/**
 * Prepares a table to be mixed with one that writes dates the other way round.
 * Year-month-day is used because it reads the same under either order.
 */
export function rewriteDatesForDateOrder(table: DataTable, targetDateOrder: DateOrder): DataTable {
	if (table.dateOrder === targetDateOrder) return table;

	const dateColumnIndexes = findDateColumnIndexes(table);
	if (dateColumnIndexes.size === 0) return table;

	console.log(
		`[dateAlignment] Writing ${dateColumnIndexes.size} date columns of "${table.fileName}" as year-month-day`
	);
	const rewriteCell = (cellText: string, columnIndex: number): string =>
		dateColumnIndexes.has(columnIndex) ? writeAsIsoDate(cellText, table.dateOrder) : cellText;

	return { ...table, rows: table.rows.map((row) => row.map(rewriteCell)) };
}

function findDateColumnIndexes(table: DataTable): Set<number> {
	const columnProfiles = profileColumns(table.columnNames, table.rows.slice(0, ROWS_TO_PROFILE));
	return new Set(
		columnProfiles
			.filter((profile) => profile.effectiveRole === 'date')
			.map((profile) => profile.columnIndex)
	);
}

function writeAsIsoDate(cellText: string, dateOrder: DateOrder): string {
	const parsedDate = parseFlexibleDate(cellText, dateOrder);
	return parsedDate.isValidDate ? parsedDate.isoDate : cellText;
}
