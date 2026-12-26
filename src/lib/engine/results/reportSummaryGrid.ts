import { roundToCents } from '../amountParser';
import type { WorkbookCellValue } from '$lib/ports/workbookWriter';
import { describePlanInPlainEnglish } from '../planDescriber';
import type { TableLabels } from '../workflowTypes';
import { selectPairedRows } from './resultCategories';
import type { ResultViewContext } from './resultItems';

const BLANK_LINE: WorkbookCellValue[] = [];

export function buildSummaryGrid(
	context: ResultViewContext,
	labels: TableLabels
): WorkbookCellValue[][] {
	return [
		['Reconciliation report', new Date().toLocaleString()],
		BLANK_LINE,
		...buildFileLines(context, labels),
		BLANK_LINE,
		...buildRowCountLines(context, labels),
		...buildDifferenceLines(context),
		BLANK_LINE,
		['How rows were matched'],
		...buildPlanLines(context)
	];
}

function buildFileLines(
	{ leftTable, rightTable, outcome }: ResultViewContext,
	labels: TableLabels
): WorkbookCellValue[][] {
	const { leftTotals, rightTotals, hasAmountRule } = outcome.summary;
	const fileLines: WorkbookCellValue[][] = [
		['', labels.leftLabel, labels.rightLabel],
		['File', leftTable.fileName, rightTable.fileName],
		['Rows', leftTotals.rowCount, rightTotals.rowCount]
	];
	if (!hasAmountRule) return fileLines;

	return [...fileLines, ['Total amount', leftTotals.amountTotal, rightTotals.amountTotal]];
}

function buildRowCountLines(
	{ outcome }: ResultViewContext,
	labels: TableLabels
): WorkbookCellValue[][] {
	const { summary } = outcome;
	return [
		['Matched exactly', selectPairedRows(outcome, 'matched').length],
		['Paired but need review', selectPairedRows(outcome, 'needs_review').length],
		[
			`Only in ${labels.leftLabel}`,
			summary.onlyInLeftCount,
			summary.hasAmountRule ? summary.onlyInLeftAmountTotal : ''
		],
		[
			`Only in ${labels.rightLabel}`,
			summary.onlyInRightCount,
			summary.hasAmountRule ? summary.onlyInRightAmountTotal : ''
		]
	];
}

function buildDifferenceLines({ outcome }: ResultViewContext): WorkbookCellValue[][] {
	const { summary } = outcome;
	if (!summary.hasAmountRule) return [];

	const totalsDifference = roundToCents(
		summary.leftTotals.amountTotal - summary.rightTotals.amountTotal
	);
	return [
		['Differences on paired rows', summary.pairedAmountDifferenceTotal],
		['Difference between totals', totalsDifference],
		['Unexplained', summary.unexplainedDifference]
	];
}

function buildPlanLines({ plan, leftTable, rightTable }: ResultViewContext): WorkbookCellValue[][] {
	return describePlanInPlainEnglish(plan, leftTable, rightTable).map((sentence) => [sentence]);
}
