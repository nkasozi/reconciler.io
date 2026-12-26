import { formatAmountForDisplay, roundToCents } from '../amountParser';
import {
	buildNormalizedKeyPart,
	readComparableAmount,
	readRuleDate,
	readRuleText,
	type RowReadContext
} from '../fieldValues';
import { calculateTextSimilarityPercent } from '../textNormalization';
import type { FieldRule, RuleOutcome } from '../types';

type Comparison = { isMatch: boolean; differenceDescription: string };
type ReadValue = { comparableValue: number | null; displayText: string };

// Subtracting decimals leaves tiny errors that must not push a value past its tolerance.
const FLOATING_POINT_ALLOWANCE = 1e-9;
const MONTH_ABBREVIATIONS = [
	'Jan',
	'Feb',
	'Mar',
	'Apr',
	'May',
	'Jun',
	'Jul',
	'Aug',
	'Sep',
	'Oct',
	'Nov',
	'Dec'
];

export function evaluateRuleForPair(
	rule: FieldRule,
	leftContext: RowReadContext,
	rightContext: RowReadContext
): RuleOutcome {
	switch (rule.fieldKind) {
		case 'amount':
			return evaluateAmountRule(rule, leftContext, rightContext);
		case 'date':
			return evaluateDateRule(rule, leftContext, rightContext);
		case 'reference':
			return evaluateReferenceRule(rule, leftContext, rightContext);
		case 'text':
			return evaluateTextRule(rule, leftContext, rightContext);
	}
}

function evaluateAmountRule(
	rule: FieldRule,
	leftContext: RowReadContext,
	rightContext: RowReadContext
): RuleOutcome {
	const left = readAmount(leftContext, rule);
	const right = readAmount(rightContext, rule);

	return {
		ruleId: rule.ruleId,
		leftDisplayValue: left.displayText,
		rightDisplayValue: right.displayText,
		...compareAmounts(left.comparableValue, right.comparableValue, rule.amountTolerance)
	};
}

function evaluateDateRule(
	rule: FieldRule,
	leftContext: RowReadContext,
	rightContext: RowReadContext
): RuleOutcome {
	const left = readDay(leftContext, rule);
	const right = readDay(rightContext, rule);

	return {
		ruleId: rule.ruleId,
		leftDisplayValue: left.displayText,
		rightDisplayValue: right.displayText,
		...compareDays(left.comparableValue, right.comparableValue, rule.dateToleranceDays)
	};
}

function evaluateReferenceRule(
	rule: FieldRule,
	leftContext: RowReadContext,
	rightContext: RowReadContext
): RuleOutcome {
	const isMatch =
		buildNormalizedKeyPart(leftContext, rule) === buildNormalizedKeyPart(rightContext, rule);

	return {
		ruleId: rule.ruleId,
		leftDisplayValue: readRuleText(leftContext, rule),
		rightDisplayValue: readRuleText(rightContext, rule),
		isMatch,
		differenceDescription: isMatch ? '' : 'Different reference'
	};
}

function evaluateTextRule(
	rule: FieldRule,
	leftContext: RowReadContext,
	rightContext: RowReadContext
): RuleOutcome {
	const leftText = readRuleText(leftContext, rule);
	const rightText = readRuleText(rightContext, rule);

	return {
		ruleId: rule.ruleId,
		leftDisplayValue: leftText,
		rightDisplayValue: rightText,
		...compareTexts(leftText, rightText, rule.textSimilarityPercent)
	};
}

/** Cells that do not hold an amount are shown exactly as they were typed. */
function readAmount(context: RowReadContext, rule: FieldRule): ReadValue {
	const comparableValue = readComparableAmount(context, rule);
	const displayText =
		comparableValue === null
			? readRuleText(context, rule)
			: formatAmountForDisplay(comparableValue);

	return { comparableValue, displayText };
}

/** Cells that do not hold a date are shown exactly as they were typed. */
function readDay(context: RowReadContext, rule: FieldRule): ReadValue {
	const parsedDate = readRuleDate(context, rule);

	return parsedDate.isValidDate
		? { comparableValue: parsedDate.dayNumber, displayText: formatIsoDate(parsedDate.isoDate) }
		: { comparableValue: null, displayText: readRuleText(context, rule) };
}

function formatIsoDate(isoDate: string): string {
	const [yearText, monthText, dayText] = isoDate.split('-');
	return `${Number(dayText)} ${MONTH_ABBREVIATIONS[Number(monthText) - 1]} ${yearText}`;
}

function compareAmounts(
	leftAmount: number | null,
	rightAmount: number | null,
	amountTolerance: number
): Comparison {
	if (leftAmount === null || rightAmount === null) {
		return compareWithMissingValue(leftAmount, rightAmount);
	}

	const absoluteDifference = roundToCents(Math.abs(leftAmount - rightAmount));
	const isMatch = absoluteDifference <= amountTolerance + FLOATING_POINT_ALLOWANCE;
	const signedDifference = roundToCents(leftAmount - rightAmount);

	return {
		isMatch,
		differenceDescription: isMatch ? '' : `Off by ${formatAmountForDisplay(signedDifference)}`
	};
}

function compareDays(
	leftDay: number | null,
	rightDay: number | null,
	dateToleranceDays: number
): Comparison {
	if (leftDay === null || rightDay === null) return compareWithMissingValue(leftDay, rightDay);

	const dayGap = Math.abs(leftDay - rightDay);
	const isMatch = dayGap <= dateToleranceDays;

	return {
		isMatch,
		differenceDescription: isMatch ? '' : `${dayGap} day${dayGap === 1 ? '' : 's'} apart`
	};
}

function compareWithMissingValue(leftValue: number | null, rightValue: number | null): Comparison {
	const areBothMissing = leftValue === null && rightValue === null;
	if (areBothMissing) return { isMatch: true, differenceDescription: '' };

	return {
		isMatch: false,
		differenceDescription: leftValue === null ? 'Missing in first file' : 'Missing in second file'
	};
}

function compareTexts(
	leftText: string,
	rightText: string,
	requiredSimilarityPercent: number
): Comparison {
	const similarityPercent = calculateTextSimilarityPercent(leftText, rightText);
	const isMatch = similarityPercent >= requiredSimilarityPercent;

	return {
		isMatch,
		differenceDescription: isMatch ? '' : `${similarityPercent}% similar`
	};
}
