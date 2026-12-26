import type { DataTable } from '../types';
import type { RowFilter, StageRowStatus } from '../workflowTypes';

type SelectiveRowFilter = Exclude<RowFilter, 'all_rows'>;

const STATUSES_KEPT_BY_FILTER: Record<SelectiveRowFilter, StageRowStatus[]> = {
	paired_rows: ['matched', 'different', 'paired_by_amount_and_date'],
	matched_rows: ['matched'],
	rows_needing_review: ['different', 'paired_by_amount_and_date'],
	only_left: ['only_left'],
	only_right: ['only_right'],
	all_unmatched: ['only_left', 'only_right']
};

/** Uploaded files have no statuses, so filters only affect tables made by an earlier match. */
export function applyRowFilter(table: DataTable, rowFilter: RowFilter): DataTable {
	const { rowStatuses } = table;
	if (!rowStatuses || rowFilter === 'all_rows') return table;

	const keptStatuses = new Set(STATUSES_KEPT_BY_FILTER[rowFilter]);
	return {
		...table,
		rows: table.rows.filter((_, rowIndex) => keptStatuses.has(rowStatuses[rowIndex])),
		rowStatuses: rowStatuses.filter((rowStatus) => keptStatuses.has(rowStatus))
	};
}
