import type { PositionedWord } from './positionedWord';

export type TextCell = { text: string; left: number; right: number };
export type TextLine = { pageNumber: number; centerY: number; cells: TextCell[] };

type LineGroup = { pageNumber: number; centerY: number; lineWords: PositionedWord[] };

// Shares of the typical word height, so they hold at any font size or scan resolution.
const LINE_TOLERANCE_SHARE = 0.55;
const CELL_GAP_SHARE = 0.75;

export function groupWordsIntoLines(
	words: PositionedWord[],
	typicalWordHeight: number
): TextLine[] {
	const lineTolerance = typicalWordHeight * LINE_TOLERANCE_SHARE;
	const lineGroups: LineGroup[] = [];

	for (const word of sortInReadingOrder(words)) {
		const currentGroup = lineGroups.at(-1);

		if (currentGroup && isOnSameLine(currentGroup, word, lineTolerance)) {
			addWordToGroup(currentGroup, word);
			continue;
		}

		lineGroups.push({
			pageNumber: word.pageNumber,
			centerY: centerOf(word),
			lineWords: [word]
		});
	}

	return lineGroups.map((lineGroup) => ({
		pageNumber: lineGroup.pageNumber,
		centerY: lineGroup.centerY,
		cells: joinWordsIntoCells(lineGroup.lineWords, typicalWordHeight)
	}));
}

function sortInReadingOrder(words: PositionedWord[]): PositionedWord[] {
	return [...words].sort(
		(first, second) =>
			first.pageNumber - second.pageNumber ||
			centerOf(first) - centerOf(second) ||
			first.left - second.left
	);
}

function isOnSameLine(lineGroup: LineGroup, word: PositionedWord, lineTolerance: number): boolean {
	return (
		lineGroup.pageNumber === word.pageNumber &&
		Math.abs(centerOf(word) - lineGroup.centerY) <= lineTolerance
	);
}

// The centre is a running average, so a slightly tilted scan does not break one line into several.
function addWordToGroup(lineGroup: LineGroup, word: PositionedWord): boolean {
	const previousWordCount = lineGroup.lineWords.length;
	lineGroup.lineWords.push(word);
	lineGroup.centerY =
		(lineGroup.centerY * previousWordCount + centerOf(word)) / lineGroup.lineWords.length;
	return true;
}

function joinWordsIntoCells(lineWords: PositionedWord[], typicalWordHeight: number): TextCell[] {
	const sortedWords = [...lineWords].sort((first, second) => first.left - second.left);
	const widestGapInsideACell = typicalWordHeight * CELL_GAP_SHARE;
	const cells: TextCell[] = [];

	for (const word of sortedWords) {
		const wordText = word.text.trim();
		const previousCell = cells.at(-1);

		if (previousCell && word.left - previousCell.right <= widestGapInsideACell) {
			previousCell.text = `${previousCell.text} ${wordText}`;
			previousCell.right = Math.max(previousCell.right, word.right);
			continue;
		}

		cells.push({ text: wordText, left: word.left, right: word.right });
	}

	return cells;
}

function centerOf(word: PositionedWord): number {
	return (word.top + word.bottom) / 2;
}
