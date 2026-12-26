import type { ColumnSource, DataTable, FieldRule, FileSide } from './types';

/** Lets code that treats both files the same way be written once. */
export function selectTableForSide(
	tables: { leftTable: DataTable; rightTable: DataTable },
	side: FileSide
): DataTable {
	return side === 'left' ? tables.leftTable : tables.rightTable;
}

export function selectSourceForSide(rule: FieldRule, side: FileSide): ColumnSource {
	return side === 'left' ? rule.leftSource : rule.rightSource;
}

export function listColumnIndexesForSource(source: ColumnSource): number[] {
	switch (source.sourceKind) {
		case 'column':
			return [source.columnIndex];
		case 'debit_minus_credit':
			return [source.debitColumnIndex, source.creditColumnIndex];
	}
}
