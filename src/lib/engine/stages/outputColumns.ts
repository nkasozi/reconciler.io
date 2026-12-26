import type { DataTable, FileSide } from '../types';
import type { OutputColumn, TableLabels } from '../workflowTypes';

// "Step" is what matches were called in workflows saved by earlier versions.
const MATCH_COLUMN_PATTERN = /^(?:Match|Step) \d+ /;
const LABELLED_COLUMN_PATTERN = /^[^:]{1,30}: /;

/** Overviews have the column names without the rows, and names are all this needs. */
type NamedColumns = Pick<DataTable, 'columnNames'>;

/** Starts with how each row turned out, then every column of both files. */
export function buildDefaultOutputColumns(
	leftTable: NamedColumns,
	rightTable: NamedColumns,
	labels: TableLabels,
	stageNumber: number
): OutputColumn[] {
	return makeOutputNamesUnique([
		{
			outputName: `Match ${stageNumber} status`,
			sourceSide: 'result',
			resultField: 'status'
		},
		{
			outputName: `Match ${stageNumber} differences`,
			sourceSide: 'result',
			resultField: 'differences'
		},
		...copyColumnsFromTable(leftTable, 'left', labels.leftLabel),
		...copyColumnsFromTable(rightTable, 'right', labels.rightLabel)
	]);
}

function copyColumnsFromTable(table: NamedColumns, side: FileSide, label: string): OutputColumn[] {
	return table.columnNames.map((columnName, columnIndex) => ({
		outputName: isCarriedForward(columnName) ? columnName : `${label}: ${columnName}`,
		sourceSide: side,
		columnSource: { sourceKind: 'column', columnIndex }
	}));
}

/** Columns from an earlier match already say where they came from, so they are not labelled again. */
function isCarriedForward(columnName: string): boolean {
	return MATCH_COLUMN_PATTERN.test(columnName) || LABELLED_COLUMN_PATTERN.test(columnName);
}

function makeOutputNamesUnique(outputColumns: OutputColumn[]): OutputColumn[] {
	const timesSeenByName = new Map<string, number>();

	return outputColumns.map((outputColumn) => {
		const { outputName } = outputColumn;
		const timesSeen = (timesSeenByName.get(outputName) ?? 0) + 1;
		timesSeenByName.set(outputName, timesSeen);

		return timesSeen === 1
			? outputColumn
			: { ...outputColumn, outputName: `${outputName} (${timesSeen})` };
	});
}
