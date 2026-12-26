import type { PairedRow, ReconciliationOutcome, UnpairedRow } from '../types';

export type ResultCategory = 'needs_review' | 'only_left' | 'only_right' | 'matched';
export type PairedCategory = Extract<ResultCategory, 'needs_review' | 'matched'>;

export const UNPAIRED_REASON_LABELS: Record<UnpairedRow['unpairedReason'], string> = {
	key_not_found: 'Not found in the other file',
	key_is_blank: 'Matching value is blank',
	extra_duplicate: 'Extra duplicate'
};

/** Pairs made by amount and date are educated guesses, so a person reviews them even if they agree. */
export function categorizePairedRow(pairedRow: PairedRow): PairedCategory {
	const isCertain = pairedRow.pairStatus === 'matched' && pairedRow.matchMethod === 'exact_key';
	return isCertain ? 'matched' : 'needs_review';
}

export function selectPairedRows(
	outcome: ReconciliationOutcome,
	category: PairedCategory
): PairedRow[] {
	return outcome.pairedRows.filter((pairedRow) => categorizePairedRow(pairedRow) === category);
}
