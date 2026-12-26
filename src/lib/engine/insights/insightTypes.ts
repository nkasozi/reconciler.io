import type { DataTable, FieldRule, MatchPlan, PairedRow, ReconciliationOutcome } from '../types';

export type MatchInsight =
	| {
			insightKind: 'amounts_nearly_agree';
			ruleId: string;
			affectedRowCount: number;
			suggestedTolerance: number;
	  }
	| {
			insightKind: 'dates_nearly_agree';
			ruleId: string;
			affectedRowCount: number;
			suggestedToleranceDays: number;
	  }
	| {
			insightKind: 'leftovers_share_amounts';
			affectedRowCount: number;
			suggestedWindowDays: number;
	  }
	| {
			insightKind: 'digits_look_swapped';
			affectedRowCount: number;
			leftAmount: number;
			rightAmount: number;
	  };

export type InsightContext = {
	leftTable: DataTable;
	rightTable: DataTable;
	plan: MatchPlan;
	outcome: ReconciliationOutcome;
};

export function listPairsFailingRule(context: InsightContext, rule: FieldRule): PairedRow[] {
	return context.outcome.pairedRows.filter((pairedRow) =>
		pairedRow.ruleOutcomes.some(
			(ruleOutcome) => ruleOutcome.ruleId === rule.ruleId && !ruleOutcome.isMatch
		)
	);
}

/** `Math.max(...numbers)` would overflow the call stack on a list with 100k entries. */
export function findLargest(numbers: number[]): number {
	return numbers.reduce((largest, candidate) => Math.max(largest, candidate), 0);
}
