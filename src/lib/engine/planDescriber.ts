import { formatAmountForDisplay } from './amountParser';
import type {
	AmountSignMode,
	ColumnSource,
	DataTable,
	FallbackMatchingSettings,
	FieldRule,
	MatchPlan
} from './types';

export function describeColumnSource(table: DataTable, source: ColumnSource): string {
	switch (source.sourceKind) {
		case 'column':
			return table.columnNames[source.columnIndex] ?? `Column ${source.columnIndex + 1}`;
		case 'debit_minus_credit':
			return `${table.columnNames[source.debitColumnIndex]} − ${table.columnNames[source.creditColumnIndex]}`;
	}
}

export function describeRuleLabel(
	rule: FieldRule,
	leftTable: DataTable,
	rightTable: DataTable
): string {
	const leftName = describeColumnSource(leftTable, rule.leftSource);
	const rightName = describeColumnSource(rightTable, rule.rightSource);

	return leftName.toLowerCase() === rightName.toLowerCase()
		? leftName
		: `${leftName} ↔ ${rightName}`;
}

function describeRuleTolerance(rule: FieldRule): string {
	switch (rule.fieldKind) {
		case 'amount':
			return `${describeAmountTolerance(rule.amountTolerance)}${describeSignNote(rule.amountSignMode)}`;
		case 'date':
			return describeDateTolerance(rule.dateToleranceDays);
		case 'reference':
			return 'the same (ignoring spaces, dashes and capitals)';
		case 'text':
			return describeTextTolerance(rule.textSimilarityPercent);
	}
}

function describeAmountTolerance(amountTolerance: number): string {
	return amountTolerance > 0
		? `within ${formatAmountForDisplay(amountTolerance)}`
		: 'exactly the same';
}

function describeSignNote(amountSignMode: AmountSignMode): string {
	switch (amountSignMode) {
		case 'same_sign':
			return '';
		case 'opposite_sign':
			return ' (signs are flipped between files)';
		case 'ignore_sign':
			return ' (ignoring + / − signs)';
	}
}

function describeDateTolerance(dateToleranceDays: number): string {
	if (dateToleranceDays <= 0) return 'the same day';
	return `within ${dateToleranceDays} day${dateToleranceDays === 1 ? '' : 's'}`;
}

function describeTextTolerance(textSimilarityPercent: number): string {
	return textSimilarityPercent >= 100
		? 'the same (ignoring capitals)'
		: `at least ${textSimilarityPercent}% similar`;
}

export function describePlanInPlainEnglish(
	plan: MatchPlan,
	leftTable: DataTable,
	rightTable: DataTable
): string[] {
	const quoteRule = (rule: FieldRule): string =>
		`“${describeRuleLabel(rule, leftTable, rightTable)}”`;

	return [
		...describePairing(plan.keyRules.map(quoteRule)),
		...plan.compareRules.map(
			(rule) => `Check ${quoteRule(rule)} is ${describeRuleTolerance(rule)}.`
		),
		...describeFallback(plan.fallbackMatching)
	];
}

function describePairing(quotedKeyLabels: string[]): string[] {
	if (quotedKeyLabels.length === 0) return [];

	const verb = quotedKeyLabels.length === 1 ? 'is' : 'are';
	return [`Pair up rows where ${joinWithAnd(quotedKeyLabels)} ${verb} the same in both files.`];
}

function describeFallback(fallbackMatching: FallbackMatchingSettings): string[] {
	if (!fallbackMatching.isEnabled) return [];

	const windowNote = fallbackMatching.dateRuleId
		? ` within ${fallbackMatching.dateWindowDays} days`
		: '';
	return [
		`Anything left over: pair rows with the same amount${windowNote}, and mark them for review.`
	];
}

function joinWithAnd(phrases: string[]): string {
	if (phrases.length <= 1) return phrases.join('');
	return `${phrases.slice(0, -1).join(', ')} and ${phrases[phrases.length - 1]}`;
}
