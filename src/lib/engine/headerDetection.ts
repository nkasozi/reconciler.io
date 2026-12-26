import { isAccountingAmount } from './amountParser';
import { parseFlexibleDate } from './dateParser';
import { findRoleForHeader } from './headerRoles';

export type CleanedGrid = {
	columnNames: string[];
	rows: string[][];
	skippedRowCount: number;
};

const MAXIMUM_ROWS_TO_SEARCH_FOR_HEADER = 40;
const FOLLOWING_ROWS_TO_COMPARE = 5;
const MINIMUM_FILLED_HEADER_CELLS = 2;

// A recognised column name is the strongest sign of a header, so it outweighs everything else.
const POINTS_PER_RECOGNISED_HEADER = 3;
const POINTS_PER_LABEL = 1;
const POINTS_PER_DISTINCT_CELL = 0.5;
const POINTS_FOR_ONLY_LABELS = 2;
const POINTS_FOR_ROWS_OF_SIMILAR_WIDTH = 2;
const SIMILAR_WIDTH_SHARE = 0.5;

// In a narrow table one filled cell can be a real row; in a wider one it is a section heading.
const MINIMUM_COLUMNS_TO_EXPECT_SECTION_HEADINGS = 4;
const SUMMARY_ROW_LABEL_PATTERN =
	/^(total|totals|grand total|sub ?total|net total|opening balance|closing balance|balance b\/?f|balance c\/?f|brought forward|carried forward|net change|end of report)\b/i;

/** Finds the real table inside an export, dropping titles, repeated headers and total rows. */
export function convertGridToTable(rawGrid: string[][]): CleanedGrid {
	const trimmedGrid = rawGrid.map((row) => row.map((cell) => String(cell ?? '').trim()));
	const headerRowIndex = findHeaderRowIndex(trimmedGrid);
	const headerRow = trimmedGrid[headerRowIndex] ?? [];
	const columnNames = buildUniqueColumnNames(headerRow);

	const rowsBelowHeader = trimmedGrid.slice(headerRowIndex + 1);
	const headerSignature = buildRowSignature(headerRow);
	const keptRows = rowsBelowHeader
		.filter((row) => buildRowSignature(row) !== headerSignature)
		.filter((row) => isRealDataRow(row, columnNames.length))
		.map((row) => fitRowToWidth(row, columnNames.length));
	const skippedRowCount = headerRowIndex + rowsBelowHeader.length - keptRows.length;

	console.log(
		`[headerDetection] Header found on row ${headerRowIndex + 1}, kept ${keptRows.length} rows, skipped ${skippedRowCount}`
	);
	return { columnNames, rows: keptRows, skippedRowCount };
}

/** Multi-page exports repeat the header on every page; equal signatures reveal those copies. */
function buildRowSignature(row: string[]): string {
	return row.join('|').toLowerCase();
}

function findHeaderRowIndex(grid: string[][]): number {
	const rowsToSearch = Math.min(grid.length, MAXIMUM_ROWS_TO_SEARCH_FOR_HEADER);
	let bestRowIndex = 0;
	let bestHeaderScore = Number.NEGATIVE_INFINITY;

	for (let rowIndex = 0; rowIndex < rowsToSearch; rowIndex++) {
		const followingRows = grid.slice(rowIndex + 1, rowIndex + 1 + FOLLOWING_ROWS_TO_COMPARE);
		const headerScore = scoreRowAsHeader(grid[rowIndex], followingRows);

		if (headerScore > bestHeaderScore) {
			bestHeaderScore = headerScore;
			bestRowIndex = rowIndex;
		}
	}

	return bestRowIndex;
}

function scoreRowAsHeader(candidateRow: string[], followingRows: string[][]): number {
	const filledCells = candidateRow.filter(isFilled);
	if (filledCells.length < MINIMUM_FILLED_HEADER_CELLS) return Number.NEGATIVE_INFINITY;

	const labelCount = filledCells.filter(isLabel).length;
	const recognisedHeaderCount = filledCells.filter(isRecognisedHeader).length;
	const distinctCellCount = new Set(filledCells.map((cell) => cell.toLowerCase())).size;

	const hasOnlyLabels = labelCount === filledCells.length;
	const isFollowedByRowsOfSimilarWidth =
		calculateAverageFilledWidth(followingRows) >= filledCells.length * SIMILAR_WIDTH_SHARE;

	return (
		recognisedHeaderCount * POINTS_PER_RECOGNISED_HEADER +
		labelCount * POINTS_PER_LABEL +
		distinctCellCount * POINTS_PER_DISTINCT_CELL +
		(isFollowedByRowsOfSimilarWidth ? POINTS_FOR_ROWS_OF_SIMILAR_WIDTH : 0) +
		(hasOnlyLabels ? POINTS_FOR_ONLY_LABELS : 0)
	);
}

function isFilled(cell: string): boolean {
	return cell !== '';
}

function isLabel(cell: string): boolean {
	return !isAccountingAmount(cell) && !parseFlexibleDate(cell).isValidDate;
}

function isRecognisedHeader(cell: string): boolean {
	return findRoleForHeader(cell) !== 'other';
}

function calculateAverageFilledWidth(rows: string[][]): number {
	if (rows.length === 0) return 0;

	const filledCellCount = rows.reduce(
		(runningTotal, row) => runningTotal + row.filter(isFilled).length,
		0
	);
	return filledCellCount / rows.length;
}

function buildUniqueColumnNames(headerRow: string[]): string[] {
	const timesSeenByName = new Map<string, number>();

	return headerRow.map((headerCell, columnIndex) => {
		const baseName = headerCell === '' ? `Column ${columnIndex + 1}` : headerCell;
		const timesSeen = (timesSeenByName.get(baseName) ?? 0) + 1;
		timesSeenByName.set(baseName, timesSeen);

		return timesSeen === 1 ? baseName : `${baseName} (${timesSeen})`;
	});
}

function isRealDataRow(row: string[], columnCount: number): boolean {
	const filledCells = row.filter(isFilled);
	if (filledCells.length === 0) return false;

	const isSectionHeading =
		columnCount >= MINIMUM_COLUMNS_TO_EXPECT_SECTION_HEADINGS &&
		filledCells.length === 1 &&
		!isAccountingAmount(filledCells[0]);
	if (isSectionHeading) return false;

	// A dated "Opening balance" line is a genuine entry in many bank statements, so it stays.
	const startsWithSummaryLabel = SUMMARY_ROW_LABEL_PATTERN.test(filledCells[0]);
	return !startsWithSummaryLabel || filledCells.some(isDate);
}

function isDate(cell: string): boolean {
	return parseFlexibleDate(cell).isValidDate;
}

function fitRowToWidth(row: string[], columnCount: number): string[] {
	if (row.length === columnCount) return row;
	if (row.length > columnCount) return row.slice(0, columnCount);

	const missingCells = Array.from({ length: columnCount - row.length }, () => '');
	return [...row, ...missingCells];
}
