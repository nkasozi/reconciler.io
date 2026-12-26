import { convertToCents, roundToCents } from '../amountParser';
import { createRowReadContext, readComparableAmount } from '../fieldValues';
import type { FieldRule } from '../types';
import {
	findLargest,
	listPairsFailingRule,
	type InsightContext,
	type MatchInsight
} from './insightTypes';

type AmountPair = { leftAmount: number; rightAmount: number; difference: number };

// Round numbers a person would choose; "allow 0.5" is easier to trust than "allow 0.47".
const FRIENDLY_TOLERANCES = [
	0.01, 0.05, 0.1, 0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000
];
// A gap counts as rounding when it is within one unit or 0.1% of the amount, whichever is larger.
const SMALLEST_ROUNDING_ALLOWANCE = 1;
const ROUNDING_SHARE_OF_AMOUNT = 0.001;

export function findAmountInsights(context: InsightContext, rule: FieldRule): MatchInsight[] {
	const failedAmountPairs = readFailedAmountPairs(context, rule);

	return [
		...suggestRoundingTolerance(rule, failedAmountPairs),
		...reportSwappedDigits(failedAmountPairs)
	];
}

function readFailedAmountPairs(context: InsightContext, rule: FieldRule): AmountPair[] {
	return listPairsFailingRule(context, rule).flatMap(({ leftRowIndex, rightRowIndex }) => {
		const leftContext = createRowReadContext(context.leftTable, 'left', leftRowIndex);
		const rightContext = createRowReadContext(context.rightTable, 'right', rightRowIndex);
		const leftAmount = readComparableAmount(leftContext, rule);
		const rightAmount = readComparableAmount(rightContext, rule);
		if (leftAmount === null || rightAmount === null) return [];

		const difference = roundToCents(Math.abs(leftAmount - rightAmount));
		return [{ leftAmount, rightAmount, difference }];
	});
}

function suggestRoundingTolerance(rule: FieldRule, amountPairs: AmountPair[]): MatchInsight[] {
	const roundingDifferences = amountPairs
		.filter(isRoundingDifference)
		.map((amountPair) => amountPair.difference);
	if (roundingDifferences.length === 0) return [];

	return [
		{
			insightKind: 'amounts_nearly_agree',
			ruleId: rule.ruleId,
			affectedRowCount: roundingDifferences.length,
			suggestedTolerance: chooseFriendlyTolerance(findLargest(roundingDifferences))
		}
	];
}

function isRoundingDifference({ leftAmount, difference }: AmountPair): boolean {
	const roundingAllowance = Math.max(
		SMALLEST_ROUNDING_ALLOWANCE,
		Math.abs(leftAmount) * ROUNDING_SHARE_OF_AMOUNT
	);
	return difference <= roundingAllowance;
}

export function chooseFriendlyTolerance(largestDifference: number): number {
	return (
		FRIENDLY_TOLERANCES.find((tolerance) => tolerance >= largestDifference) ??
		Math.ceil(largestDifference)
	);
}

function reportSwappedDigits(amountPairs: AmountPair[]): MatchInsight[] {
	const swappedPairs = amountPairs.filter(({ leftAmount, rightAmount }) =>
		areDigitsRearranged(leftAmount, rightAmount)
	);
	if (swappedPairs.length === 0) return [];

	const [{ leftAmount, rightAmount }] = swappedPairs;
	return [
		{
			insightKind: 'digits_look_swapped',
			affectedRowCount: swappedPairs.length,
			leftAmount,
			rightAmount
		}
	];
}

/** Typing 604 for 640 is a classic data entry slip: the same digits in another order. */
export function areDigitsRearranged(firstAmount: number, secondAmount: number): boolean {
	return (
		firstAmount !== secondAmount &&
		Math.sign(firstAmount) === Math.sign(secondAmount) &&
		sortDigits(firstAmount) === sortDigits(secondAmount)
	);
}

function sortDigits(amount: number): string {
	return String(convertToCents(Math.abs(amount)))
		.split('')
		.sort()
		.join('');
}
