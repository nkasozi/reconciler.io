import { convertToCents } from '../amountParser';
import { createRowReadContext, readComparableAmount } from '../fieldValues';
import type {
	DataTable,
	FieldRule,
	MatchMethod,
	MatchPlan,
	PairedRow,
	RuleOutcome
} from '../types';
import { findPrimaryAmountRule } from './matchSummary';
import { evaluateRuleForPair } from './ruleEvaluation';

/** Shared by the matching passes and changed in place: copying it per pair is too slow at 100k rows. */
export type MatchingState = {
	leftTable: DataTable;
	rightTable: DataTable;
	plan: MatchPlan;
	primaryAmountRule: FieldRule | null;
	pairedRows: PairedRow[];
	isLeftRowPaired: Uint8Array;
	isRightRowPaired: Uint8Array;
};

export function createMatchingState(
	leftTable: DataTable,
	rightTable: DataTable,
	plan: MatchPlan
): MatchingState {
	return {
		leftTable,
		rightTable,
		plan,
		primaryAmountRule: findPrimaryAmountRule(plan),
		pairedRows: [],
		isLeftRowPaired: new Uint8Array(leftTable.rows.length),
		isRightRowPaired: new Uint8Array(rightTable.rows.length)
	};
}

export function evaluateRules(
	state: MatchingState,
	leftRowIndex: number,
	rightRowIndex: number,
	rules: FieldRule[]
): RuleOutcome[] {
	const leftContext = createRowReadContext(state.leftTable, 'left', leftRowIndex);
	const rightContext = createRowReadContext(state.rightTable, 'right', rightRowIndex);

	return rules.map((rule) => evaluateRuleForPair(rule, leftContext, rightContext));
}

export function recordPair(
	state: MatchingState,
	leftRowIndex: number,
	rightRowIndex: number,
	matchMethod: MatchMethod
): PairedRow {
	const { keyRules, compareRules } = state.plan;
	const compareOutcomes = evaluateRules(state, leftRowIndex, rightRowIndex, compareRules);
	const hasDifferences = compareOutcomes.some((ruleOutcome) => !ruleOutcome.isMatch);

	// Rows paired by an identical key agree on it by definition; other pairs must show how it differs.
	const keyOutcomes =
		matchMethod === 'exact_key' ? [] : evaluateRules(state, leftRowIndex, rightRowIndex, keyRules);

	const pairedRow: PairedRow = {
		leftRowIndex,
		rightRowIndex,
		pairStatus: hasDifferences ? 'matched_with_differences' : 'matched',
		matchMethod,
		ruleOutcomes: [...keyOutcomes, ...compareOutcomes],
		amountDifference: calculateAmountDifference(state, leftRowIndex, rightRowIndex)
	};

	state.isLeftRowPaired[leftRowIndex] = 1;
	state.isRightRowPaired[rightRowIndex] = 1;
	state.pairedRows.push(pairedRow);
	return pairedRow;
}

function calculateAmountDifference(
	state: MatchingState,
	leftRowIndex: number,
	rightRowIndex: number
): number {
	if (!state.primaryAmountRule) return 0;

	const leftContext = createRowReadContext(state.leftTable, 'left', leftRowIndex);
	const rightContext = createRowReadContext(state.rightTable, 'right', rightRowIndex);
	const leftAmount = readComparableAmount(leftContext, state.primaryAmountRule) ?? 0;
	const rightAmount = readComparableAmount(rightContext, state.primaryAmountRule) ?? 0;

	return convertToCents(leftAmount - rightAmount) / 100;
}
