import { convertToCents, roundToCents } from '../amountParser';
import { createRowReadContext, readComparableAmount } from '../fieldValues';
import type {
	DataTable,
	FieldRule,
	FileSide,
	MatchPlan,
	PairedRow,
	ReconciliationSummary,
	UnpairedRow
} from '../types';

export type SummaryInputs = {
	leftTable: DataTable;
	rightTable: DataTable;
	plan: MatchPlan;
	pairedRows: PairedRow[];
	onlyInLeft: UnpairedRow[];
	onlyInRight: UnpairedRow[];
	duplicateKeyCountLeft: number;
	duplicateKeyCountRight: number;
	durationInMilliseconds: number;
};

type AmountTotals = {
	leftAmountTotal: number;
	rightAmountTotal: number;
	onlyInLeftAmountTotal: number;
	onlyInRightAmountTotal: number;
	pairedAmountDifferenceTotal: number;
};

type PairCounts = Pick<
	ReconciliationSummary,
	'matchedCount' | 'matchedWithDifferencesCount' | 'matchedByFallbackCount'
>;

/** The amount column whose totals are reported: the fallback's own, else the first in the plan. */
export function findPrimaryAmountRule(plan: MatchPlan): FieldRule | null {
	const allRules = [...plan.keyRules, ...plan.compareRules];
	const fallbackAmountRule = allRules.find(
		(rule) => rule.ruleId === plan.fallbackMatching.amountRuleId
	);

	return fallbackAmountRule ?? allRules.find((rule) => rule.fieldKind === 'amount') ?? null;
}

export function buildReconciliationSummary(inputs: SummaryInputs): ReconciliationSummary {
	const amountRule = findPrimaryAmountRule(inputs.plan);
	const amountTotals = calculateAmountTotals(inputs, amountRule);

	return {
		leftTotals: {
			rowCount: inputs.leftTable.rows.length,
			amountTotal: amountTotals.leftAmountTotal
		},
		rightTotals: {
			rowCount: inputs.rightTable.rows.length,
			amountTotal: amountTotals.rightAmountTotal
		},
		...countPairs(inputs.pairedRows),
		onlyInLeftCount: inputs.onlyInLeft.length,
		onlyInRightCount: inputs.onlyInRight.length,
		onlyInLeftAmountTotal: amountTotals.onlyInLeftAmountTotal,
		onlyInRightAmountTotal: amountTotals.onlyInRightAmountTotal,
		pairedAmountDifferenceTotal: amountTotals.pairedAmountDifferenceTotal,
		unexplainedDifference: calculateUnexplainedDifference(amountTotals),
		duplicateKeyCountLeft: inputs.duplicateKeyCountLeft,
		duplicateKeyCountRight: inputs.duplicateKeyCountRight,
		hasAmountRule: amountRule !== null,
		durationInMilliseconds: inputs.durationInMilliseconds
	};
}

function calculateAmountTotals(inputs: SummaryInputs, amountRule: FieldRule | null): AmountTotals {
	const { leftTable, rightTable, onlyInLeft, onlyInRight, pairedRows } = inputs;
	const sumRows = (table: DataTable, side: FileSide, rowIndexes: Iterable<number>): number =>
		amountRule ? sumComparableAmounts(table, side, rowIndexes, amountRule) : 0;

	return {
		leftAmountTotal: sumRows(leftTable, 'left', leftTable.rows.keys()),
		rightAmountTotal: sumRows(rightTable, 'right', rightTable.rows.keys()),
		onlyInLeftAmountTotal: sumRows(leftTable, 'left', listRowIndexes(onlyInLeft)),
		onlyInRightAmountTotal: sumRows(rightTable, 'right', listRowIndexes(onlyInRight)),
		pairedAmountDifferenceTotal: sumPairDifferences(pairedRows)
	};
}

function listRowIndexes(unpairedRows: UnpairedRow[]): number[] {
	return unpairedRows.map((unpairedRow) => unpairedRow.rowIndex);
}

/** Added up in whole cents so that long columns do not collect decimal rounding errors. */
function sumComparableAmounts(
	table: DataTable,
	side: FileSide,
	rowIndexes: Iterable<number>,
	amountRule: FieldRule
): number {
	let runningTotalInCents = 0;

	for (const rowIndex of rowIndexes) {
		const context = createRowReadContext(table, side, rowIndex);
		const comparableAmount = readComparableAmount(context, amountRule);
		if (comparableAmount !== null) runningTotalInCents += convertToCents(comparableAmount);
	}

	return runningTotalInCents / 100;
}

function sumPairDifferences(pairedRows: PairedRow[]): number {
	const differenceTotal = pairedRows.reduce(
		(runningTotal, pairedRow) => runningTotal + pairedRow.amountDifference,
		0
	);
	return roundToCents(differenceTotal);
}

/** What is left of the gap between the totals after unpaired rows and paired differences. */
function calculateUnexplainedDifference(amountTotals: AmountTotals): number {
	const totalsGap = amountTotals.leftAmountTotal - amountTotals.rightAmountTotal;
	const unpairedGap = amountTotals.onlyInLeftAmountTotal - amountTotals.onlyInRightAmountTotal;

	return roundToCents(totalsGap - unpairedGap - amountTotals.pairedAmountDifferenceTotal);
}

function countPairs(pairedRows: PairedRow[]): PairCounts {
	let matchedCount = 0;
	let matchedByFallbackCount = 0;

	for (const pairedRow of pairedRows) {
		if (pairedRow.pairStatus === 'matched') matchedCount++;
		if (pairedRow.matchMethod === 'amount_and_date') matchedByFallbackCount++;
	}

	return {
		matchedCount,
		matchedWithDifferencesCount: pairedRows.length - matchedCount,
		matchedByFallbackCount
	};
}
