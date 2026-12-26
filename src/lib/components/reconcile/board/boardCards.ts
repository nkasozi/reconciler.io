import type { ResultCategory } from '$lib/engine/results/resultCategories';
import type { RowFilter, TableLabels } from '$lib/engine/workflowTypes';
import type { StageState, WorkflowFile } from '../workflow/workflowModel';
import type { DraggedCard } from './boardActions';

const ROW_FILTER_BY_CATEGORY: Record<ResultCategory, RowFilter> = {
	matched: 'matched_rows',
	needs_review: 'rows_needing_review',
	only_left: 'only_left',
	only_right: 'only_right'
};

export function buildFileCard(file: WorkflowFile): DraggedCard {
	return {
		cardKind: 'file',
		tableId: file.tableId,
		cardLabel: file.overview.fileName,
		fileLetter: file.fileLetter
	};
}

export function buildPileCard(
	stage: StageState,
	category: ResultCategory,
	cardLabel: string
): DraggedCard {
	return {
		cardKind: 'pile',
		stageId: stage.stageId,
		rowFilter: ROW_FILTER_BY_CATEGORY[category],
		cardLabel,
		category,
		rowCount: stage.runSummary?.categoryCounts[category] ?? 0
	};
}

export function buildWholeResultCard(stage: StageState): DraggedCard {
	return {
		cardKind: 'pile',
		stageId: stage.stageId,
		rowFilter: 'all_rows',
		cardLabel: `Everything in match ${stage.stageNumber}`,
		category: null,
		rowCount: stage.runSummary?.outputOverview.rowCount ?? 0
	};
}

/** How a pile is named while it is being carried across the board. */
export function describePileRows(category: ResultCategory, labels: TableLabels): string {
	switch (category) {
		case 'matched':
			return 'Matched rows';
		case 'needs_review':
			return 'Rows that need a look';
		case 'only_left':
			return `Only in ${labels.leftLabel}`;
		case 'only_right':
			return `Only in ${labels.rightLabel}`;
	}
}
