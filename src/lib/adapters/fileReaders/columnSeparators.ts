import { isAccountingAmount } from '$lib/engine/amountParser';
import { parseFlexibleDate } from '$lib/engine/dateParser';
import type { TextCell, TextLine } from './textLines';

type BinRange = { firstBin: number; lastBin: number };

const MINIMUM_CELLS_IN_A_TABLE_LINE = 2;
const MINIMUM_TABULAR_LINES_TO_TRUST = 3;
const MINIMUM_SHARE_OF_LINES_TO_BLOCK_A_GAP = 0.12;
const MINIMUM_GAP_SHARE_OF_WORD_HEIGHT = 0.4;
const BINS_PER_WORD_HEIGHT = 4;
const MINIMUM_BIN_WIDTH = 0.5;

/**
 * Finds the x positions that divide a page into columns. The page is cut into narrow vertical
 * bins, and a run of bins that almost no line prints in is the gap between two columns.
 */
export function findColumnSeparators(lines: TextLine[], typicalWordHeight: number): number[] {
	const linesToMeasure = chooseLinesToMeasure(lines);
	if (linesToMeasure.length === 0) return [];

	const cells = linesToMeasure.flatMap((line) => line.cells);
	const pageLeft = Math.min(...cells.map((cell) => cell.left));
	const binWidth = Math.max(MINIMUM_BIN_WIDTH, typicalWordHeight / BINS_PER_WORD_HEIGHT);
	const coverageByBin = countCellsCoveringEachBin(cells, pageLeft, binWidth);

	const blockingCoverage = Math.max(
		1,
		Math.floor(linesToMeasure.length * MINIMUM_SHARE_OF_LINES_TO_BLOCK_A_GAP)
	);
	const minimumGapBins = Math.max(
		1,
		Math.round((typicalWordHeight * MINIMUM_GAP_SHARE_OF_WORD_HEIGHT) / binWidth)
	);

	return findGaps(coverageByBin, blockingCoverage)
		.filter((gap) => isBetweenColumns(gap, coverageByBin.length, minimumGapBins))
		.map((gap) => pageLeft + ((gap.firstBin + gap.lastBin + 1) / 2) * binWidth);
}

// Titles and addresses span several columns, so lines holding amounts or dates are preferred.
function chooseLinesToMeasure(lines: TextLine[]): TextLine[] {
	const linesWithSeveralCells = lines.filter(
		(line) => line.cells.length >= MINIMUM_CELLS_IN_A_TABLE_LINE
	);
	const tabularLines = linesWithSeveralCells.filter((line) =>
		line.cells.some((cell) => looksLikeValue(cell.text))
	);
	return tabularLines.length >= MINIMUM_TABULAR_LINES_TO_TRUST
		? tabularLines
		: linesWithSeveralCells;
}

function countCellsCoveringEachBin(
	cells: TextCell[],
	pageLeft: number,
	binWidth: number
): number[] {
	const pageRight = Math.max(...cells.map((cell) => cell.right));
	const binCount = Math.ceil((pageRight - pageLeft) / binWidth) + 1;
	const coverageByBin = new Array<number>(binCount).fill(0);

	for (const cell of cells) {
		const firstBin = Math.floor((cell.left - pageLeft) / binWidth);
		const lastBin = Math.floor((cell.right - pageLeft) / binWidth);
		for (let binIndex = firstBin; binIndex <= lastBin; binIndex++) coverageByBin[binIndex]++;
	}

	return coverageByBin;
}

function findGaps(coverageByBin: number[], blockingCoverage: number): BinRange[] {
	const gaps: BinRange[] = [];

	coverageByBin.forEach((coverage, binIndex) => {
		if (coverage >= blockingCoverage) return;

		const currentGap = gaps.at(-1);
		if (currentGap?.lastBin === binIndex - 1) {
			currentGap.lastBin = binIndex;
			return;
		}
		gaps.push({ firstBin: binIndex, lastBin: binIndex });
	});

	return gaps;
}

function isBetweenColumns(gap: BinRange, binCount: number, minimumGapBins: number): boolean {
	const touchesPageEdge = gap.firstBin === 0 || gap.lastBin === binCount - 1;
	const isWideEnough = gap.lastBin - gap.firstBin + 1 >= minimumGapBins;
	return !touchesPageEdge && isWideEnough;
}

function looksLikeValue(cellText: string): boolean {
	return isAccountingAmount(cellText) || parseFlexibleDate(cellText).isValidDate;
}
