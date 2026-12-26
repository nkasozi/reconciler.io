import { describeRuleLabel } from '../planDescriber';
import { selectTableForSide } from '../ruleSources';
import type { FileSide, PairedRow } from '../types';
import type { TableLabels } from '../workflowTypes';
import { selectPairedRows, UNPAIRED_REASON_LABELS, type PairedCategory } from './resultCategories';
import type { ResultViewContext } from './resultItems';

export function buildPairedGrid(
	context: ResultViewContext,
	labels: TableLabels,
	category: PairedCategory
): string[][] {
	const { leftTable, rightTable, outcome } = context;
	const labelByRuleId = buildRuleLabels(context);
	const headerRow = [
		'Status',
		'What is different',
		...leftTable.columnNames.map((columnName) => `${labels.leftLabel}: ${columnName}`),
		...rightTable.columnNames.map((columnName) => `${labels.rightLabel}: ${columnName}`)
	];
	const dataRows = selectPairedRows(outcome, category).map((pairedRow) => [
		describePairStatus(pairedRow),
		describeDifferences(pairedRow, labelByRuleId),
		...leftTable.rows[pairedRow.leftRowIndex],
		...rightTable.rows[pairedRow.rightRowIndex]
	]);

	return [headerRow, ...dataRows];
}

function buildRuleLabels({ plan, leftTable, rightTable }: ResultViewContext): Map<string, string> {
	return new Map(
		[...plan.keyRules, ...plan.compareRules].map((rule) => [
			rule.ruleId,
			describeRuleLabel(rule, leftTable, rightTable)
		])
	);
}

function describePairStatus(pairedRow: PairedRow): string {
	if (pairedRow.matchMethod === 'amount_and_date') return 'Paired by amount & date';
	return pairedRow.pairStatus === 'matched' ? 'Matched' : 'Different';
}

function describeDifferences(pairedRow: PairedRow, labelByRuleId: Map<string, string>): string {
	return pairedRow.ruleOutcomes
		.filter((ruleOutcome) => !ruleOutcome.isMatch)
		.map(
			({ ruleId, differenceDescription }) =>
				`${labelByRuleId.get(ruleId)}: ${differenceDescription}`
		)
		.join('; ');
}

export function buildUnpairedGrid(context: ResultViewContext, side: FileSide): string[][] {
	const table = selectTableForSide(context, side);
	const { onlyInLeft, onlyInRight } = context.outcome;
	const unpairedRows = side === 'left' ? onlyInLeft : onlyInRight;

	return [
		['Reason', 'Row number', ...table.columnNames],
		...unpairedRows.map(({ rowIndex, unpairedReason }) => [
			UNPAIRED_REASON_LABELS[unpairedReason],
			String(rowIndex + 1),
			...table.rows[rowIndex]
		])
	];
}
