import { formatAmountForDisplay } from './amountParser';
import { readRawSourceText } from './fieldValues';
import { describeColumnSource } from './planDescriber';
import { selectSourceForSide, selectTableForSide } from './ruleSources';
import type {
	AmountSignMode,
	DataTable,
	FieldRule,
	FileSide,
	MatchPlan,
	PairedRow,
	RuleOutcome,
	UnpairedRow
} from './types';
import type { TableLabels } from './workflowTypes';

export type ExplanationContext = {
	leftTable: DataTable;
	rightTable: DataTable;
	plan: MatchPlan;
	labels: TableLabels;
};

function isBlank(valueText: string): boolean {
	return valueText.trim() === '';
}

function quoteValue(valueText: string): string {
	return isBlank(valueText) ? '(empty)' : `“${valueText}”`;
}

function selectLabelForSide(context: ExplanationContext, side: FileSide): string {
	return side === 'left' ? context.labels.leftLabel : context.labels.rightLabel;
}

/** Names a cell the way people talk about it, for example "Bank · Paid in". */
function describePlace(context: ExplanationContext, rule: FieldRule, side: FileSide): string {
	const columnDescription = describeColumnSource(
		selectTableForSide(context, side),
		selectSourceForSide(rule, side)
	);
	return `${selectLabelForSide(context, side)} · ${columnDescription}`;
}

function describeAllowance(rule: FieldRule): string {
	switch (rule.fieldKind) {
		case 'amount':
			return `Allowed difference ±${formatAmountForDisplay(rule.amountTolerance)}${describeSignNote(rule.amountSignMode)}`;
		case 'date':
			return describeDateAllowance(rule.dateToleranceDays);
		case 'reference':
			return 'References must be identical (ignoring spaces, capital letters, punctuation and leading zeros)';
		case 'text':
			return `Must be at least ${rule.textSimilarityPercent}% similar`;
	}
}

function describeSignNote(amountSignMode: AmountSignMode): string {
	switch (amountSignMode) {
		case 'same_sign':
			return '';
		case 'opposite_sign':
			return ' (signs flipped, because one file records money in and the other money out)';
		case 'ignore_sign':
			return ' (ignoring + / − signs)';
	}
}

function describeDateAllowance(dateToleranceDays: number): string {
	if (dateToleranceDays === 0) return 'Dates must be the same day';
	return `Allowed gap ${dateToleranceDays} day${dateToleranceDays === 1 ? '' : 's'}`;
}

export function explainRuleOutcome(
	context: ExplanationContext,
	rule: FieldRule,
	ruleOutcome: RuleOutcome
): string {
	const leftPlace = describePlace(context, rule, 'left');
	const rightPlace = describePlace(context, rule, 'right');
	const leftValue = quoteValue(ruleOutcome.leftDisplayValue);
	const rightValue = quoteValue(ruleOutcome.rightDisplayValue);
	const allowance = describeAllowance(rule);

	if (ruleOutcome.isMatch) {
		return `${rightValue} in ${rightPlace} agrees with ${leftValue} in ${leftPlace}. ${allowance}.`;
	}

	const isLeftEmpty = isBlank(ruleOutcome.leftDisplayValue);
	const isRightEmpty = isBlank(ruleOutcome.rightDisplayValue);
	const isOnlyLeftEmpty = isLeftEmpty && !isRightEmpty;
	const isOnlyRightEmpty = isRightEmpty && !isLeftEmpty;
	if (isOnlyLeftEmpty) return `${leftPlace} is empty, but ${rightPlace} has ${rightValue}.`;
	if (isOnlyRightEmpty) return `${rightPlace} is empty, but ${leftPlace} has ${leftValue}.`;

	const difference = ruleOutcome.differenceDescription.toLowerCase();
	return `Found ${rightValue} in ${rightPlace}, but expected ${leftValue} from ${leftPlace}. ${allowance} — ${difference}.`;
}

function describeKeyValues(context: ExplanationContext, side: FileSide, rowIndex: number): string {
	const table = selectTableForSide(context, side);
	const row = table.rows[rowIndex] ?? [];

	return context.plan.keyRules
		.map((keyRule) => {
			const source = selectSourceForSide(keyRule, side);
			return `${describeColumnSource(table, source)} = ${quoteValue(readRawSourceText(row, source))}`;
		})
		.join(' and ');
}

function describeKeyColumns(context: ExplanationContext, side: FileSide): string {
	const table = selectTableForSide(context, side);
	return context.plan.keyRules
		.map((keyRule) => describeColumnSource(table, selectSourceForSide(keyRule, side)))
		.join(' + ');
}

export function explainUnpairedRow(
	context: ExplanationContext,
	unpairedRow: UnpairedRow,
	side: FileSide
): string {
	const otherSide: FileSide = side === 'left' ? 'right' : 'left';
	const otherLabel = selectLabelForSide(context, otherSide);
	const keyValues = describeKeyValues(context, side, unpairedRow.rowIndex);
	const fallbackNote = context.plan.fallbackMatching.isEnabled
		? ' No row with the same amount on a nearby date was found either.'
		: '';

	switch (unpairedRow.unpairedReason) {
		case 'key_not_found':
			return `This row has ${keyValues}, but no row in ${otherLabel} has that ${describeKeyColumns(context, otherSide)}.${fallbackNote}`;
		case 'key_is_blank':
			return `The column used to pair rows is blank here (${keyValues}), so it could not be paired.${fallbackNote}`;
		case 'extra_duplicate':
			return `Another row with ${keyValues} was already paired with ${otherLabel}. This is an extra copy with nothing left to pair with.`;
	}
}

export function explainPairing(context: ExplanationContext, pairedRow: PairedRow): string {
	const keyValues = describeKeyValues(context, 'left', pairedRow.leftRowIndex);

	switch (pairedRow.matchMethod) {
		case 'exact_key':
			return `Paired because both rows have ${keyValues}.`;
		case 'amount_and_date':
			return `No row shared ${keyValues}, so these were paired because they have the same amount on nearby dates. Please check they really belong together.`;
	}
}
