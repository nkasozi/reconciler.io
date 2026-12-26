import { profileColumns } from '../columnRoles';
import type { ColumnRole } from '../referenceData/headerNamesByRole';
import type { DataTable } from '../types';

const MAXIMUM_ROWS_TO_PROFILE = 300;
const MAXIMUM_IMPORTANT_COLUMNS = 6;

// What a person reads first to recognise a transaction.
const ROLES_IN_READING_ORDER: ColumnRole[] = [
	'reference',
	'date',
	'description',
	'party',
	'amount',
	'debit',
	'credit',
	'quantity',
	'account'
];

// Every unpaired row on a page asks for the same table's columns, so they are worked out once.
const importantColumnsByTable = new WeakMap<DataTable, number[]>();

export function pickImportantColumnIndexes(table: DataTable): number[] {
	const cachedColumnIndexes = importantColumnsByTable.get(table);
	if (cachedColumnIndexes) return cachedColumnIndexes;

	const importantColumnIndexes = rankColumnIndexes(table).slice(0, MAXIMUM_IMPORTANT_COLUMNS);
	importantColumnsByTable.set(table, importantColumnIndexes);
	return importantColumnIndexes;
}

function rankColumnIndexes(table: DataTable): number[] {
	const filledProfiles = profileColumns(
		table.columnNames,
		table.rows,
		MAXIMUM_ROWS_TO_PROFILE
	).filter((profile) => profile.filledRatio > 0);
	const prioritizedColumnIndexes = ROLES_IN_READING_ORDER.flatMap((columnRole) =>
		filledProfiles
			.filter((profile) => profile.effectiveRole === columnRole)
			.map((profile) => profile.columnIndex)
	);
	const allColumnIndexes = filledProfiles.map((profile) => profile.columnIndex);

	// A set keeps the first position of each column, so the rest follow in file order.
	return [...new Set([...prioritizedColumnIndexes, ...allColumnIndexes])];
}
