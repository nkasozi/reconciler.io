import { rewriteDatesForDateOrder } from '../dateAlignment';
import { readRawSourceText } from '../fieldValues';
import type { DataTable, PairedRow, ReconciliationOutcome, RuleOutcome } from '../types';
import { STAGE_ROW_STATUS_LABELS, type OutputColumn, type StageRowStatus } from '../workflowTypes';

export type StageOutputInputs = {
	leftTable: DataTable;
	rightTable: DataTable;
	outcome: ReconciliationOutcome;
	outputColumns: OutputColumn[];
	outputName: string;
};

/** One line of the result before its columns are chosen. A side is `null` when it has no row. */
type StageRow = {
	leftRow: string[] | null;
	rightRow: string[] | null;
	rowStatus: StageRowStatus;
	differencesText: string;
};

/** Turns a finished match into a table that later matches can use as an input. */
export function buildStageOutputTable(inputs: StageOutputInputs): DataTable {
	const { leftTable, outputColumns, outputName } = inputs;
	const stageRows = listStageRows(inputs);
	const rows = stageRows.map((stageRow) =>
		outputColumns.map((outputColumn) => readOutputCell(outputColumn, stageRow))
	);

	console.log(
		`[stageOutputTable] Built "${outputName}" with ${rows.length} rows and ${outputColumns.length} columns`
	);
	return {
		fileName: outputName,
		sheetName: null,
		columnNames: outputColumns.map((outputColumn) => outputColumn.outputName),
		rows,
		skippedRowCount: 0,
		detectedSystemName: null,
		dateOrder: leftTable.dateOrder,
		rowStatuses: stageRows.map((stageRow) => stageRow.rowStatus)
	};
}

function listStageRows({ leftTable, rightTable, outcome }: StageOutputInputs): StageRow[] {
	const leftRows = leftTable.rows;
	// A table has a single date order, so the right file's dates are rewritten to suit the left's.
	const rightRows = rewriteDatesForDateOrder(rightTable, leftTable.dateOrder).rows;

	const pairedStageRows = outcome.pairedRows.map((pairedRow) => ({
		leftRow: leftRows[pairedRow.leftRowIndex],
		rightRow: rightRows[pairedRow.rightRowIndex],
		rowStatus: decidePairedRowStatus(pairedRow),
		differencesText: describePairDifferences(pairedRow)
	}));
	const leftOnlyStageRows = outcome.onlyInLeft.map(({ rowIndex }) => ({
		leftRow: leftRows[rowIndex],
		rightRow: null,
		rowStatus: 'only_left' as const,
		differencesText: ''
	}));
	const rightOnlyStageRows = outcome.onlyInRight.map(({ rowIndex }) => ({
		leftRow: null,
		rightRow: rightRows[rowIndex],
		rowStatus: 'only_right' as const,
		differencesText: ''
	}));

	return [...pairedStageRows, ...leftOnlyStageRows, ...rightOnlyStageRows];
}

function decidePairedRowStatus(pairedRow: PairedRow): StageRowStatus {
	if (pairedRow.matchMethod === 'amount_and_date') return 'paired_by_amount_and_date';
	return pairedRow.pairStatus === 'matched' ? 'matched' : 'different';
}

function describePairDifferences(pairedRow: PairedRow): string {
	return pairedRow.ruleOutcomes
		.filter((ruleOutcome) => !ruleOutcome.isMatch)
		.map(describeDifference)
		.join('; ');
}

function describeDifference(ruleOutcome: RuleOutcome): string {
	const { leftDisplayValue, rightDisplayValue, differenceDescription } = ruleOutcome;
	const detail = differenceDescription ? ` (${differenceDescription})` : '';
	return `${leftDisplayValue} vs ${rightDisplayValue}${detail}`;
}

function readOutputCell(outputColumn: OutputColumn, stageRow: StageRow): string {
	switch (outputColumn.sourceSide) {
		case 'result':
			return outputColumn.resultField === 'status'
				? STAGE_ROW_STATUS_LABELS[stageRow.rowStatus]
				: stageRow.differencesText;
		case 'left':
			return stageRow.leftRow ? readRawSourceText(stageRow.leftRow, outputColumn.columnSource) : '';
		case 'right':
			return stageRow.rightRow
				? readRawSourceText(stageRow.rightRow, outputColumn.columnSource)
				: '';
	}
}
