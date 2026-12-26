import {
	convertToCents,
	formatAmountForDisplay,
	parseAccountingAmount,
	roundToCents
} from './amountParser';
import { parseFlexibleDate, type DateOrder, type ParsedDate } from './dateParser';
import { selectSourceForSide } from './ruleSources';
import { normalizeReferenceForMatching, normalizeTextForMatching } from './textNormalization';
import type { AmountSignMode, ColumnSource, DataTable, FieldRule, FileSide } from './types';

export type RowReadContext = {
	row: string[];
	side: FileSide;
	dateOrder: DateOrder;
};

export function createRowReadContext(
	table: DataTable,
	side: FileSide,
	rowIndex: number
): RowReadContext {
	return {
		row: table.rows[rowIndex],
		side,
		dateOrder: table.dateOrder
	};
}

export function readRawSourceText(row: string[], source: ColumnSource): string {
	switch (source.sourceKind) {
		case 'column':
			return row[source.columnIndex] ?? '';
		case 'debit_minus_credit': {
			const netAmount = readSourceAmount(row, source);
			return netAmount === null ? '' : formatAmountForDisplay(netAmount);
		}
	}
}

export function readSourceAmount(row: string[], source: ColumnSource): number | null {
	switch (source.sourceKind) {
		case 'column':
			return readCellAmount(row[source.columnIndex]);
		case 'debit_minus_credit': {
			const debitAmount = readCellAmount(row[source.debitColumnIndex]);
			const creditAmount = readCellAmount(row[source.creditColumnIndex]);
			if (debitAmount === null && creditAmount === null) return null;

			// Some exports write credits as negatives, so only the column decides the direction.
			return roundToCents(Math.abs(debitAmount ?? 0) - Math.abs(creditAmount ?? 0));
		}
	}
}

function readCellAmount(cellText: string | undefined): number | null {
	const parsedAmount = parseAccountingAmount(cellText);
	return parsedAmount.isValidAmount ? parsedAmount.amountValue : null;
}

function applyAmountSignMode(
	amountValue: number,
	side: FileSide,
	amountSignMode: AmountSignMode
): number {
	switch (amountSignMode) {
		case 'same_sign':
			return amountValue;
		case 'opposite_sign':
			return side === 'right' ? -amountValue : amountValue;
		case 'ignore_sign':
			return Math.abs(amountValue);
	}
}

export function readRuleText(context: RowReadContext, rule: FieldRule): string {
	return readRawSourceText(context.row, selectSourceForSide(rule, context.side));
}

export function readRuleDate(context: RowReadContext, rule: FieldRule): ParsedDate {
	return parseFlexibleDate(readRuleText(context, rule), context.dateOrder);
}

export function readComparableAmount(context: RowReadContext, rule: FieldRule): number | null {
	const rawAmount = readSourceAmount(context.row, selectSourceForSide(rule, context.side));
	return rawAmount === null
		? null
		: applyAmountSignMode(rawAmount, context.side, rule.amountSignMode);
}

export function readComparableDayNumber(context: RowReadContext, rule: FieldRule): number | null {
	const parsedDate = readRuleDate(context, rule);
	return parsedDate.isValidDate ? parsedDate.dayNumber : null;
}

/** Two rows agree on a key exactly when these texts are equal. Blank means "cannot be paired". */
export function buildNormalizedKeyPart(context: RowReadContext, rule: FieldRule): string {
	switch (rule.fieldKind) {
		case 'reference':
			return normalizeReferenceForMatching(readRuleText(context, rule));
		case 'text':
			return normalizeTextForMatching(readRuleText(context, rule));
		case 'amount': {
			const comparableAmount = readComparableAmount(context, rule);
			return comparableAmount === null ? '' : String(convertToCents(comparableAmount));
		}
		case 'date': {
			const dayNumber = readComparableDayNumber(context, rule);
			return dayNumber === null ? '' : String(dayNumber);
		}
	}
}
