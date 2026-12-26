import { profileColumns } from './columnRoles';
import type { ColumnRole } from './referenceData/headerNamesByRole';
import { convertToCents } from './amountParser';
import { parseFlexibleDate } from './dateParser';
import { readRawSourceText, readSourceAmount } from './fieldValues';
import { isNumericRole } from './referenceData/headerNamesByRole';
import { normalizeReferenceForMatching } from './textNormalization';
import type { ColumnSource, DataTable } from './types';

/** Turns a cell into text that is equal for equal values; blank means "nothing to compare". */
type ValueReader = (table: DataTable, row: string[], source: ColumnSource) => string;

// Scores appear while someone is dragging a column, so they are estimated from part of each file.
const MAXIMUM_ROWS_TO_INDEX = 20_000;
const MAXIMUM_VALUES_TO_PROBE = 1_000;
const ROWS_TO_PROFILE = 300;

/** Returns, for each target, the percentage of source values that can also be found in it. */
export function scoreColumnPartners(
	sourceTable: DataTable,
	targetTable: DataTable,
	source: ColumnSource,
	targetSources: ColumnSource[]
): number[] {
	const readValue = chooseValueReader(sourceTable, source);
	const probedValues = sampleRows(sourceTable.rows)
		.map((row) => readValue(sourceTable, row, source))
		.filter((value) => value !== '');
	if (probedValues.length === 0) return targetSources.map(() => 0);

	const targetRows = targetTable.rows.slice(0, MAXIMUM_ROWS_TO_INDEX);
	return targetSources.map((targetSource) => {
		const targetValues = new Set(
			targetRows.map((row) => readValue(targetTable, row, targetSource))
		);
		const foundCount = probedValues.filter((value) => targetValues.has(value)).length;

		return Math.round((foundCount / probedValues.length) * 100);
	});
}

function sampleRows(rows: string[][]): string[][] {
	const rowStep = Math.max(1, Math.floor(rows.length / MAXIMUM_VALUES_TO_PROBE));
	return rows.filter((_, rowIndex) => rowIndex % rowStep === 0);
}

function chooseValueReader(table: DataTable, source: ColumnSource): ValueReader {
	if (source.sourceKind === 'debit_minus_credit') return readAmountValue;

	const columnRole = findColumnRole(table, source.columnIndex);
	if (isNumericRole(columnRole)) return readAmountValue;
	return columnRole === 'date' ? readDateValue : readReferenceValue;
}

function findColumnRole(table: DataTable, columnIndex: number): ColumnRole {
	const columnProfiles = profileColumns(table.columnNames, table.rows.slice(0, ROWS_TO_PROFILE));
	return columnProfiles[columnIndex]?.effectiveRole ?? 'other';
}

/** Ignores signs, because one file's money in is often the other file's money out. */
function readAmountValue(_table: DataTable, row: string[], source: ColumnSource): string {
	const amount = readSourceAmount(row, source);
	const hasAmount = amount !== null && amount !== 0;
	return hasAmount ? String(convertToCents(Math.abs(amount))) : '';
}

function readDateValue(table: DataTable, row: string[], source: ColumnSource): string {
	const parsedDate = parseFlexibleDate(readRawSourceText(row, source), table.dateOrder);
	return parsedDate.isValidDate ? parsedDate.isoDate : '';
}

function readReferenceValue(_table: DataTable, row: string[], source: ColumnSource): string {
	return normalizeReferenceForMatching(readRawSourceText(row, source));
}
