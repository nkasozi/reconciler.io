import {
	convertToCents,
	formatAmountForDisplay,
	parseAccountingAmount,
	roundToCents
} from '../amountParser';
import { KEY_PART_SEPARATOR } from '../matching/compositeKeys';
import type { DataTable } from '../types';
import type { SummarizeSpec } from '../workflowTypes';

type GroupTotals = {
	groupValues: string[];
	sumsInCents: number[];
	rowCount: number;
};

/** Adds up many rows per group, for example each day's sales, to match them against one deposit. */
export function summarizeTable(table: DataTable, summarizeSpec: SummarizeSpec): DataTable {
	const allGroupTotals = addUpGroups(table.rows, summarizeSpec);

	console.log(
		`[tableSummaries] Added up ${table.rows.length} rows into ${allGroupTotals.length} groups`
	);
	return {
		...table,
		fileName: `${table.fileName} (added up)`,
		columnNames: buildSummaryColumnNames(table.columnNames, summarizeSpec),
		rows: allGroupTotals.map(buildSummaryRow),
		rowStatuses: undefined
	};
}

function addUpGroups(rows: string[][], summarizeSpec: SummarizeSpec): GroupTotals[] {
	const { groupByColumnIndexes, sumColumnIndexes } = summarizeSpec;
	const totalsByGroupKey = new Map<string, GroupTotals>();

	for (const row of rows) {
		const groupValues = groupByColumnIndexes.map((columnIndex) => (row[columnIndex] ?? '').trim());
		const groupKey = groupValues.join(KEY_PART_SEPARATOR).toLowerCase();
		const existingTotals = totalsByGroupKey.get(groupKey);
		const groupTotals = existingTotals ?? {
			groupValues,
			sumsInCents: sumColumnIndexes.map(() => 0),
			rowCount: 0
		};
		if (!existingTotals) totalsByGroupKey.set(groupKey, groupTotals);

		groupTotals.rowCount++;
		sumColumnIndexes.forEach((columnIndex, position) => {
			groupTotals.sumsInCents[position] += readCents(row[columnIndex]);
		});
	}

	return [...totalsByGroupKey.values()];
}

/** Cells that are not amounts add nothing, so a stray note does not spoil a whole group. */
function readCents(cellText: string | undefined): number {
	const parsedAmount = parseAccountingAmount(cellText);
	return parsedAmount.isValidAmount ? convertToCents(parsedAmount.amountValue) : 0;
}

function buildSummaryColumnNames(columnNames: string[], summarizeSpec: SummarizeSpec): string[] {
	return [
		...summarizeSpec.groupByColumnIndexes.map((columnIndex) => columnNames[columnIndex]),
		...summarizeSpec.sumColumnIndexes.map((columnIndex) => `Total ${columnNames[columnIndex]}`),
		'Number of rows'
	];
}

function buildSummaryRow({ groupValues, sumsInCents, rowCount }: GroupTotals): string[] {
	const sumTexts = sumsInCents.map((sumInCents) =>
		formatAmountForDisplay(roundToCents(sumInCents / 100)).replace(/,/g, '')
	);
	return [...groupValues, ...sumTexts, String(rowCount)];
}
