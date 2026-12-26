import { findColumnSeparators } from './columnSeparators';
import type { PositionedWord } from './positionedWord';
import { groupWordsIntoLines, type TextCell } from './textLines';

const FALLBACK_WORD_HEIGHT = 10;

export function buildGridFromPositionedWords(words: PositionedWord[]): string[][] {
	const visibleWords = words.filter(isVisibleWord);
	if (visibleWords.length === 0) return [];

	const typicalWordHeight =
		findMedian(visibleWords.map((word) => word.bottom - word.top)) || FALLBACK_WORD_HEIGHT;
	const lines = groupWordsIntoLines(visibleWords, typicalWordHeight);
	const columnSeparators = findColumnSeparators(lines, typicalWordHeight);
	console.log(
		`[positionedTextTable] ${visibleWords.length} words → ${lines.length} lines and ${columnSeparators.length + 1} columns`
	);

	return lines.map((line) => placeCellsIntoColumns(line.cells, columnSeparators));
}

function isVisibleWord(word: PositionedWord): boolean {
	return word.text.trim() !== '' && word.right > word.left;
}

function placeCellsIntoColumns(cells: TextCell[], columnSeparators: number[]): string[] {
	const rowCells = new Array<string>(columnSeparators.length + 1).fill('');

	for (const cell of cells) {
		const cellCenter = (cell.left + cell.right) / 2;
		const columnIndex = columnSeparators.filter((separatorX) => separatorX < cellCenter).length;
		const existingText = rowCells[columnIndex];
		rowCells[columnIndex] = existingText ? `${existingText} ${cell.text}` : cell.text;
	}

	return rowCells;
}

function findMedian(values: number[]): number {
	const sortedValues = [...values].sort((first, second) => first - second);
	return sortedValues[Math.floor(sortedValues.length / 2)] ?? 0;
}
