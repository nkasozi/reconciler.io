import { convertToCents } from '../amountParser';
import {
	createRowReadContext,
	readComparableAmount,
	readComparableDayNumber,
	type RowReadContext
} from '../fieldValues';
import type { FieldRule, MatchPlan } from '../types';
import { recordPair, type MatchingState } from './matchingState';

type FallbackRules = { amountRule: FieldRule; dateRule: FieldRule };
type FallbackCandidate = { rowIndex: number; dayNumber: number | null };

const NOT_FOUND = -1;

/** Second pass: pairs leftovers that have the same amount, taking the closest date in the window. */
export function pairRemainingRowsByAmountAndDate(state: MatchingState): number {
	const fallbackRules = findFallbackRules(state.plan);
	if (!fallbackRules) return 0;

	const { amountRule, dateRule } = fallbackRules;
	const { dateWindowDays } = state.plan.fallbackMatching;
	const candidatesByCents = groupUnpairedRightRowsByCents(state, fallbackRules);
	let pairedCount = 0;

	state.leftTable.rows.forEach((_, leftRowIndex) => {
		if (state.isLeftRowPaired[leftRowIndex]) return;

		const leftContext = createRowReadContext(state.leftTable, 'left', leftRowIndex);
		const amountInCents = readAmountInCents(leftContext, amountRule);
		const candidates = amountInCents === null ? undefined : candidatesByCents.get(amountInCents);
		if (!candidates || candidates.length === 0) return;

		const leftDayNumber = readComparableDayNumber(leftContext, dateRule);
		const closestPosition = findClosestDatePosition(candidates, leftDayNumber, dateWindowDays);
		if (closestPosition === NOT_FOUND) return;

		const [chosenCandidate] = candidates.splice(closestPosition, 1);
		recordPair(state, leftRowIndex, chosenCandidate.rowIndex, 'amount_and_date');
		pairedCount++;
	});

	return pairedCount;
}

function findFallbackRules(plan: MatchPlan): FallbackRules | null {
	const { isEnabled, amountRuleId, dateRuleId } = plan.fallbackMatching;
	if (!isEnabled) return null;

	const allRules = [...plan.keyRules, ...plan.compareRules];
	const amountRule = allRules.find((rule) => rule.ruleId === amountRuleId);
	const dateRule = allRules.find((rule) => rule.ruleId === dateRuleId);

	return amountRule && dateRule ? { amountRule, dateRule } : null;
}

function groupUnpairedRightRowsByCents(
	state: MatchingState,
	{ amountRule, dateRule }: FallbackRules
): Map<number, FallbackCandidate[]> {
	const candidatesByCents = new Map<number, FallbackCandidate[]>();

	state.rightTable.rows.forEach((_, rowIndex) => {
		if (state.isRightRowPaired[rowIndex]) return;

		const rightContext = createRowReadContext(state.rightTable, 'right', rowIndex);
		const amountInCents = readAmountInCents(rightContext, amountRule);
		if (amountInCents === null) return;

		const candidate = { rowIndex, dayNumber: readComparableDayNumber(rightContext, dateRule) };
		const existingCandidates = candidatesByCents.get(amountInCents);
		if (existingCandidates) existingCandidates.push(candidate);
		else candidatesByCents.set(amountInCents, [candidate]);
	});

	return candidatesByCents;
}

function readAmountInCents(context: RowReadContext, amountRule: FieldRule): number | null {
	const comparableAmount = readComparableAmount(context, amountRule);
	return comparableAmount === null ? null : convertToCents(comparableAmount);
}

function findClosestDatePosition(
	candidates: FallbackCandidate[],
	leftDayNumber: number | null,
	dateWindowDays: number
): number {
	if (leftDayNumber === null) return NOT_FOUND;

	let closestPosition = NOT_FOUND;
	let closestDayGap = Number.POSITIVE_INFINITY;

	candidates.forEach(({ dayNumber }, position) => {
		if (dayNumber === null) return;

		const dayGap = Math.abs(dayNumber - leftDayNumber);
		const isClosestInWindow = dayGap <= dateWindowDays && dayGap < closestDayGap;
		if (!isClosestInWindow) return;

		closestDayGap = dayGap;
		closestPosition = position;
	});

	return closestPosition;
}
