import { convertToCents } from '../amountParser';
import { readSourceAmount } from '../fieldValues';
import type { AmountSignMode, ColumnSource, DataTable } from '../types';
import {
	MAXIMUM_LEFT_ROWS_TO_PROBE,
	MAXIMUM_RIGHT_ROWS_TO_INDEX,
	sampleEvenly
} from './evenSample';

type SignHits = { sameSignHits: number; oppositeSignHits: number };

const MAXIMUM_ROWS_TO_CHECK_FOR_NEGATIVES = 5_000;
// Equal and opposite amounts also meet by chance, so flipping signs needs a clear lead.
const OPPOSITE_SIGN_LEAD = 1.5;

/** A ledger may record money in as positive where the bank's file records it as negative. */
export function detectAmountSignMode(
	leftTable: DataTable,
	rightTable: DataTable,
	leftSource: ColumnSource,
	rightSource: ColumnSource
): AmountSignMode {
	const leftRows = sampleEvenly(leftTable.rows, MAXIMUM_LEFT_ROWS_TO_PROBE);
	const rightRows = rightTable.rows.slice(0, MAXIMUM_RIGHT_ROWS_TO_INDEX);
	const { sameSignHits, oppositeSignHits } = countSignHits(
		listNonZeroCents(leftRows, leftSource),
		new Set(listNonZeroCents(rightRows, rightSource))
	);
	console.log(
		`[amountSignEvidence] Sign evidence: same=${sameSignHits}, opposite=${oppositeSignHits}`
	);

	if (oppositeSignHits > sameSignHits * OPPOSITE_SIGN_LEAD) return 'opposite_sign';

	const hasEvidence = sameSignHits > 0 || oppositeSignHits > 0;
	if (hasEvidence) return 'same_sign';

	const doBothFilesUseNegatives =
		hasAnyNegativeAmount(leftTable, leftSource) && hasAnyNegativeAmount(rightTable, rightSource);
	return doBothFilesUseNegatives ? 'same_sign' : 'ignore_sign';
}

function listNonZeroCents(rows: string[][], source: ColumnSource): number[] {
	return rows.flatMap((row) => {
		const amountValue = readSourceAmount(row, source);
		return amountValue === null || amountValue === 0 ? [] : [convertToCents(amountValue)];
	});
}

function countSignHits(leftCents: number[], rightCents: Set<number>): SignHits {
	return {
		sameSignHits: leftCents.filter((cents) => rightCents.has(cents)).length,
		oppositeSignHits: leftCents.filter((cents) => rightCents.has(-cents)).length
	};
}

function hasAnyNegativeAmount(table: DataTable, source: ColumnSource): boolean {
	return table.rows
		.slice(0, MAXIMUM_ROWS_TO_CHECK_FOR_NEGATIVES)
		.some((row) => (readSourceAmount(row, source) ?? 0) < 0);
}
