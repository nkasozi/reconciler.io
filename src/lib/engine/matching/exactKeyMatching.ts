import { BLANK_KEY, groupRowIndexesByKey } from './compositeKeys';
import { evaluateRules, recordPair, type MatchingState } from './matchingState';

// Scoring every copy of a heavily repeated key would grow with the square of its row count.
const MAXIMUM_CANDIDATES_TO_SCORE = 64;

/** Pairs one-to-one: a right row that has been used is no longer offered to later left rows. */
export function pairRowsWithIdenticalKeys(
	state: MatchingState,
	leftKeys: string[],
	rightKeys: string[]
): number {
	const availableRightRowsByKey = groupRowIndexesByKey(rightKeys);
	let pairedCount = 0;

	leftKeys.forEach((leftKey, leftRowIndex) => {
		if (leftKey === BLANK_KEY) return;

		const candidateRowIndexes = availableRightRowsByKey.get(leftKey);
		if (!candidateRowIndexes || candidateRowIndexes.length === 0) return;

		const bestPosition = findBestCandidatePosition(state, leftRowIndex, candidateRowIndexes);
		const [rightRowIndex] = candidateRowIndexes.splice(bestPosition, 1);
		recordPair(state, leftRowIndex, rightRowIndex, 'exact_key');
		pairedCount++;
	});

	return pairedCount;
}

/** Among rows sharing a key, prefers the one that agrees on the most compared columns. */
function findBestCandidatePosition(
	state: MatchingState,
	leftRowIndex: number,
	candidateRowIndexes: number[]
): number {
	const { compareRules } = state.plan;
	const hasNothingToChooseBetween = candidateRowIndexes.length === 1 || compareRules.length === 0;
	if (hasNothingToChooseBetween) return 0;

	const candidatesToScore = Math.min(candidateRowIndexes.length, MAXIMUM_CANDIDATES_TO_SCORE);
	let bestPosition = 0;
	let bestAgreementCount = -1;

	for (let position = 0; position < candidatesToScore; position++) {
		const agreementCount = countAgreements(state, leftRowIndex, candidateRowIndexes[position]);
		if (agreementCount === compareRules.length) return position;

		if (agreementCount > bestAgreementCount) {
			bestAgreementCount = agreementCount;
			bestPosition = position;
		}
	}

	return bestPosition;
}

function countAgreements(
	state: MatchingState,
	leftRowIndex: number,
	rightRowIndex: number
): number {
	return evaluateRules(state, leftRowIndex, rightRowIndex, state.plan.compareRules).filter(
		(ruleOutcome) => ruleOutcome.isMatch
	).length;
}
