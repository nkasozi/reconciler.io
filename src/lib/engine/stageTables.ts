import type { DataTable } from './types';
import { STAGE_ROW_STATUS_LABELS } from './workflowTypes';

// "Step" is what matches were called in workflows saved by earlier versions.
const STATUS_COLUMN_PATTERN = /^(?:Match|Step) \d+ status$/;

/** Every match adds a status column, so the final table shows how a row did in all of them. */
export function countRowsMatchedInEveryStep(table: DataTable): {
	stepCount: number;
	matchedEverywhereCount: number;
} {
	const statusColumnIndexes = table.columnNames.flatMap((columnName, columnIndex) =>
		STATUS_COLUMN_PATTERN.test(columnName) ? [columnIndex] : []
	);
	if (statusColumnIndexes.length === 0) return { stepCount: 0, matchedEverywhereCount: 0 };

	const isMatchedInEveryStep = (row: string[]): boolean =>
		statusColumnIndexes.every(
			(columnIndex) => row[columnIndex] === STAGE_ROW_STATUS_LABELS.matched
		);

	return {
		stepCount: statusColumnIndexes.length,
		matchedEverywhereCount: table.rows.filter(isMatchedInEveryStep).length
	};
}
