import type { TableOverview } from '$lib/ports/matchingEngine';
import type { ColumnSource, FieldKind } from './types';

export type ColumnOption = { optionValue: string; optionLabel: string };

export const FIELD_KIND_LABELS: Record<FieldKind, string> = {
	reference: 'Reference / ID',
	text: 'Text',
	amount: 'Amount / number',
	date: 'Date'
};

const COLUMN_PREFIX = 'column';
const NET_AMOUNT_PREFIX = 'net';
const NOT_FOUND = -1;

/** Dropdowns and drag data can only carry text, so a source is written as "column:2" or "net:3:4". */
export function encodeColumnSource(source: ColumnSource): string {
	switch (source.sourceKind) {
		case 'column':
			return `${COLUMN_PREFIX}:${source.columnIndex}`;
		case 'debit_minus_credit':
			return `${NET_AMOUNT_PREFIX}:${source.debitColumnIndex}:${source.creditColumnIndex}`;
	}
}

export function decodeColumnSource(encodedSource: string): ColumnSource {
	const [prefix, firstIndexText, secondIndexText] = encodedSource.split(':');

	if (prefix === NET_AMOUNT_PREFIX) {
		return {
			sourceKind: 'debit_minus_credit',
			debitColumnIndex: Number(firstIndexText),
			creditColumnIndex: Number(secondIndexText)
		};
	}

	return { sourceKind: 'column', columnIndex: Number(firstIndexText) };
}

/** Offers "debit − credit" first when a file splits its amounts over two columns. */
export function buildColumnOptions(tableOverview: TableOverview): ColumnOption[] {
	const { columnNames, columnRoles } = tableOverview;
	const plainColumnOptions = columnNames.map((columnName, columnIndex) => ({
		optionValue: encodeColumnSource({ sourceKind: 'column', columnIndex }),
		optionLabel: columnName
	}));

	const debitColumnIndex = columnRoles.indexOf('debit');
	const creditColumnIndex = columnRoles.indexOf('credit');
	const hasDebitAndCredit = debitColumnIndex !== NOT_FOUND && creditColumnIndex !== NOT_FOUND;
	if (!hasDebitAndCredit) return plainColumnOptions;

	const netAmountOption = {
		optionValue: encodeColumnSource({
			sourceKind: 'debit_minus_credit',
			debitColumnIndex,
			creditColumnIndex
		}),
		optionLabel: `${columnNames[debitColumnIndex]} − ${columnNames[creditColumnIndex]} (combined)`
	};
	return [netAmountOption, ...plainColumnOptions];
}

export function guessFieldKindForColumn(
	tableOverview: TableOverview,
	source: ColumnSource
): FieldKind {
	if (source.sourceKind === 'debit_minus_credit') return 'amount';

	switch (tableOverview.columnRoles[source.columnIndex]) {
		case 'date':
			return 'date';
		case 'amount':
		case 'debit':
		case 'credit':
		case 'balance':
		case 'quantity':
			return 'amount';
		case 'reference':
			return 'reference';
		default:
			return 'text';
	}
}
