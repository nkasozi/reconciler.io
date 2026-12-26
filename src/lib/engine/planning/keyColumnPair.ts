import type { ColumnProfile } from '../columnRoles';
import type { ColumnRole } from '../referenceData/headerNamesByRole';
import { normalizeReferenceForMatching } from '../textNormalization';
import {
	MAXIMUM_LEFT_ROWS_TO_PROBE,
	MAXIMUM_RIGHT_ROWS_TO_INDEX,
	sampleEvenly
} from './evenSample';
import type { ProfiledTable } from './profiledTable';

export type KeyColumnPair = {
	leftProfile: ColumnProfile;
	rightProfile: ColumnProfile;
	/** Share, from 0 to 1, of the left column's values that also appear in the right column. */
	overlapShare: number;
};

const KEY_CANDIDATE_ROLES = new Set<ColumnRole>([
	'reference',
	'other',
	'party',
	'description',
	'account'
]);
const MAXIMUM_CANDIDATES_PER_FILE = 25;
const MINIMUM_FILLED_RATIO = 0.3;
const MINIMUM_DISTINCT_RATIO = 0.3;
const MAXIMUM_DATE_RATIO = 0.5;

// Small enough that they only decide between columns whose values overlap about equally well.
const REFERENCE_HEADER_BONUS = 0.05;
const UNIQUENESS_BONUS = 0.1;

/** Finds the two columns, one per file, whose values identify the same rows most often. */
export function findBestKeyColumnPair(
	left: ProfiledTable,
	right: ProfiledTable
): KeyColumnPair | null {
	let bestPair: KeyColumnPair | null = null;
	let bestScore = Number.NEGATIVE_INFINITY;

	for (const columnPair of measureCandidatePairs(left, right)) {
		const pairScore = scoreKeyColumnPair(columnPair);
		const isBetter = columnPair.overlapShare > 0 && pairScore > bestScore;

		if (isBetter) {
			bestPair = columnPair;
			bestScore = pairScore;
		}
	}

	return bestPair;
}

/**
 * Cleaning up tens of thousands of cells is the slow part, so each column is read only once.
 * Right columns are indexed one at a time to avoid holding all of their values in memory.
 */
function measureCandidatePairs(left: ProfiledTable, right: ProfiledTable): KeyColumnPair[] {
	const leftCandidates = listKeyCandidates(left);
	const rightCandidates = listKeyCandidates(right);

	const leftRows = sampleEvenly(left.table.rows, MAXIMUM_LEFT_ROWS_TO_PROBE);
	const rightRows = right.table.rows.slice(0, MAXIMUM_RIGHT_ROWS_TO_INDEX);

	const leftValuesByCandidate = leftCandidates.map((profile) =>
		listNormalizedValues(leftRows, profile.columnIndex)
	);
	const overlapSharesByRightCandidate = rightCandidates.map((profile) => {
		const rightValues = new Set(listNormalizedValues(rightRows, profile.columnIndex));
		return leftValuesByCandidate.map((leftValues) => measureOverlap(leftValues, rightValues));
	});

	return leftCandidates.flatMap((leftProfile, leftPosition) =>
		rightCandidates.map((rightProfile, rightPosition) => ({
			leftProfile,
			rightProfile,
			overlapShare: overlapSharesByRightCandidate[rightPosition][leftPosition]
		}))
	);
}

function listKeyCandidates({ profiles }: ProfiledTable): ColumnProfile[] {
	return profiles.filter(canIdentifyRows).slice(0, MAXIMUM_CANDIDATES_PER_FILE);
}

function canIdentifyRows(profile: ColumnProfile): boolean {
	return (
		KEY_CANDIDATE_ROLES.has(profile.effectiveRole) &&
		profile.filledRatio >= MINIMUM_FILLED_RATIO &&
		profile.distinctRatio > MINIMUM_DISTINCT_RATIO &&
		profile.dateRatio < MAXIMUM_DATE_RATIO
	);
}

function listNormalizedValues(rows: string[][], columnIndex: number): string[] {
	return rows
		.map((row) => normalizeReferenceForMatching(row[columnIndex] ?? ''))
		.filter((normalizedValue) => normalizedValue !== '');
}

function measureOverlap(leftValues: string[], rightValues: Set<string>): number {
	if (leftValues.length === 0) return 0;

	const foundCount = leftValues.filter((leftValue) => rightValues.has(leftValue)).length;
	return foundCount / leftValues.length;
}

function scoreKeyColumnPair({ leftProfile, rightProfile, overlapShare }: KeyColumnPair): number {
	const referenceBonus =
		calculateReferenceBonus(leftProfile) + calculateReferenceBonus(rightProfile);
	const lowestDistinctRatio = Math.min(leftProfile.distinctRatio, rightProfile.distinctRatio);

	return overlapShare + referenceBonus + lowestDistinctRatio * UNIQUENESS_BONUS;
}

function calculateReferenceBonus(profile: ColumnProfile): number {
	return profile.headerRole === 'reference' ? REFERENCE_HEADER_BONUS : 0;
}
