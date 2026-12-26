import { selectPairedRows, type ResultCategory } from './results/resultCategories';
import {
	buildPairedItem,
	buildUnpairedItem,
	type ResultItem,
	type ResultViewContext
} from './results/resultItems';
import { doesAnyRowContainText, normalizeSearchText } from './results/rowSearch';
import { selectTableForSide } from './ruleSources';
import type { FileSide, PairedRow, UnpairedRow } from './types';

export type ResultPage = {
	category: ResultCategory;
	totalItemCount: number;
	pageNumber: number;
	items: ResultItem[];
};

type ResultRow = PairedRow | UnpairedRow;

export function selectRowsForCategory(
	context: ResultViewContext,
	category: ResultCategory
): ResultRow[] {
	switch (category) {
		case 'needs_review':
		case 'matched':
			return selectPairedRows(context.outcome, category);
		case 'only_left':
			return context.outcome.onlyInLeft;
		case 'only_right':
			return context.outcome.onlyInRight;
	}
}

// The application layer calls this by position, so it stays until both sides change together.
// eslint-disable-next-line max-params
export function buildResultPage(
	context: ResultViewContext,
	category: ResultCategory,
	pageNumber: number,
	pageSize: number,
	searchText: string
): ResultPage {
	const unpairedSide: FileSide = category === 'only_left' ? 'left' : 'right';
	const matchingRows = findMatchingRows(context, category, unpairedSide, searchText);
	const firstItemOnPage = pageNumber * pageSize;
	const items = matchingRows
		.slice(firstItemOnPage, firstItemOnPage + pageSize)
		.map((resultRow) =>
			isPairedRow(resultRow)
				? buildPairedItem(context, resultRow)
				: buildUnpairedItem(context, resultRow, unpairedSide)
		);

	return {
		category,
		totalItemCount: matchingRows.length,
		pageNumber,
		items
	};
}

function findMatchingRows(
	context: ResultViewContext,
	category: ResultCategory,
	unpairedSide: FileSide,
	searchText: string
): ResultRow[] {
	const normalizedSearchText = normalizeSearchText(searchText);
	const categoryRows = selectRowsForCategory(context, category);
	if (normalizedSearchText === '') return categoryRows;

	return categoryRows.filter((resultRow) =>
		doesAnyRowContainText(listFileRows(context, resultRow, unpairedSide), normalizedSearchText)
	);
}

function listFileRows(
	context: ResultViewContext,
	resultRow: ResultRow,
	unpairedSide: FileSide
): string[][] {
	if (!isPairedRow(resultRow)) {
		return [selectTableForSide(context, unpairedSide).rows[resultRow.rowIndex]];
	}

	return [
		context.leftTable.rows[resultRow.leftRowIndex],
		context.rightTable.rows[resultRow.rightRowIndex]
	];
}

function isPairedRow(resultRow: ResultRow): resultRow is PairedRow {
	return 'leftRowIndex' in resultRow;
}
