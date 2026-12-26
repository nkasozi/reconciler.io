import type { GridCell, GridCellState } from '$lib/engine/results/gridCells';
import type { GridView } from '$lib/engine/results/rowReferences';
import type { ResultCategory } from '$lib/engine/results/resultCategories';
import type { TableLabels } from '$lib/engine/workflowTypes';

export const GRID_CELL_CLASSES: Record<GridCellState, string> = {
	plain: 'text-gray-200',
	agrees: 'bg-green-950 text-green-200',
	differs: 'bg-red-950 text-red-100 font-bold ring-2 ring-inset ring-red-400 cursor-help',
	unpaired_key:
		'bg-orange-950 text-orange-100 font-bold ring-2 ring-inset ring-orange-400 cursor-help'
};

export const ROW_STATUS_LABELS: Record<ResultCategory, string> = {
	needs_review: 'Needs a look',
	only_left: 'Missing on right',
	only_right: 'Missing on left',
	matched: 'Matched'
};

export const ROW_STATUS_CLASSES: Record<ResultCategory, string> = {
	needs_review: 'bg-orange-400 text-gray-900',
	only_left: 'bg-blue-500 text-gray-900',
	only_right: 'bg-red-400 text-gray-900',
	matched: 'bg-green-500 text-gray-900'
};

// The status, and one row number for each table.
const EXTRA_COLUMN_COUNT = 3;

export function countTableColumns(leftColumnCount: number, rightColumnCount: number): number {
	return leftColumnCount + rightColumnCount + EXTRA_COLUMN_COUNT;
}

/** Fills the side of a row that has no partner, so every row spans the whole table. */
export function buildEmptyCells(columnCount: number): GridCell[] {
	return Array.from({ length: columnCount }, () => ({
		cellText: '',
		cellState: 'plain',
		explanation: ''
	}));
}

/** The engine explains rows in plain sentences, so good news is recognised by how it is worded. */
export function isReassuringReason(reason: string): boolean {
	return reason.startsWith('Paired') || reason.includes('agrees');
}

export type GridViewChoice = { choiceKey: string; choiceLabel: string; view: GridView };

export function buildGridViewChoices(labels: TableLabels): GridViewChoice[] {
	return [
		{
			choiceKey: 'all',
			choiceLabel: 'Everything, problems first',
			view: { viewKind: 'pairs', category: 'all' }
		},
		{
			choiceKey: 'needs_review',
			choiceLabel: 'Needs a look',
			view: { viewKind: 'pairs', category: 'needs_review' }
		},
		{
			choiceKey: 'only_left',
			choiceLabel: `Only in ${labels.leftLabel}`,
			view: { viewKind: 'pairs', category: 'only_left' }
		},
		{
			choiceKey: 'only_right',
			choiceLabel: `Only in ${labels.rightLabel}`,
			view: { viewKind: 'pairs', category: 'only_right' }
		},
		{
			choiceKey: 'matched',
			choiceLabel: 'Matched',
			view: { viewKind: 'pairs', category: 'matched' }
		},
		{
			choiceKey: 'file_left',
			choiceLabel: `${labels.leftLabel} as filed`,
			view: { viewKind: 'file', side: 'left' }
		},
		{
			choiceKey: 'file_right',
			choiceLabel: `${labels.rightLabel} as filed`,
			view: { viewKind: 'file', side: 'right' }
		}
	];
}
