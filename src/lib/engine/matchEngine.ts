import { pairRemainingRowsByAmountAndDate } from './matching/amountAndDateMatching';
import { BLANK_KEY, buildRowKeys, countDuplicateKeys } from './matching/compositeKeys';
import { pairRowsWithIdenticalKeys } from './matching/exactKeyMatching';
import { createMatchingState } from './matching/matchingState';
import { buildReconciliationSummary } from './matching/matchSummary';
import type { DataTable, MatchPlan, ReconciliationOutcome, UnpairedRow } from './types';

export function runReconciliation(
	leftTable: DataTable,
	rightTable: DataTable,
	plan: MatchPlan
): ReconciliationOutcome {
	const startedAtMilliseconds = Date.now();
	console.log(
		`[matchEngine] Reconciling ${leftTable.rows.length} rows against ${rightTable.rows.length} rows`
	);

	const state = createMatchingState(leftTable, rightTable, plan);
	const leftKeys = buildRowKeys(leftTable, 'left', plan.keyRules);
	const rightKeys = buildRowKeys(rightTable, 'right', plan.keyRules);

	const exactPairCount = pairRowsWithIdenticalKeys(state, leftKeys, rightKeys);
	console.log(`[matchEngine] Exact key pass paired ${exactPairCount} rows`);
	const fallbackPairCount = pairRemainingRowsByAmountAndDate(state);
	console.log(`[matchEngine] Amount and date pass paired ${fallbackPairCount} more rows`);

	const { pairedRows, isLeftRowPaired, isRightRowPaired } = state;
	const onlyInLeft = collectUnpairedRows(isLeftRowPaired, leftKeys, new Set(rightKeys));
	const onlyInRight = collectUnpairedRows(isRightRowPaired, rightKeys, new Set(leftKeys));
	const summary = buildReconciliationSummary({
		leftTable,
		rightTable,
		plan,
		pairedRows,
		onlyInLeft,
		onlyInRight,
		duplicateKeyCountLeft: countDuplicateKeys(leftKeys),
		duplicateKeyCountRight: countDuplicateKeys(rightKeys),
		durationInMilliseconds: Date.now() - startedAtMilliseconds
	});
	console.log('[matchEngine] Finished', summary);

	return { pairedRows, onlyInLeft, onlyInRight, summary };
}

function collectUnpairedRows(
	isRowPaired: Uint8Array,
	ownKeys: string[],
	otherSideKeys: Set<string>
): UnpairedRow[] {
	const unpairedRows: UnpairedRow[] = [];

	isRowPaired.forEach((pairedFlag, rowIndex) => {
		if (pairedFlag) return;

		const unpairedReason = explainWhyUnpaired(ownKeys[rowIndex], otherSideKeys);
		unpairedRows.push({ rowIndex, unpairedReason });
	});

	return unpairedRows;
}

function explainWhyUnpaired(
	rowKey: string,
	otherSideKeys: Set<string>
): UnpairedRow['unpairedReason'] {
	if (rowKey === BLANK_KEY) return 'key_is_blank';
	return otherSideKeys.has(rowKey) ? 'extra_duplicate' : 'key_not_found';
}
